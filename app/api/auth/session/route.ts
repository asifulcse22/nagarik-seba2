import { NextResponse } from 'next/server'
import { ensureSchema, getSql, hasDatabaseUrl, serializeProfile } from '@/lib/db'
import { getSessionFromCookies } from '@/lib/auth'

export async function GET() {
  try {
    if (!hasDatabaseUrl()) {
      return NextResponse.json({ user: null, dbConfigured: false })
    }

    const session = await getSessionFromCookies()
    if (!session) {
      return NextResponse.json({ user: null, dbConfigured: true })
    }

    await ensureSchema()
    const sql = getSql()
    const rows = await sql`
      SELECT id, full_name, phone, email, nid, balance, account_type, role, is_active, created_at
      FROM public.profiles
      WHERE id = ${session.userId}
      LIMIT 1
    `

    if (rows.length === 0) {
      return NextResponse.json({ user: null, dbConfigured: true })
    }

    return NextResponse.json({ user: serializeProfile(rows[0]), dbConfigured: true })
  } catch (err) {
    console.error('Session check error:', err)
    return NextResponse.json({ user: null })
  }
}
