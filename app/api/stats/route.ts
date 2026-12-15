import { NextResponse } from 'next/server'
import { ensureSchema, getSql, hasDatabaseUrl } from '@/lib/db'

export async function GET() {
  try {
    if (!hasDatabaseUrl()) {
      return NextResponse.json({ userCount: 0 })
    }
    await ensureSchema()
    const sql = getSql()
    const rows = await sql`SELECT COUNT(*)::int AS count FROM public.profiles`
    return NextResponse.json({ userCount: Number(rows[0]?.count || 0) })
  } catch (err) {
    console.error('Stats error:', err)
    return NextResponse.json({ userCount: 0 })
  }
}
