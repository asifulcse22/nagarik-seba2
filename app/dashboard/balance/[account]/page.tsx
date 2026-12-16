'use client'
import { useState, useEffect, useMemo } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  CreditCard,
  Crown,
  Headphones,
  Search,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Wallet,
  X,
} from 'lucide-react'
import {
  ACCOUNT_PLANS,
  getPlanById,
  getServicesForPlan,
  type AccountPlanId,
} from '@/lib/account-plans'
import { categories as allCategories } from '@/lib/services'
import type { Profile } from '@/lib/types'

const SERVICES_PER_PAGE = 6

export default function AccountPanelPage() {
  const params = useParams()
  const router = useRouter()

  const rawAccount = String(params?.account || 'personal').toLowerCase()
  const isValidAccount = ['personal', 'business', 'subadmin'].includes(rawAccount)
  const planId: AccountPlanId = isValidAccount
    ? (rawAccount as AccountPlanId)
    : 'personal'
  const plan = getPlanById(planId)
  const includedServices = useMemo(() => getServicesForPlan(plan), [plan])

  const [profile, setProfile] = useState<Profile | null>(null)
  const [isGuest, setIsGuest] = useState(false)
  const [method, setMethod] = useState<'bKash' | 'Nagad'>('bKash')
  const [senderNumber, setSenderNumber] = useState('')
  const [trxId, setTrxId] = useState('')
  const [depositAmount, setDepositAmount] = useState(String(plan.price))
  const [copied, setCopied] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [serviceSearch, setServiceSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState('all')
  const [page, setPage] = useState(1)

  useEffect(() => {
    setDepositAmount(String(plan.price))
    setActiveCategory('all')
    setPage(1)
  }, [plan.price, planId])

  useEffect(() => {
    fetch('/api/auth/session')
      .then((res) => res.json())
      .then((data) => {
        if (!data?.user) {
          setIsGuest(true)
        } else {
          setIsGuest(false)
          setProfile(data.user)
        }
      })
      .catch(() => setIsGuest(true))
  }, [])

  const paymentNumbers = {
    bKash: '01350772926',
    Nagad: '01349739103',
  }

  const handleCopy = (num: string, type: 'bKash' | 'Nagad') => {
    navigator.clipboard.writeText(num)
    setMethod(type)
    setCopied(type)
    setTimeout(() => setCopied(null), 2000)
  }

  const handleAddBalance = async () => {
    if (isGuest) {
      alert('🔒 ব্যালেন্স রিচার্জ করতে অনুগ্রহ করে প্রথমে একাউন্ট রেজিস্ট্রেশন অথবা লগইন করুন।')
      router.push(`/auth/register?redirect=${encodeURIComponent(`/dashboard/balance/${planId}`)}`)
      return
    }

    if (!depositAmount || !trxId || !senderNumber) {
      return alert('সবগুলো তথ্য সঠিকভাবে পূরণ করুন')
    }

    if (Number(depositAmount) < plan.price) {
      return alert(
        `${plan.name} এর জন্য সর্বনিম্ন ${plan.priceBn} টাকার নিচে রিচার্জ করা সম্ভব নয়`
      )
    }

    setSubmitting(true)
    try {
      const res = await fetch('/api/recharge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: Number(depositAmount),
          trx_id: trxId.trim().toUpperCase(),
          method,
          sender_number: senderNumber.trim(),
          account_type: plan.dbAccountType,
        }),
      })

      const data = await res.json()
      setSubmitting(false)

      if (!res.ok || !data?.success) {
        alert(data?.message || 'এই TrxID টি আগে ব্যবহার হয়েছে অথবা ভুল!')
      } else {
        alert(`✅ ${plan.name} রিচার্জ সফলভাবে সম্পন্ন হয়েছে! আপনার একাউন্টে টাকা যোগ হয়েছে।`)
        setTrxId('')
        setSenderNumber('')
        setDepositAmount(String(plan.price))
        router.push('/dashboard')
      }
    } catch {
      setSubmitting(false)
      alert('সার্ভারের সাথে সংযোগ করতে সমস্যা হয়েছে!')
    }
  }

  const availableCategories = useMemo(() => {
    const usedCats = new Set(includedServices.map((s) => s.category))
    return allCategories.filter((cat) => cat.id === 'all' || usedCats.has(cat.id))
  }, [includedServices])

  const filteredServices = useMemo(() => {
    return includedServices.filter((srv) => {
      const matchCat = activeCategory === 'all' || srv.category === activeCategory
      if (!matchCat) return false
      if (!serviceSearch.trim()) return true
      const q = serviceSearch.toLowerCase()
      return (
        srv.title.toLowerCase().includes(q) ||
        (srv.titleEn && srv.titleEn.toLowerCase().includes(q)) ||
        srv.description.toLowerCase().includes(q)
      )
    })
  }, [includedServices, activeCategory, serviceSearch])

  const totalPages = Math.max(1, Math.ceil(filteredServices.length / SERVICES_PER_PAGE))
  const safePage = Math.min(page, totalPages)
  const pagedServices = filteredServices.slice(
    (safePage - 1) * SERVICES_PER_PAGE,
    safePage * SERVICES_PER_PAGE
  )

  const walletThemes: Record<
    AccountPlanId,
    {
      outerBg: string
      outerFrame: string
      innerCard: string
      centerRing: string
      inputBorder: string
      submitBtn: string
      servicesCard: string
    }
  > = {
    personal: {
      outerBg: 'bg-[radial-gradient(ellipse_at_top,_#09453c_0%,_#042420_50%,_#021212_100%)]',
      outerFrame: 'from-[#073b33] via-[#042622] to-[#021615] border-emerald-400/35',
      innerCard: 'from-[#0a4f43] via-[#06332c] to-[#031d19] border-emerald-300/35 shadow-[0_0_35px_rgba(16,185,129,0.2)]',
      centerRing: 'from-emerald-500 to-teal-700 border-amber-300/80 shadow-[0_0_20px_rgba(16,185,129,0.55)]',
      inputBorder: 'border-amber-300/50 focus:border-amber-200',
      submitBtn: 'from-emerald-600 via-green-500 to-emerald-600 hover:from-emerald-500 hover:to-green-400 border-amber-200/75 shadow-[0_0_24px_rgba(16,185,129,0.5)]',
      servicesCard: 'from-[#07332c]/95 to-[#031c19]/95 border-emerald-400/30',
    },
    business: {
      outerBg: 'bg-[radial-gradient(ellipse_at_top,_#3b2b0a_0%,_#1e1505_50%,_#0e0a02_100%)]',
      outerFrame: 'from-[#362709] via-[#221805] to-[#120d03] border-amber-400/35',
      innerCard: 'from-[#47340d] via-[#2c2007] to-[#171103] border-amber-300/40 shadow-[0_0_35px_rgba(245,158,11,0.22)]',
      centerRing: 'from-emerald-600 to-teal-800 border-amber-300/85 shadow-[0_0_20px_rgba(245,158,11,0.5)]',
      inputBorder: 'border-amber-300/55 focus:border-amber-200',
      submitBtn: 'from-emerald-600 via-green-500 to-emerald-600 hover:from-emerald-500 hover:to-green-400 border-amber-200/75 shadow-[0_0_24px_rgba(16,185,129,0.5)]',
      servicesCard: 'from-[#302307]/95 to-[#171003]/95 border-amber-400/30',
    },
    subadmin: {
      outerBg: 'bg-[radial-gradient(ellipse_at_top,_#33135e_0%,_#1b0936_50%,_#0c041a_100%)]',
      outerFrame: 'from-[#2e1057] via-[#1b0836] to-[#0f0420] border-purple-400/35',
      innerCard: 'from-[#3d1773] via-[#240d47] to-[#130626] border-amber-300/40 shadow-[0_0_35px_rgba(168,85,247,0.25)]',
      centerRing: 'from-purple-600 to-fuchsia-700 border-amber-300/85 shadow-[0_0_20px_rgba(168,85,247,0.55)]',
      inputBorder: 'border-amber-300/55 focus:border-amber-200',
      submitBtn: 'from-emerald-600 via-green-500 to-emerald-600 hover:from-emerald-500 hover:to-green-400 border-amber-200/75 shadow-[0_0_24px_rgba(16,185,129,0.5)]',
      servicesCard: 'from-[#2a0f50]/95 to-[#140629]/95 border-purple-400/35',
    },
  }

  const wt = walletThemes[planId]

  return (
    <div className={`min-h-screen ${wt.outerBg} text-white py-3 px-4 flex flex-col justify-between`}>
      <div className="w-full max-w-6xl mx-auto space-y-3 my-auto">
        {/* Compact Top Switcher Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="grid grid-cols-3 gap-1 bg-black/35 p-1 rounded-xl border border-white/15 w-full sm:w-[360px]">
            {ACCOUNT_PLANS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => router.push(`/dashboard/balance/${item.id}`)}
                className={`py-1.5 px-2 rounded-lg text-[11px] font-black transition cursor-pointer ${
                  item.id === planId
                    ? 'bg-amber-400 text-slate-950 shadow'
                    : 'text-slate-200 hover:bg-white/10'
                }`}
              >
                {item.name.replace(' Panel', '')}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-[11px] font-bold text-slate-100 transition"
            >
              <ChevronLeft size={14} />
              <span>ড্যাশবোর্ড</span>
            </Link>
            <span className="text-[11px] font-black px-3 py-1.5 rounded-full bg-black/35 border border-amber-300/40 text-amber-200 font-mono">
              ব্যালেন্স: {profile?.balance ?? 0}৳
            </span>
          </div>
        </div>

        {/* Main 2-Column Single-Screen Layout (No Page Scroll!) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {/* LEFT (5 cols): Compact Image 5 / 6 Wallet Card */}
          <div className="lg:col-span-5">
            <div
              className={`h-full flex flex-col justify-between rounded-[1.8rem] bg-gradient-to-b ${wt.outerFrame} border-2 p-3.5 sm:p-4 shadow-[0_22px_55px_rgba(0,0,0,0.55)]`}
            >
              <div className="flex items-center justify-between mb-3 px-1">
                <Link
                  href="/dashboard"
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition"
                  title="ড্যাশবোর্ড"
                >
                  <ChevronLeft size={18} />
                </Link>
                <span className="text-xs font-black text-amber-200">
                  {plan.name} (৳ {plan.priceBn})
                </span>
                <Link
                  href="/dashboard"
                  className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-amber-200 transition"
                  title="ড্যাশবোর্ড"
                >
                  <Wallet size={15} />
                </Link>
              </div>

              {/* Golden Wallet Icon */}
              <div className="relative z-20 -mb-6 flex justify-center">
                <div className="relative w-16 h-12 rounded-xl bg-gradient-to-br from-amber-300 via-amber-400 to-orange-600 border-2 border-amber-100/75 shadow-[0_10px_24px_rgba(245,158,11,0.5)] flex items-center justify-center">
                  <Wallet size={24} className="text-amber-950" />
                  <div className="absolute -top-2 flex gap-1">
                    <span className="w-4 h-4 rounded-full bg-yellow-300 border border-amber-600 text-[9px] font-black text-amber-900 flex items-center justify-center">
                      ৳
                    </span>
                    <span className="w-4 h-4 rounded-full bg-amber-300 border border-amber-700 text-[9px] font-black text-amber-900 flex items-center justify-center">
                      ৳
                    </span>
                  </div>
                </div>
              </div>

              {/* Inner Glass Card */}
              <div
                className={`relative rounded-[1.5rem] bg-gradient-to-b ${wt.innerCard} border pt-8 pb-4 px-3.5 sm:px-4`}
              >
                <Link
                  href="/dashboard"
                  className="absolute top-2.5 right-3 w-6 h-6 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-slate-200 transition"
                  title="ড্যাশবোর্ড"
                >
                  <X size={13} />
                </Link>

                {/* bKash & Nagad (Crystal-clear high-contrast numbers) */}
                <div className="grid grid-cols-2 gap-2.5 mb-3.5">
                  <div
                    onClick={() => setMethod('bKash')}
                    className={`rounded-xl p-2.5 cursor-pointer transition-all border-2 ${
                      method === 'bKash'
                        ? 'bg-[#d81369] border-white shadow-[0_6px_18px_rgba(226,19,110,0.5)]'
                        : 'bg-[#b80e57] border-pink-300/40 opacity-90 hover:opacity-100'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <span className="text-xs font-black text-white">bKash</span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          handleCopy(paymentNumbers.bKash, 'bKash')
                        }}
                        className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-white text-[#b80e57] text-[10px] font-black cursor-pointer shadow-xs"
                      >
                        {copied === 'bKash' ? <CheckCircle size={10} /> : <Copy size={10} />}
                        <span>{copied === 'bKash' ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                    <p className="text-sm sm:text-[15px] font-black text-white font-mono tracking-wider drop-shadow-sm select-all">
                      {paymentNumbers.bKash}
                    </p>
                  </div>

                  <div
                    onClick={() => setMethod('Nagad')}
                    className={`rounded-xl p-2.5 cursor-pointer transition-all border-2 ${
                      method === 'Nagad'
                        ? 'bg-[#ea6a08] border-white shadow-[0_6px_18px_rgba(247,148,29,0.5)]'
                        : 'bg-[#c95704] border-orange-300/40 opacity-90 hover:opacity-100'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <span className="text-xs font-black text-white">Nagad</span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          handleCopy(paymentNumbers.Nagad, 'Nagad')
                        }}
                        className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-white text-[#c95704] text-[10px] font-black cursor-pointer shadow-xs"
                      >
                        {copied === 'Nagad' ? <CheckCircle size={10} /> : <Copy size={10} />}
                        <span>{copied === 'Nagad' ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                    <p className="text-sm sm:text-[15px] font-black text-white font-mono tracking-wider drop-shadow-sm select-all">
                      {paymentNumbers.Nagad}
                    </p>
                  </div>
                </div>

                {/* 3 Circular Step Badges */}
                <div className="flex items-center justify-center gap-2.5 mb-3.5">
                  <div className="w-8 h-8 rounded-full bg-black/35 border border-amber-400/50 flex items-center justify-center text-amber-200">
                    <Smartphone size={14} />
                  </div>
                  <ChevronRight size={13} className="text-amber-300/80" />
                  <div
                    className={`w-10 h-10 rounded-full bg-gradient-to-br ${wt.centerRing} border-2 flex items-center justify-center text-white`}
                  >
                    <CreditCard size={17} />
                  </div>
                  <ChevronRight size={13} className="text-amber-300/80" />
                  <div className="w-8 h-8 rounded-full bg-black/35 border border-amber-400/50 flex items-center justify-center text-amber-200">
                    <CheckCircle size={14} />
                  </div>
                </div>

                {/* 3 Pill Inputs */}
                <div className="space-y-2.5">
                  <input
                    type="tel"
                    placeholder="প্রেরকের মোবাইল নম্বর"
                    value={senderNumber}
                    onChange={(e) => setSenderNumber(e.target.value)}
                    className={`w-full px-4 py-2.5 rounded-full bg-black/35 border ${wt.inputBorder} text-xs text-white placeholder-slate-300/80 focus:outline-none`}
                  />

                  <input
                    type="text"
                    placeholder="ট্রানজেকশন আইডি"
                    value={trxId}
                    onChange={(e) => setTrxId(e.target.value)}
                    className={`w-full px-4 py-2.5 rounded-full bg-black/35 border ${wt.inputBorder} text-xs text-white placeholder-slate-300/80 uppercase focus:outline-none`}
                  />

                  <input
                    type="number"
                    placeholder={`কত টাকা পাঠিয়েছেন? (${plan.price})`}
                    value={depositAmount}
                    onChange={(e) => setDepositAmount(e.target.value)}
                    className={`w-full px-4 py-2.5 rounded-full bg-black/35 border ${wt.inputBorder} text-xs text-white placeholder-slate-300/80 focus:outline-none`}
                  />

                  <button
                    type="button"
                    onClick={handleAddBalance}
                    disabled={submitting}
                    className={`w-full mt-1 py-3 px-4 rounded-full bg-gradient-to-r ${wt.submitBtn} border-2 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition-all disabled:opacity-60 cursor-pointer`}
                  >
                    {submitting ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>প্রসেসিং...</span>
                      </>
                    ) : (
                      <>
                        <span className="w-2 h-2 rounded-full bg-lime-300 shadow-[0_0_8px_#bef264]" />
                        <span>{plan.walletSubmitLabel}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="mt-3 pt-1 flex items-center justify-center gap-6 text-[11px] font-bold text-slate-200">
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck size={13} className="text-amber-300" /> নিরাপদ পেমেন্ট
                </span>
                <span className="inline-flex items-center gap-1">
                  <Headphones size={13} className="text-sky-300" /> ২৪/৭ সাপোর্ট
                </span>
              </div>
            </div>
          </div>

          {/* RIGHT (7 cols): Non-List Visual Grid + Category Chips + Clean Pagination (No Scrollbar!) */}
          <div className="lg:col-span-7">
            <div
              className={`h-full flex flex-col justify-between rounded-[1.8rem] bg-gradient-to-b ${wt.servicesCard} border-2 p-4 sm:p-5 shadow-[0_22px_55px_rgba(0,0,0,0.45)]`}
            >
              <div>
                {/* Header + Search */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3 mb-3 border-b border-white/15">
                  <div>
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-amber-300">
                      <Crown size={13} />
                      <span>
                        {plan.bnTitle} — মোট {includedServices.length}টি সেবা
                        {plan.id === 'subadmin' ? ' (সকল সেবা ৩% কমে)' : ''}
                      </span>
                    </div>
                    <h2 className="text-base sm:text-lg font-black text-white">
                      যেকোনো সেবার কার্ডে ক্লিক করে অর্ডার করুন
                    </h2>
                  </div>

                  <div className="relative sm:w-48">
                    <Search
                      size={14}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-amber-300/80"
                    />
                    <input
                      type="text"
                      placeholder="সেবা খুঁজুন..."
                      value={serviceSearch}
                      onChange={(e) => {
                        setServiceSearch(e.target.value)
                        setPage(1)
                      }}
                      className="w-full pl-8 pr-3 py-1.5 rounded-full bg-black/35 border border-amber-300/35 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-amber-300"
                    />
                  </div>
                </div>

                {/* Category Filter Pills */}
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {availableCategories.map((cat) => {
                    const active = activeCategory === cat.id
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => {
                          setActiveCategory(cat.id)
                          setPage(1)
                        }}
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold border transition cursor-pointer flex items-center gap-1 ${
                          active
                            ? 'bg-amber-400 text-slate-950 border-amber-300 font-black'
                            : 'bg-white/5 text-slate-200 border-white/15 hover:bg-white/15'
                        }`}
                      >
                        <span>{cat.icon}</span>
                        <span>{cat.label}</span>
                      </button>
                    )
                  })}
                </div>

                {/* 3x3 Visual Grid Cards (Instead of a vertical list!) */}
                {pagedServices.length === 0 ? (
                  <div className="text-center py-12 text-xs text-slate-300">
                    কোনো সেবা পাওয়া যায়নি
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {pagedServices.map((srv, idx) => (
                      <Link
                        key={`${srv.id}-${idx}`}
                        href={`/dashboard?service=${encodeURIComponent(srv.id)}`}
                        className="group relative rounded-2xl bg-white/5 hover:bg-white/15 border border-white/15 hover:border-amber-300/70 p-3 flex flex-col items-center text-center transition-all hover:-translate-y-0.5 shadow"
                      >
                        <div
                          className={`w-10 h-10 rounded-xl ${
                            srv.color || 'bg-purple-600'
                          } flex items-center justify-center text-xl mb-2 shadow group-hover:scale-110 transition`}
                        >
                          {srv.icon}
                        </div>

                        <h3 className="text-xs font-bold text-white group-hover:text-amber-200 leading-snug line-clamp-2 min-h-[2rem]">
                          {srv.title}
                        </h3>

                        <div className="mt-2 w-full flex items-center justify-between gap-1 pt-2 border-t border-white/10">
                          <div className="flex items-center gap-1">
                            <span className="text-[11px] font-black text-amber-300 font-mono">
                              ৳{srv.price}
                            </span>
                            {srv.originalPrice && srv.originalPrice > srv.price && (
                              <span className="text-[9px] text-slate-400 line-through font-mono">
                                ৳{srv.originalPrice}
                              </span>
                            )}
                          </div>
                          <span className="inline-flex items-center gap-0.5 text-[10px] font-black text-emerald-300 group-hover:text-amber-200">
                            <ShoppingBag size={10} />
                            <span>কিনুন</span>
                          </span>
                        </div>

                        {srv.deliveryTime && (
                          <span className="absolute top-2 right-2 text-[9px] text-emerald-200 bg-black/45 px-1.5 py-0.5 rounded-full inline-flex items-center gap-0.5">
                            <Clock size={8} />
                            {srv.deliveryTime}
                          </span>
                        )}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* Clean Pagination Bar (No Scrolling Needed!) */}
              {totalPages > 1 && (
                <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between gap-2 text-xs font-bold">
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-35 text-white inline-flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ChevronLeft size={14} />
                    <span>আগের</span>
                  </button>

                  <span className="text-[11px] text-amber-200 font-mono">
                    পৃষ্ঠা {safePage} / {totalPages} ({filteredServices.length}টি সেবা)
                  </span>

                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-35 text-white inline-flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <span>পরের</span>
                    <ChevronRight size={14} />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
