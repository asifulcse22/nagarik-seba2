import { NextResponse } from 'next/server'
import { ensureSchema, getSql, hasDatabaseUrl } from '@/lib/db'
import { getSessionFromCookies } from '@/lib/auth'

export async function GET() {
  try {
    if (!hasDatabaseUrl()) {
      return NextResponse.json({ requests: [] })
    }
    const session = await getSessionFromCookies()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await ensureSchema()
    const sql = getSql()
    const requests = await sql`
      SELECT * FROM public.withdraw_requests
      WHERE user_id = ${session.userId}
      ORDER BY created_at DESC
      LIMIT 10
    `
    return NextResponse.json({ requests })
  } catch (err: any) {
    console.error('Get withdraw requests error:', err)
    return NextResponse.json({ requests: [] })
  }
}

export async function POST(req: Request) {
  try {
    if (!hasDatabaseUrl()) {
      return NextResponse.json({ error: 'Neon ডাটাবেজ কানেক্ট করা হয়নি' }, { status: 503 })
    }

    const session = await getSessionFromCookies()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const amount = Number(body.amount || 0)
    const method = String(body.method || '').trim()
    const accountNumber = String(body.account_number || '').trim()

    if (!amount || !accountNumber) {
      return NextResponse.json({ error: 'সব তথ্য পূরণ করুন' }, { status: 400 })
    }
    if (amount < 500) {
      return NextResponse.json({ error: 'সর্বনিম্ন উইথড্র পরিমাণ ৫০০ টাকা' }, { status: 400 })
    }
    if (!['bKash', 'Nagad'].includes(method)) {
      return NextResponse.json({ error: 'সঠিক পেমেন্ট মাধ্যম দিন' }, { status: 400 })
    }
    if (!/^01[3-9]\d{8}$/.test(accountNumber)) {
      return NextResponse.json({ error: 'সঠিক মোবাইল নম্বর দিন' }, { status: 400 })
    }

    await ensureSchema()
    const sql = getSql()

    const updated = await sql`
      UPDATE public.profiles
      SET balance = balance - ${amount}, updated_at = NOW()
      WHERE id = ${session.userId} AND balance >= ${amount}
      RETURNING balance
    `

    if (updated.length === 0) {
      return NextResponse.json({ error: 'আপনার ব্যালেন্স পর্যাপ্ত নয়' }, { status: 400 })
    }

    await sql`
      INSERT INTO public.withdraw_requests (user_id, amount, method, account_number, status)
      VALUES (${session.userId}, ${amount}, ${method}, ${accountNumber}, 'pending')
    `

    await sql`
      INSERT INTO public.transactions (user_id, type, amount, method, status, description)
      VALUES (
        ${session.userId},
        'deduct',
        ${amount},
        ${method},
        'pending',
        ${`Withdraw request via ${method} to ${accountNumber}`}
      )
    `

    return NextResponse.json({
      success: true,
      balance: Number(updated[0].balance),
    })
  } catch (err: any) {
    console.error('Withdraw POST error:', err)
    return NextResponse.json(
      { error: err?.message || 'উইথড্র রিকোয়েস্ট পাঠাতে সমস্যা হয়েছে' },
      { status: 500 }
    )
  }
}
