import { neon } from '@neondatabase/serverless'
import { getCloudflareContext } from '@opennextjs/cloudflare'

let schemaPromise: Promise<void> | null = null

function getDatabaseUrl(): string {
  // ১. ওপেন-নেক্সট ও ক্লাউডফ্লায়ার কন্টেক্সট থেকে সিক্রেট বা এনভায়রনমেন্ট রিড করা
  try {
    const cfContext = getCloudflareContext()
    // @ts-ignore
    const cfEnv = cfContext?.env || (globalThis as any)?.__env__
    if (cfEnv && (cfEnv as any).DATABASE_URL) {
      return String((cfEnv as any).DATABASE_URL).trim()
    }
  } catch (e) {}

  // ২. লোকাল ডেভেলপমেন্ট বা স্ট্যান্ডার্ড প্রসেস এনভায়রনমেন্ট চেক করবে (.env.local)
  try {
    if (typeof process !== 'undefined' && process.env && process.env.DATABASE_URL) {
      const envUrl = process.env.DATABASE_URL.trim()
      if (envUrl !== '') return envUrl
    }
  } catch (e) {}

  // ৩. গ্লোবাল অবজেক্ট চেক করবে
  try {
    // @ts-ignore
    if (typeof globalThis !== 'undefined' && (globalThis as any).DATABASE_URL) {
      // @ts-ignore
      const gUrl = String((globalThis as any).DATABASE_URL).trim()
      if (gUrl !== '') return gUrl
    }
  } catch (e) {}

  return ''
}

export function hasDatabaseUrl(): boolean {
  const url = getDatabaseUrl()
  return Boolean(url && (url.startsWith('postgres://') || url.startsWith('postgresql://')))
}

export function getSql() {
  const url = getDatabaseUrl()
  if (!url) {
    throw new Error('DATABASE_URL is missing in Cloudflare runtime context.')
  }
  return neon(url)
}

export async function ensureSchema(): Promise<void> {
  if (!hasDatabaseUrl()) {
    throw new Error('DATABASE_URL is not configured')
  }
  if (!schemaPromise) {
    schemaPromise = (async () => {
      const sql = getSql()
      await sql`CREATE EXTENSION IF NOT EXISTS pgcrypto`

      await sql`
        CREATE TABLE IF NOT EXISTS public.profiles (
          id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
          full_name TEXT NOT NULL,
          phone TEXT UNIQUE NOT NULL,
          email TEXT UNIQUE,
          nid TEXT,
          password_hash TEXT NOT NULL,
          balance DECIMAL(10,2) DEFAULT 0,
          account_type TEXT DEFAULT 'Free',
          role TEXT DEFAULT 'client',
          is_active BOOLEAN DEFAULT TRUE,
          created_at TIMESTAMPTZ DEFAULT NOW(),
          updated_at TIMESTAMPTZ DEFAULT NOW()
        )
      `

      await sql`ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS password_hash TEXT DEFAULT ''`
      await sql`ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS account_type TEXT DEFAULT 'Free'`
      await sql`ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS role TEXT DEFAULT 'client'`

      await sql`
        CREATE TABLE IF NOT EXISTS public.orders (
          id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
          user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
          service_id TEXT NOT NULL,
          service_name TEXT NOT NULL,
          order_number TEXT,
          status TEXT DEFAULT 'pending',
          amount DECIMAL(10,2) DEFAULT 0,
          price DECIMAL(10,2) DEFAULT 0,
          notes TEXT,
          input_data JSONB,
          result_data JSONB,
          created_at TIMESTAMPTZ DEFAULT NOW(),
          updated_at TIMESTAMPTZ DEFAULT NOW()
        )
      `

      await sql`
        CREATE TABLE IF NOT EXISTS public.transactions (
          id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
          user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
          type TEXT,
          amount DECIMAL(10,2) NOT NULL,
          trx_id TEXT UNIQUE,
          method TEXT,
          status TEXT DEFAULT 'pending',
          description TEXT,
          created_at TIMESTAMPTZ DEFAULT NOW()
        )
      `

      await sql`
        CREATE TABLE IF NOT EXISTS public.withdraw_requests (
          id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
          user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
          amount DECIMAL(10,2) NOT NULL,
          method TEXT NOT NULL,
          account_number TEXT NOT NULL,
          status TEXT DEFAULT 'pending',
          admin_note TEXT,
          processed_at TIMESTAMPTZ,
          created_at TIMESTAMPTZ DEFAULT NOW()
        )
      `

      await sql`
        CREATE TABLE IF NOT EXISTS public.services (
          id TEXT PRIMARY KEY,
          title TEXT NOT NULL,
          title_en TEXT,
          description TEXT,
          icon TEXT,
          color TEXT,
          category TEXT,
          price DECIMAL(10,2) DEFAULT 0,
          popular BOOLEAN DEFAULT FALSE,
          delivery_time TEXT,
          input_label TEXT,
          input_placeholder TEXT,
          created_at TIMESTAMPTZ DEFAULT NOW()
        )
      `
    })().catch((err) => {
      schemaPromise = null
      throw err
    })
  }
  return schemaPromise
}

export function serializeProfile(row: Record<string, any>) {
  return {
    id: row.id,
    full_name: row.full_name,
    phone: row.phone,
    email: row.email || '',
    nid: row.nid || null,
    balance: Number(row.balance ?? 0),
    account_type: row.account_type || 'Free',
    role: row.role || 'client',
    is_active: Boolean(row.is_active ?? true),
    created_at: row.created_at,
  }
}