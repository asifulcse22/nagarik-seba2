'use client'
import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import {
  Award,
  ChevronLeft,
  Coins,
  Headphones,
  ShieldCheck,
  Wallet,
} from 'lucide-react'
import { ACCOUNT_PLANS, type AccountPlanId } from '@/lib/account-plans'
import type { Profile } from '@/lib/types'

function RechargeHubContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [profile, setProfile] = useState<Profile | null>(null)

  useEffect(() => {
    const accountParam = searchParams.get('account')
    if (accountParam && ['personal', 'business', 'subadmin'].includes(accountParam)) {
      router.replace(`/dashboard/balance/${accountParam}`)
      return
    }

    fetch('/api/auth/session')
      .then((res) => res.json())
      .then((data) => {
        if (data?.user) {
          setProfile(data.user)
        }
      })
      .catch(() => {})
  }, [router, searchParams])

  const rowStyles: Record<
    AccountPlanId,
    {
      card: string
      walletBox: string
      walletColor: string
      btn: string
    }
  > = {
    personal: {
      card: 'from-[#143073]/90 via-[#0d2254]/95 to-[#09173d]/95 border-sky-400/50 shadow-[0_0_24px_rgba(59,130,246,0.22)] hover:border-sky-300',
      walletBox: 'from-sky-400 via-blue-500 to-indigo-700 border-sky-200/70',
      walletColor: 'text-white',
      btn: 'from-blue-600 to-indigo-600 border-sky-300/65 hover:from-blue-500 hover:to-indigo-500 shadow-[0_0_14px_rgba(59,130,246,0.45)]',
    },
    business: {
      card: 'from-[#0a4536]/90 via-[#073127]/95 to-[#042019]/95 border-emerald-400/55 shadow-[0_0_24px_rgba(16,185,129,0.22)] hover:border-emerald-300',
      walletBox: 'from-emerald-400 via-emerald-600 to-teal-800 border-amber-300/80',
      walletColor: 'text-amber-200',
      btn: 'from-emerald-600 to-teal-600 border-emerald-300/70 hover:from-emerald-500 hover:to-teal-500 shadow-[0_0_14px_rgba(16,185,129,0.45)]',
    },
    subadmin: {
      card: 'from-[#39146e]/90 via-[#270d4d]/95 to-[#180733]/95 border-purple-400/55 shadow-[0_0_24px_rgba(168,85,247,0.26)] hover:border-amber-300',
      walletBox: 'from-purple-500 via-fuchsia-600 to-purple-900 border-amber-300/85',
      walletColor: 'text-amber-200',
      btn: 'from-purple-600 to-fuchsia-600 border-amber-300/65 hover:from-purple-500 hover:to-fuchsia-500 shadow-[0_0_14px_rgba(168,85,247,0.45)]',
    },
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_#231457_0%,_#120a31_50%,_#080417_100%)] text-white flex flex-col justify-between py-3 px-4">
      {/* Top Bar */}
      <div className="w-full max-w-3xl mx-auto flex items-center justify-between gap-3">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold text-slate-100 transition whitespace-nowrap"
        >
          <ChevronLeft size={15} />
          <span>ড্যাশবোর্ড</span>
        </Link>

        <span className="text-xs font-black px-3.5 py-1.5 rounded-full bg-purple-500/20 border border-amber-300/40 text-amber-200 font-mono">
          ব্যালেন্স: {profile?.balance ?? 0}৳
        </span>
      </div>

      {/* Centered Image 4 Card (Fits cleanly in 1 viewport without scrolling!) */}
      <div className="w-full max-w-md mx-auto my-auto py-2">
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-b from-[#1d1147] via-[#130a33] to-[#0b0620] border-2 border-purple-400/35 p-4 sm:p-5 shadow-[0_25px_70px_rgba(0,0,0,0.6)]">
          {/* Decorative floating coin sparkles */}
          <div className="absolute top-2.5 left-5 w-7 h-7 rounded-full bg-purple-400/15 border border-purple-300/25 flex items-center justify-center text-[11px] text-purple-200/70 pointer-events-none">
            ৳
          </div>
          <div className="absolute top-2 right-14 w-6 h-6 rounded-full bg-purple-400/15 border border-purple-300/25 flex items-center justify-center text-[10px] text-purple-200/70 pointer-events-none">
            ৳
          </div>

          {/* Stitched Purple Wallet Header Box */}
          <div className="relative z-10 mt-1 mb-2.5 rounded-[1.4rem] bg-gradient-to-br from-[#2a195e] via-[#21124c] to-[#170c38] border-2 border-purple-300/40 p-4 shadow-[0_12px_30px_rgba(88,28,135,0.45)] flex items-center justify-between gap-3">
            <div className="absolute inset-1.5 rounded-[1.1rem] border border-dashed border-purple-300/25 pointer-events-none" />
            <div className="relative pl-1">
              <p className="text-base sm:text-lg font-black text-white leading-snug">
                আপনার পছন্দের
              </p>
              <p className="text-base sm:text-lg font-black text-white leading-snug">
                অ্যাকাউন্টে <span className="text-amber-300">রিচার্জ করুন</span>
              </p>
            </div>
            <div className="relative -mr-4 px-3.5 py-2.5 rounded-l-2xl bg-gradient-to-r from-[#4b2d99] to-[#6842c2] border border-purple-200/40 shadow-lg flex items-center justify-center">
              <div className="w-3.5 h-3.5 rounded-full bg-purple-200 shadow-inner border border-white/60" />
            </div>
          </div>

          {/* 3 Indicator Dots */}
          <div className="flex items-center justify-center gap-1.5 mb-3.5">
            <span className="w-1.5 h-1.5 rounded-full bg-white" />
            <span className="w-1.5 h-1.5 rounded-full bg-white/40" />
            <span className="w-1.5 h-1.5 rounded-full bg-white/40" />
          </div>

          {/* 3 Glowing Account Rows */}
          <div className="relative z-10 space-y-2.5">
            {ACCOUNT_PLANS.map((plan) => {
              const s = rowStyles[plan.id]
              return (
                <div
                  key={plan.id}
                  onClick={() => router.push(`/dashboard/balance/${plan.id}`)}
                  className={`relative rounded-[1.25rem] bg-gradient-to-r ${s.card} border p-3 flex items-center justify-between gap-3 cursor-pointer transition-all duration-300 hover:-translate-y-0.5`}
                >
                  {plan.id === 'subadmin' && (
                    <div className="absolute top-2 right-3 text-amber-300">
                      <Award size={14} />
                    </div>
                  )}

                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`relative w-12 h-10 rounded-xl bg-gradient-to-br ${s.walletBox} border-2 flex items-center justify-center shrink-0 shadow-lg`}
                    >
                      <Wallet size={20} className={s.walletColor} />
                      {plan.id !== 'personal' && (
                        <Coins
                          size={11}
                          className="absolute -top-1.5 -right-1 text-amber-300 drop-shadow"
                        />
                      )}
                    </div>

                    <div className="min-w-0">
                      <h3 className="text-sm font-black text-white leading-tight truncate">
                        {plan.name}
                      </h3>
                      <p className="text-sm sm:text-base font-black text-amber-200 font-mono">
                        ৳ {plan.priceBn}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      router.push(`/dashboard/balance/${plan.id}`)
                    }}
                    className={`shrink-0 px-3.5 py-1.5 rounded-full bg-gradient-to-r ${s.btn} border text-white text-xs font-black transition cursor-pointer whitespace-nowrap`}
                  >
                    রিচার্জ করুন
                  </button>
                </div>
              )
            })}
          </div>

          {/* Bottom Trust Footer */}
          <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-center gap-6 text-[11px] font-bold text-slate-200">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck size={14} className="text-amber-300" /> নিরাপদ পেমেন্ট
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Headphones size={14} className="text-sky-300" /> ২৪/৭ সাপোর্ট
            </span>
          </div>
        </div>
      </div>

      <div className="h-1" />
    </div>
  )
}

export default function BalancePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#120a31] flex items-center justify-center">
          <div className="w-12 h-12 border-4 border-amber-400 border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <RechargeHubContent />
    </Suspense>
  )
}
