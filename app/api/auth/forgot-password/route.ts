import { NextResponse } from 'next/server'
import { ensureSchema, getSql, hasDatabaseUrl } from '@/lib/db'
import { hashPassword } from '@/lib/auth'

export async function POST(req: Request) {
  try {
    if (!hasDatabaseUrl()) {
      return NextResponse.json({ error: 'ডাটাবেজ কানেক্টেড নয়' }, { status: 503 })
    }

    const { phone, newPassword } = await req.json()
    const cleanPhone = String(phone || '').trim()
    const cleanPass = String(newPassword || '').trim()

    if (!cleanPhone || !cleanPass) {
      return NextResponse.json({ error: 'মোবাইল নম্বর ও নতুন পাসওয়ার্ড দিন' }, { status: 400 })
    }

    if (cleanPass.length < 6) {
      return NextResponse.json({ error: 'নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে' }, { status: 400 })
    }

    await ensureSchema()
    const sql = getSql()

    // ইউজার চেক করা
    const users = await sql`SELECT id FROM public.profiles WHERE phone = ${cleanPhone} LIMIT 1`
    if (users.length === 0) {
      return NextResponse.json({ error: 'এই মোবাইল নম্বর দিয়ে কোনো একাউন্ট পাওয়া যায়নি' }, { status: 404 })
    }

    // পাসওয়ার্ড আপডেট করা
    const newHash = await hashPassword(cleanPass)
    await sql`
      UPDATE public.profiles
      SET password_hash = ${newHash}
      WHERE phone = ${cleanPhone}
    `

    return NextResponse.json({ success: true, message: 'পাসওয়ার্ড সফলভাবে পরিবর্তন করা হয়েছে! এবার নতুন পাসওয়ার্ড দিয়ে লগইন করুন।' })
  } catch (err: any) {
    console.error('Forgot password error:', err)
    return NextResponse.json({ error: err?.message || 'পাসওয়ার্ড পরিবর্তন করতে সমস্যা হয়েছে' }, { status: 500 })
  }
}