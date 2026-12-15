import { NextResponse } from 'next/server'
import { ensureSchema, getSql, hasDatabaseUrl } from '@/lib/db'
import { getSessionFromCookies } from '@/lib/auth'

async function requireAdmin() {
  if (!hasDatabaseUrl()) {
    return { error: NextResponse.json({ error: 'Database not configured' }, { status: 503 }) }
  }
  const session = await getSessionFromCookies()
  if (!session) {
    return { error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) }
  }
  await ensureSchema()
  const sql = getSql()
  const rows = await sql`SELECT role FROM public.profiles WHERE id = ${session.userId} LIMIT 1`
  if (rows.length === 0 || rows[0].role !== 'admin') {
    return { error: NextResponse.json({ error: 'Forbidden' }, { status: 403 }) }
  }
  return { sql, adminId: session.userId }
}

export async function GET() {
  try {
    const auth = await requireAdmin()
    if ('error' in auth && auth.error) return auth.error
    const { sql } = auth

    const [transactions, orders, users] = await Promise.all([
      sql`
        SELECT t.*, p.full_name, p.phone
        FROM public.transactions t
        LEFT JOIN public.profiles p ON p.id = t.user_id
        ORDER BY t.created_at DESC
      `,
      sql`
        SELECT o.*, p.full_name, p.phone
        FROM public.orders o
        LEFT JOIN public.profiles p ON p.id = o.user_id
        ORDER BY o.created_at DESC
      `,
      sql`
        SELECT id, full_name, phone, email, nid, balance, account_type, role, is_active, created_at
        FROM public.profiles
        ORDER BY created_at DESC
      `,
    ])

    const formattedTransactions = transactions.map((t: any) => ({
      ...t,
      amount: Number(t.amount || 0),
      profiles: { full_name: t.full_name, phone: t.phone },
    }))

    const formattedOrders = orders.map((o: any) => ({
      ...o,
      price: Number(o.price || 0),
      amount: Number(o.amount || 0),
      profiles: { full_name: o.full_name, phone: o.phone },
    }))

    const formattedUsers = users.map((u: any) => ({
      ...u,
      balance: Number(u.balance || 0),
    }))

    return NextResponse.json({
      transactions: formattedTransactions,
      orders: formattedOrders,
      users: formattedUsers,
    })
  } catch (err: any) {
    console.error('Admin GET error:', err)
    return NextResponse.json({ error: err?.message || 'Error loading admin data' }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const auth = await requireAdmin()
    if ('error' in auth && auth.error) return auth.error
    const { sql } = auth

    const body = await req.json()
    const action = String(body.action || '')

    if (action === 'approve_transaction') {
      const txnId = String(body.transactionId || '')
      const rows = await sql`
        UPDATE public.transactions
        SET status = 'approved'
        WHERE id = ${txnId} AND status = 'pending'
        RETURNING user_id, amount
      `
      if (rows.length === 0) {
        return NextResponse.json({ success: false, message: 'Transaction আর pending নেই' })
      }
      await sql`
        UPDATE public.profiles
        SET balance = balance + ${Number(rows[0].amount)}, updated_at = NOW()
        WHERE id = ${rows[0].user_id}
      `
      return NextResponse.json({ success: true, message: 'Balance যোগ হয়েছে!' })
    }

    if (action === 'reject_transaction') {
      const txnId = String(body.transactionId || '')
      await sql`UPDATE public.transactions SET status = 'rejected' WHERE id = ${txnId}`
      return NextResponse.json({ success: true })
    }

    if (action === 'update_order') {
      const orderId = String(body.orderId || '')
      const status = String(body.status || 'pending')
      const notes = body.notes ? String(body.notes) : null
      await sql`
        UPDATE public.orders
        SET status = ${status}, notes = ${notes}, updated_at = NOW()
        WHERE id = ${orderId}
      `
      return NextResponse.json({ success: true })
    }

    return NextResponse.json({ success: false, message: 'Invalid action' }, { status: 400 })
  } catch (err: any) {
    console.error('Admin POST error:', err)
    return NextResponse.json({ success: false, message: err?.message || 'Error' }, { status: 500 })
  }
}
