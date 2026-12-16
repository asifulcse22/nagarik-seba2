import { NextResponse } from 'next/server'
import { getRuntimeBinding } from '@/lib/runtime-env'
import { ensureSchema, getSql, hasDatabaseUrl, serializeProfile } from '@/lib/db'
import {
  createSessionToken,
  getSessionCookieOptions,
  hashPassword,
  SESSION_COOKIE_NAME,
} from '@/lib/auth'

export async function POST(req: Request) {
  try {
    if (!hasDatabaseUrl()) {
      return NextResponse.json(
        { error: `Database is not configured (DATABASE_URL missing in Worker runtime). Cloudflare Worker → Settings → Variables and Secrets-এ production secret যোগ করে নতুন deployment করুন. Runtime check: ${Boolean(getRuntimeBinding('DATABASE_URL'))}` },
        { status: 503 }
      )
    }

    const body = await req.json()
    const fullName = String(body.full_name || body.name || '').trim()
    const phone = String(body.phone || '').trim()
    const emailRaw = String(body.email || '').trim().toLowerCase()
    const nid = body.nid ? String(body.nid).trim() : null
    const password = String(body.password || '').trim()

    if (!fullName || !phone || !password) {
      return NextResponse.json({ error: 'সকল প্রয়োজনীয় তথ্য পূরণ করুন' }, { status: 400 })
    }
    if (phone.length < 11) {
      return NextResponse.json({ error: 'সঠিক মোবাইল নম্বর দিন (১১ সংখ্যা)' }, { status: 400 })
    }
    if (password.length < 6) {
      return NextResponse.json({ error: 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে' }, { status: 400 })
    }

    const email = emailRaw || `${phone}@service.gov.bd`

    await ensureSchema()
    const sql = getSql()

    const existingPhone = await sql`SELECT id FROM public.profiles WHERE phone = ${phone} LIMIT 1`
    if (existingPhone.length > 0) {
      return NextResponse.json(
        { error: 'এই মোবাইল নম্বর দিয়ে আগেই রেজিস্ট্রেশন করা হয়েছে' },
        { status: 409 }
      )
    }

    const existingEmail = await sql`SELECT id FROM public.profiles WHERE email = ${email} LIMIT 1`
    if (existingEmail.length > 0) {
      return NextResponse.json(
        { error: 'এই ইমেইল দিয়ে আগেই রেজিস্ট্রেশন করা হয়েছে' },
        { status: 409 }
      )
    }

    const passwordHash = await hashPassword(password)
    const inserted = await sql`
      INSERT INTO public.profiles (full_name, phone, email, nid, password_hash, balance, account_type, role)
      VALUES (${fullName}, ${phone}, ${email}, ${nid}, ${passwordHash}, 0, 'Free', 'client')
      RETURNING id, full_name, phone, email, nid, balance, account_type, role, is_active, created_at
    `

    const user = serializeProfile(inserted[0])
    const token = await createSessionToken(user.id, user.role)

    const res = NextResponse.json({ user })
    res.cookies.set(SESSION_COOKIE_NAME, token, getSessionCookieOptions())
    return res
  } catch (err: any) {
    console.error('Register error:', err)
    return NextResponse.json(
      { error: err?.message || 'রেজিস্ট্রেশন করতে সমস্যা হয়েছে' },
      { status: 500 }
    )
  }
}
