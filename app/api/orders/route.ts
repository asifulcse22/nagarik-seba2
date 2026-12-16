import { NextResponse } from 'next/server'
import { ensureSchema, getSql, hasDatabaseUrl } from '@/lib/db'
import { getSessionFromCookies } from '@/lib/auth'
import { services as allServices } from '@/lib/services'
import { getDiscountedPrice, isServiceExcludedForBusiness } from '@/lib/account-plans'

export async function GET() {
  try {
    if (!hasDatabaseUrl()) {
      return NextResponse.json({ error: 'Database not configured' }, { status: 503 })
    }
    const session = await getSessionFromCookies()
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await ensureSchema()
    const sql = getSql()
    const orders = await sql`
      SELECT * FROM public.orders
      WHERE user_id = ${session.userId}
      ORDER BY created_at DESC
    `
    return NextResponse.json({ orders })
  } catch (err: any) {
    console.error('Get orders error:', err)
    return NextResponse.json({ error: err?.message || 'অর্ডার লোড করতে সমস্যা হয়েছে' }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    if (!hasDatabaseUrl()) {
      return NextResponse.json(
        { success: false, message: 'Neon ডাটাবেজ কানেক্ট করা হয়নি' },
        { status: 503 }
      )
    }

    const session = await getSessionFromCookies()
    if (!session) {
      return NextResponse.json({ success: false, message: 'আগে লগিন করুন' }, { status: 401 })
    }

    const body = await req.json()
    const serviceId = String(body.service_id || '').trim()
    const serviceName = String(body.service_name || '').trim()
    const catalogService = allServices.find((s) => s.id === serviceId)
    const basePrice = catalogService ? Number(catalogService.price) : Number(body.price || 0)
    const inputData = body.input_data ?? ''

    if (!serviceId || !serviceName || basePrice < 0) {
      return NextResponse.json({ success: false, message: 'অর্ডার তথ্য সঠিক নয়' }, { status: 400 })
    }

    await ensureSchema()
    const sql = getSql()

    const userRows = await sql`
      SELECT account_type, balance FROM public.profiles WHERE id = ${session.userId} LIMIT 1
    `
    if (userRows.length === 0) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 })
    }

    const accountType = String(userRows[0].account_type || 'Free')

    if (
      accountType === 'Business' &&
      catalogService &&
      isServiceExcludedForBusiness(catalogService)
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            'Business Account-এ এই সেবাটি অন্তর্ভুক্ত নয়। সকল সেবা নিতে Sub Admin Panel আপগ্রেড করুন।',
        },
        { status: 403 }
      )
    }

    const finalPrice = getDiscountedPrice(basePrice, accountType)

    const updated = await sql`
      UPDATE public.profiles
      SET balance = balance - ${finalPrice}, updated_at = NOW()
      WHERE id = ${session.userId} AND balance >= ${finalPrice}
      RETURNING balance
    `

    if (updated.length === 0) {
      return NextResponse.json({ success: false, message: 'পর্যাপ্ত ব্যালেন্স নেই' }, { status: 400 })
    }

    const orderNum = 'ORD-' + Date.now().toString().slice(-6)
    const inputJson = JSON.stringify(
      typeof inputData === 'string' ? { input: inputData } : inputData
    )

    await sql`
      INSERT INTO public.orders (user_id, service_id, service_name, order_number, amount, price, input_data, status)
      VALUES (${session.userId}, ${serviceId}, ${serviceName}, ${orderNum}, ${finalPrice}, ${finalPrice}, ${inputJson}::jsonb, 'pending')
    `

    await sql`
      INSERT INTO public.transactions (user_id, type, amount, status, description)
      VALUES (${session.userId}, 'deduct', ${finalPrice}, 'deduct', ${'Order: ' + serviceName})
    `

    return NextResponse.json({
      success: true,
      message: 'অর্ডার সফল হয়েছে!',
      balance: Number(updated[0].balance),
      charged: finalPrice,
    })
  } catch (err: any) {
    console.error('Place order error:', err)
    return NextResponse.json(
      { success: false, message: err?.message || 'অর্ডার করতে সমস্যা হয়েছে' },
      { status: 500 }
    )
  }
}
