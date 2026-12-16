import { NextResponse } from 'next/server'
import { getRuntimeBinding } from '@/lib/runtime-env'
import { ensureSchema, getSql, hasDatabaseUrl } from '@/lib/db'
import { getSessionFromCookies } from '@/lib/auth'

const ACCOUNT_MIN: Record<string, number> = {
  Personal: 500,
  Business: 1450,
  'Sub Admin': 2950,
}

const TIER_RANK: Record<string, number> = {
  Free: 0,
  Personal: 1,
  Business: 2,
  'Sub Admin': 3,
}

export async function POST(req: Request) {
  try {
    if (!hasDatabaseUrl()) {
      return NextResponse.json(
        { success: false, message: `Database is not configured (DATABASE_URL missing in Worker runtime). Cloudflare Worker → Settings → Variables and Secrets-এ production secret যোগ করে নতুন deployment করুন. Runtime check: ${Boolean(getRuntimeBinding('DATABASE_URL'))}` },
        { status: 503 }
      )
    }

    const session = await getSessionFromCookies()
    if (!session) {
      return NextResponse.json({ success: false, message: 'আগে লগইন করুন' }, { status: 401 })
    }

    const body = await req.json()
    const amount = Number(body.amount || 0)
    const trxId = String(body.trx_id || '').trim().toUpperCase()
    const method = String(body.method || 'bKash').trim()
    const senderNumber = String(body.sender_number || '').trim()
    const accountType = String(body.account_type || 'Personal').trim()

    if (!trxId || !senderNumber || !amount || amount <= 0) {
      return NextResponse.json(
        { success: false, message: 'সবগুলো তথ্য সঠিকভাবে পূরণ করুন' },
        { status: 400 }
      )
    }

    const minAmount = ACCOUNT_MIN[accountType] ?? 500
    if (amount < minAmount) {
      return NextResponse.json(
        { success: false, message: `${accountType} অ্যাকাউন্টের জন্য সর্বনিম্ন ${minAmount} টাকা রিচার্জ করতে হবে` },
        { status: 400 }
      )
    }

    await ensureSchema()
    const sql = getSql()

    const description = `Recharge: ${accountType}, Sender: ${senderNumber}`

    try {
      await sql`
        INSERT INTO public.transactions (user_id, type, amount, trx_id, method, status, description)
        VALUES (${session.userId}, 'recharge', ${amount}, ${trxId}, ${method}, 'approved', ${description})
      `
    } catch (insertErr: any) {
      if (insertErr?.code === '23505' || String(insertErr?.message || '').includes('unique')) {
        return NextResponse.json(
          { success: false, message: 'এই TrxID আগে ব্যবহার হয়েছে। অন্য TrxID দিন।' },
          { status: 409 }
        )
      }
      throw insertErr
    }

    const currentRows = await sql`
      SELECT account_type FROM public.profiles WHERE id = ${session.userId} LIMIT 1
    `
    const currentType = currentRows[0]?.account_type || 'Free'
    const nextType =
      (TIER_RANK[accountType] || 0) >= (TIER_RANK[currentType] || 0)
        ? accountType
        : currentType

    const updated = await sql`
      UPDATE public.profiles
      SET balance = balance + ${amount}, account_type = ${nextType}, updated_at = NOW()
      WHERE id = ${session.userId}
      RETURNING balance, account_type
    `

    return NextResponse.json({
      success: true,
      message: 'ব্যালেন্স সফলভাবে যোগ হয়েছে!',
      balance: Number(updated[0]?.balance ?? 0),
      account_type: updated[0]?.account_type || nextType,
    })
  } catch (err: any) {
    console.error('Recharge error:', err)
    return NextResponse.json(
      { success: false, message: err?.message || 'রিচার্জ করতে সমস্যা হয়েছে' },
      { status: 500 }
    )
  }
}
