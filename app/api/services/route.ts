import { NextResponse } from 'next/server'
import { ensureSchema, getSql, hasDatabaseUrl } from '@/lib/db'

export async function GET() {
  try {
    if (!hasDatabaseUrl()) {
      return NextResponse.json({ services: [] })
    }
    await ensureSchema()
    const sql = getSql()
    const rows = await sql`SELECT * FROM public.services ORDER BY created_at ASC`
    return NextResponse.json({ services: rows || [] })
  } catch (err) {
    console.error('Services error:', err)
    return NextResponse.json({ services: [] })
  }
}
