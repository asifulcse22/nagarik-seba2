import { NextResponse } from 'next/server'
import { ensureSchema, getSql, hasDatabaseUrl, serializeProfile } from '@/lib/db'
import {
  createSessionToken,
  getSessionCookieOptions,
  SESSION_COOKIE_NAME,
  verifyPassword,
} from '@/lib/auth'

export async function POST(req: Request) {
  try {
    if (!hasDatabaseUrl()) {
      return NextResponse.json(
        { error: 'Database is not configured. Cloudflare Worker → Settings → Variables and Secrets-এ production DATABASE_URL secret যোগ করুন; local development-এ .env.local ব্যবহার করুন।' },
        { status: 503 }
      )
    }

    const body = await req.json()
    const identifier = String(body.identifier || body.phone || body.email || '').trim()
    const password = String(body.password || '').trim()

    if (!identifier || !password) {
      return NextResponse.json({ error: 'ইমেইল/ফোন ও পাসওয়ার্ড দিন' }, { status: 400 })
    }

    await ensureSchema()
    const sql = getSql()

    const rows = await sql`
      SELECT id, full_name, phone, email, nid, password_hash, balance, account_type, role, is_active, created_at
      FROM public.profiles
      WHERE phone = ${identifier} OR LOWER(email) = LOWER(${identifier})
      LIMIT 1
    `

    if (rows.length === 0) {
      return NextResponse.json(
        { error: 'ইমেইল/ফোন বা পাসওয়ার্ড সঠিক নয়' },
        { status: 401 }
      )
    }

    const row = rows[0]
    if (!row.password_hash || !(await verifyPassword(password, row.password_hash))) {
      return NextResponse.json(
        { error: 'ইমেইল/ফোন বা পাসওয়ার্ড সঠিক নয়' },
        { status: 401 }
      )
    }

    const user = serializeProfile(row)
    const token = await createSessionToken(user.id, user.role)

    const res = NextResponse.json({ user })
    res.cookies.set(SESSION_COOKIE_NAME, token, getSessionCookieOptions())
    return res
  } catch (err: any) {
    console.error('Login error:', err)
    return NextResponse.json(
      { error: err?.message || 'লগইন করতে সমস্যা হয়েছে' },
      { status: 500 }
    )
  }
}
