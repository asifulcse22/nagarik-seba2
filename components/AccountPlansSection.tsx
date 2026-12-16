'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  ChevronRight,
  Crown,
  Flame,
  Headphones,
  ShieldCheck,
  User,
  Briefcase,
  Award,
  X,
  ArrowRight,
  Clock,
  ShoppingBag,
  CheckCircle2,
  XCircle,
  Star,
} from 'lucide-react'
import {
  ACCOUNT_PLANS,
  getServicesForPlan,
  type AccountPlan,
  type AccountPlanId,
} from '@/lib/account-plans'

interface AccountPlansSectionProps {
  selectedPlanId?: AccountPlanId
  onSelectPlanForRecharge?: (planId: AccountPlanId) => void
  compact?: boolean
  seamless?: boolean
}

function OrnateLantern({ theme }: { theme: AccountPlan['lanternTheme'] }) {
  const palette = {
    blue: {
      glow: 'rgba(59, 130, 246, 0.75)',
      frameLight: '#93c5fd',
      frameDark: '#1d4ed8',
      bodyTop: '#60a5fa',
      bodyBottom: '#1e3a8a',
      badgeBg: 'from-sky-300 to-blue-600',
      icon: <User size={22} className="text-white drop-shadow" />,
    },
    emerald: {
      glow: 'rgba(16, 185, 129, 0.75)',
      frameLight: '#fde047',
      frameDark: '#15803d',
      bodyTop: '#34d399',
      bodyBottom: '#064e3b',
      badgeBg: 'from-amber-300 to-emerald-600',
      icon: <Briefcase size={20} className="text-emerald-950 drop-shadow" />,
    },
    purple: {
      glow: 'rgba(168, 85, 247, 0.75)',
      frameLight: '#fde047',
      frameDark: '#7e22ce',
      bodyTop: '#c084fc',
      bodyBottom: '#4c1d95',
      badgeBg: 'from-amber-200 to-amber-500',
      icon: <Award size={22} className="text-purple-950 drop-shadow" />,
    },
  }[theme]

  return (
    <div className="relative mx-auto w-28 h-32 flex flex-col items-center justify-start select-none">
      {/* Hanging Cord */}
      <div className="w-[2px] h-4 bg-gradient-to-b from-amber-200/20 to-amber-300" />
      {/* Crown Cap */}
      <div className="w-6 h-2 rounded-t-full bg-gradient-to-r from-amber-500 via-yellow-200 to-amber-500 border border-amber-200/70" />
      {/* Lantern Dome */}
      <div
        className="w-12 h-3 rounded-t-full border-x border-t"
        style={{
          background: `linear-gradient(to bottom, ${palette.frameLight}, ${palette.frameDark})`,
          borderColor: palette.frameLight,
        }}
      />
      {/* Main Lantern Body */}
      <div
        className="relative w-20 h-20 rounded-[1.4rem] border-2 flex items-center justify-center"
        style={{
          background: `radial-gradient(circle at 50% 45%, ${palette.bodyTop} 0%, ${palette.bodyBottom} 85%)`,
          borderColor: palette.frameLight,
          boxShadow: `0 0 32px ${palette.glow}, inset 0 0 18px rgba(255,255,255,0.28)`,
        }}
      >
        {/* Lattice lines */}
        <div className="absolute inset-1.5 rounded-2xl border border-white/25 pointer-events-none" />
        <div
          className={`relative z-10 w-10 h-10 rounded-full bg-gradient-to-br ${palette.badgeBg} flex items-center justify-center border border-white/70 shadow-lg`}
        >
          {palette.icon}
        </div>
      </div>
      {/* Lantern Finial Bottom */}
      <div
        className="w-8 h-2.5 rounded-b-full border-x border-b"
        style={{
          background: `linear-gradient(to bottom, ${palette.frameLight}, ${palette.frameDark})`,
          borderColor: palette.frameLight,
        }}
      />
      <div className="w-2 h-2 rounded-full bg-amber-300 shadow" />
    </div>
  )
}

export default function AccountPlansSection({
  selectedPlanId,
  onSelectPlanForRecharge,
  seamless = false,
}: AccountPlansSectionProps) {
  const router = useRouter()
  const [modalPlan, setModalPlan] = useState<AccountPlan | null>(null)

  const handleChooseRecharge = (planId: AccountPlanId) => {
    setModalPlan(null)
    if (onSelectPlanForRecharge) {
      onSelectPlanForRecharge(planId)
    } else {
      router.push('/dashboard/balance')
    }
  }

  const handleBuyService = (serviceId: string) => {
    setModalPlan(null)
    router.push(`/dashboard?service=${encodeURIComponent(serviceId)}`)
  }

  const cardThemeClasses: Record<
    AccountPlan['lanternTheme'],
    { panel: string; archTop: string; pillBtn: string }
  > = {
    blue: {
      panel:
        'from-[#0f2f75] via-[#0b235a] to-[#08173d] border-sky-400/50 shadow-[0_14px_35px_rgba(37,99,235,0.28)]',
      archTop: 'border-t-sky-300/70',
      pillBtn:
        'from-blue-600 via-blue-500 to-indigo-600 border-sky-300/70 hover:from-blue-500 hover:to-indigo-500',
    },
    emerald: {
      panel:
        'from-[#0d5940] via-[#08402d] to-[#05291d] border-emerald-400/60 shadow-[0_14px_35px_rgba(16,185,129,0.28)]',
      archTop: 'border-t-emerald-300/70',
      pillBtn:
        'from-emerald-600 via-emerald-500 to-teal-600 border-emerald-200/75 hover:from-emerald-500 hover:to-teal-500',
    },
    purple: {
      panel:
        'from-[#3d1773] via-[#2b0f54] to-[#1a0836] border-purple-300/55 shadow-[0_14px_35px_rgba(147,51,234,0.3)]',
      archTop: 'border-t-amber-300/70',
      pillBtn:
        'from-purple-600 via-fuchsia-600 to-purple-700 border-amber-300/70 hover:from-purple-500 hover:to-fuchsia-500',
    },
  }

  const modalServices = modalPlan ? getServicesForPlan(modalPlan) : []

  return (
    <div className="relative py-4 sm:py-6">
      {/* Ornate Scroll Banner (Clean on page background with zero outer dark box) */}
      <div className="relative z-10 text-center mb-6">
        <div className="inline-flex items-center gap-2.5 px-6 py-3 rounded-2xl bg-gradient-to-r from-[#2e1065] via-[#4c1d95] to-[#2e1065] border-2 border-amber-300/80 shadow-[0_8px_28px_rgba(124,58,237,0.22)]">
          <Crown size={20} className="text-amber-300 shrink-0" />
          <h2 className="text-base sm:text-2xl font-black text-amber-200 tracking-wide">
            কোন অ্যাকাউন্টটি আপনার জন্য? 🤔
          </h2>
        </div>
        <p className="mt-3 text-xs sm:text-sm text-emerald-700 font-bold flex items-center justify-center gap-1.5">
          <span>✔</span>
          <span>নিজের প্রয়োজন অনুযায়ী বেছে নিন।</span>
        </p>
      </div>

      {/* 3 Lantern + Arched Cards (3-column side-by-side on mobile & desktop, NO horizontal scroll!) */}
      <div className="relative z-10 grid grid-cols-3 gap-1.5 sm:gap-3 md:gap-5 pt-2 items-stretch">
        {ACCOUNT_PLANS.map((plan) => {
          const isSelected = selectedPlanId === plan.id
          const theme = cardThemeClasses[plan.lanternTheme]
          return (
            <div key={plan.id} className="relative flex flex-col items-center min-w-0">
              {/* Floating Flame Badge on Business Lantern */}
              {plan.id === 'business' && (
                <div className="absolute top-3 sm:top-4 right-0 sm:right-4 z-20 px-1.5 sm:px-2.5 py-0.5 sm:py-1 rounded-full bg-gradient-to-r from-red-600 via-orange-500 to-amber-500 text-white text-[7px] sm:text-[9px] md:text-[10px] font-black shadow-lg border border-yellow-200/70 rotate-6 whitespace-nowrap">
                  🔥 সবচেয়ে জনপ্রিয়
                </div>
              )}

              {/* Lantern Hanging Above Card */}
              <div className="-mb-7 sm:-mb-6 z-10 scale-[0.65] sm:scale-85 md:scale-100 origin-bottom">
                <OrnateLantern theme={plan.lanternTheme} />
              </div>

              {/* Arched Card Panel */}
              <div
                className={`w-full flex-1 relative flex flex-col items-center text-center rounded-t-[1.35rem] rounded-b-2xl md:rounded-t-[2.2rem] md:rounded-b-3xl bg-gradient-to-b ${theme.panel} border md:border-2 ${theme.archTop} pt-5 sm:pt-7 md:pt-9 pb-2.5 sm:pb-4 md:pb-5 px-1.5 sm:px-3 md:px-4 transition-all duration-300 hover:-translate-y-1 ${
                  isSelected ? 'ring-2 ring-amber-300' : ''
                }`}
              >
                {/* Ribbon Badge for Business & Sub Admin */}
                {plan.badge && (
                  <div
                    className={`mb-1.5 md:mb-2.5 inline-flex items-center gap-0.5 sm:gap-1 px-1.5 sm:px-3 py-0.5 rounded-full bg-gradient-to-r ${plan.badgeColor} text-white text-[7.5px] sm:text-[9px] md:text-[10px] font-black shadow border border-white/30 whitespace-nowrap`}
                  >
                    {plan.id === 'business' ? (
                      <Flame size={9} className="text-yellow-200 shrink-0 hidden sm:inline" />
                    ) : (
                      <Crown size={9} className="text-yellow-200 shrink-0 hidden sm:inline" />
                    )}
                    <span>{plan.badge}</span>
                  </div>
                )}

                <h3 className="text-[11px] sm:text-sm md:text-lg font-black text-white leading-tight">
                  {plan.name}
                </h3>

                <p className="mt-0.5 mb-2 md:mt-1 md:mb-4 text-amber-200 font-black text-[11px] sm:text-sm md:text-lg font-mono">
                  (৳ {plan.priceBn})
                </p>

                {/* Tier-Specific Details */}
                {plan.id === 'personal' && (
                  <div className="w-full flex-1 flex flex-col justify-between mb-2 md:mb-4 text-left bg-black/25 border border-sky-300/25 rounded-xl md:rounded-2xl p-1.5 sm:p-2.5 md:p-3.5 space-y-1.5 md:space-y-2.5">
                    <div>
                      <p className="text-[8.5px] sm:text-[10px] md:text-[11px] font-black text-sky-200 mb-1 md:mb-2 leading-tight">
                        পার্সোনাল একাউন্ট সুবিধা:
                      </p>
                      <div className="space-y-1 md:space-y-1.5">
                        {[
                          'NID check',
                          'জন্ম নিবন্ধন চেক',
                          'পাসপোর্ট চেক',
                          'সার্ভার কপি ও সাইন কপি',
                          'TIN ও শিক্ষা সনদ সেবা',
                        ].map((item) => (
                          <div key={item} className="flex items-start gap-1 text-[8px] sm:text-[10px] md:text-[11px] font-bold text-sky-100 leading-tight">
                            <CheckCircle2 size={10} className="text-sky-300 shrink-0 mt-0.5 md:w-[13px] md:h-[13px]" />
                            <span>{item}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="pt-1 md:pt-2 border-t border-white/10 text-[7.5px] sm:text-[9px] md:text-[10px] font-black text-amber-200 text-center leading-tight">
                      ⚡ ব্যক্তিগত কাজের জন্য সেরা
                    </div>
                  </div>
                )}

                {plan.id === 'business' && (
                  <div className="w-full flex-1 flex flex-col justify-between mb-2 md:mb-4 text-left bg-black/25 border border-rose-300/30 rounded-xl md:rounded-2xl p-1.5 sm:p-2.5 md:p-3.5 space-y-1.5 md:space-y-2.5">
                    <div>
                      <p className="text-[8.5px] sm:text-[10px] md:text-[11px] font-black text-amber-200 mb-1 md:mb-2 leading-tight">
                        বিজনেস একাউন্ট করলে এই সুবিধা গুলো পাবেন না:
                      </p>
                      <div className="space-y-1 md:space-y-1.5">
                        {[
                          'আইডি কার্ড অথবা জন্ম নিবন্ধন সংশোধন',
                          'ভূমি সেবা',
                          'পুলিশ ক্লিয়ারেন্স',
                          'আইডি কার্ড Y Lock',
                          'সুবর্ণ কার্ড সুবিধা',
                        ].map((item) => (
                          <div key={item} className="flex items-start gap-1 text-[8px] sm:text-[10px] md:text-[11px] font-bold text-rose-200 leading-tight">
                            <XCircle size={10} className="text-rose-400 shrink-0 mt-0.5 md:w-[13px] md:h-[13px]" />
                            <span>{item}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="pt-1 md:pt-2 border-t border-white/10 text-[7.5px] sm:text-[9px] md:text-[10px] font-black text-emerald-200 text-center leading-tight">
                      💼 দোকান ও উদ্যোক্তাদের জন্য
                    </div>
                  </div>
                )}

                {plan.id === 'subadmin' && (
                  <div className="w-full flex-1 flex flex-col justify-between mb-2 md:mb-4 text-left bg-black/25 border border-amber-300/35 rounded-xl md:rounded-2xl p-1.5 sm:p-2.5 md:p-3.5 space-y-1.5 md:space-y-2.5">
                    <div>
                      <p className="text-[8.5px] sm:text-[10px] md:text-[11px] font-black text-amber-200 mb-1 md:mb-2 leading-tight">
                        সাব এডমিন একাউন্ট সুবিধা:
                      </p>
                      <div className="space-y-1 md:space-y-1.5">
                        <div className="flex items-start gap-1 text-[8px] sm:text-[10px] md:text-[11px] font-black text-emerald-200 leading-tight">
                          <Star size={10} className="text-amber-300 fill-amber-300 shrink-0 mt-0.5 md:w-[13px] md:h-[13px]" />
                          <span>সকল সার্ভিস নিতে পারবেন এবং ৩% কমে</span>
                        </div>
                        {[
                          'আইডি ও জন্ম নিবন্ধন সংশোধন',
                          'সকল ভূমি সেবা ও খতিয়ান',
                          'পুলিশ ক্লিয়ারেন্স ও Y-Lock',
                          'সুবর্ণ কার্ড ও প্রায়োরিটি সাপোর্ট',
                        ].map((item) => (
                          <div key={item} className="flex items-start gap-1 text-[8px] sm:text-[10px] md:text-[11px] font-bold text-purple-100 leading-tight">
                            <CheckCircle2 size={10} className="text-amber-300 shrink-0 mt-0.5 md:w-[13px] md:h-[13px]" />
                            <span>{item}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="pt-1 md:pt-2 border-t border-white/10 text-[7.5px] sm:text-[9px] md:text-[10px] font-black text-amber-300 text-center leading-tight">
                      👑 ফুল প্যানেল + ৩% স্থায়ী ছাড়
                    </div>
                  </div>
                )}

                {/* Clicking বিস্তারিত দেখুন opens /dashboard/balance */}
                <button
                  type="button"
                  onClick={() => handleChooseRecharge(plan.id)}
                  className={`mt-auto w-full py-1.5 sm:py-2 md:py-2.5 px-1.5 sm:px-3 md:px-4 rounded-full bg-gradient-to-r ${theme.pillBtn} border text-white text-[9px] sm:text-xs md:text-sm font-black shadow-lg flex items-center justify-center gap-0.5 sm:gap-1.5 transition-all cursor-pointer whitespace-nowrap`}
                >
                  <span>বিস্তারিত দেখুন</span>
                  <ChevronRight size={11} className="shrink-0 sm:w-3.5 sm:h-3.5 md:w-[15px] md:h-[15px]" />
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {/* Bottom Trust Bar */}
      <div className="relative z-10 mt-6 pt-4 border-t border-purple-200/70 flex flex-wrap items-center justify-center gap-6 sm:gap-10 text-xs font-bold text-slate-700">
        <div className="flex items-center gap-1.5">
          <ShieldCheck size={16} className="text-emerald-600" />
          <span>নিরাপদ পেমেন্ট</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Headphones size={16} className="text-[#7c3aed]" />
          <span>২৪/৭ সাপোর্ট</span>
        </div>
      </div>

      {/* বিস্তারিত দেখুন Modal */}
      {modalPlan && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/85 backdrop-blur-md overflow-y-auto"
          onClick={() => setModalPlan(null)}
        >
          <div
            className="w-full max-w-3xl max-h-[90vh] bg-[#130a2e] border-2 border-amber-300/50 rounded-[2rem] shadow-2xl flex flex-col overflow-hidden text-white my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 sm:p-6 bg-gradient-to-r from-[#231152] to-[#36156e] border-b border-white/15 flex items-center justify-between gap-3 shrink-0">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-amber-300 mb-1">
                  <Crown size={14} />
                  <span>অ্যাকাউন্টের সেবাসমূহ (ক্লিক করেই সেবা নিতে পারবেন)</span>
                </div>
                <h3 className="text-base sm:text-xl font-black text-white">
                  {modalPlan.name} ({modalPlan.bnTitle}) — ৳ {modalPlan.priceBn}
                </h3>
                <p className="text-xs text-slate-300 mt-0.5">
                  মোট {modalServices.length}টি সেবা • যেকোনো সেবায় ক্লিক করে অর্ডার করুন
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalPlan(null)}
                className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition cursor-pointer shrink-0"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-4 sm:p-6 overflow-y-auto flex-1 grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {modalServices.map((srv, index) => (
                <button
                  type="button"
                  key={`modal-srv-${modalPlan.id}-${srv.id}-${index}`}
                  onClick={() => handleBuyService(srv.id)}
                  className="w-full text-left flex items-start gap-3.5 p-3.5 sm:p-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-amber-300/70 transition cursor-pointer group shadow-md"
                >
                  <div
                    className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl ${
                      srv.color || 'bg-purple-600'
                    } flex items-center justify-center text-xl shrink-0 shadow-lg`}
                  >
                    {srv.icon}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-xs sm:text-sm font-bold text-white leading-snug group-hover:text-amber-200 transition">
                        {srv.title}
                      </h4>
                      <span className="shrink-0 px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-300/40 text-[10px] font-black font-mono">
                        ৳ {srv.price}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-300 mt-1 line-clamp-2">
                      {srv.description}
                    </p>
                    <div className="mt-2.5 flex items-center justify-between gap-2">
                      {srv.deliveryTime ? (
                        <span className="inline-flex items-center gap-1 text-[10px] text-emerald-300 font-semibold">
                          <Clock size={11} />
                          <span>{srv.deliveryTime}</span>
                        </span>
                      ) : (
                        <span />
                      )}
                      <span className="inline-flex items-center gap-1 text-[10px] font-black text-amber-300 group-hover:underline">
                        <ShoppingBag size={11} />
                        <span>অর্ডার করুন →</span>
                      </span>
                    </div>
                  </div>
                </button>
              ))}
            </div>

            <div className="p-4 sm:p-5 bg-[#0c0620] border-t border-white/15 flex flex-col sm:flex-row gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setModalPlan(null)}
                className="sm:w-1/3 py-3 rounded-2xl bg-white/10 hover:bg-white/15 text-slate-200 font-bold text-xs sm:text-sm transition cursor-pointer"
              >
                বন্ধ করুন
              </button>
              <button
                type="button"
                onClick={() => handleChooseRecharge(modalPlan.id)}
                className="flex-1 py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-500 to-amber-500 hover:from-amber-300 hover:to-orange-400 text-slate-950 font-black text-xs sm:text-sm shadow-xl flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <span>এই অ্যাকাউন্টে রিচার্জ করুন (৳ {modalPlan.priceBn})</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
