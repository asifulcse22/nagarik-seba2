'use client'
import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import {
  Home, Menu, X, LogOut, User, Search,
  Wallet, Settings, Clock, Send, ArrowDownToLine,
  CreditCard, Sparkles, ArrowRight, ArrowLeft, UserCheck, Eye, EyeOff, Lock, Phone,
  Upload, CheckCircle2, ShoppingBag, Crown, ShieldCheck
} from 'lucide-react'
import type { Profile } from '@/lib/types'
import { categories, services as staticServices } from '@/lib/services'
import type { LandFormField } from '@/lib/services'
import { getDiscountedPrice, isServiceExcludedForBusiness } from '@/lib/account-plans'

const WHATSAPP_LINK = "https://wa.me/message/IRJQGSC2B72EE1"

function DashboardContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [services, setServices] = useState<any[]>(staticServices)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [activeCategory, setActiveCategory] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')

  const [profile, setProfile] = useState<Profile | null>({
    id: 'guest_user',
    full_name: 'প্রিয় নাগরিক',
    balance: 0,
    account_type: 'Free',
    role: 'citizen'
  } as any)
  const [isRegistered, setIsRegistered] = useState(false)
  const [sessionSynced, setSessionSynced] = useState(false)

  const [authModalOpen, setAuthModalOpen] = useState(false)
  const [authTab, setAuthTab] = useState<'register' | 'login'>('register')
  const [authForm, setAuthForm] = useState({ name: '', phone: '', email: '', password: '' })
  const [authNotice, setAuthNotice] = useState('')
  const [pendingService, setPendingService] = useState<any | null>(null)
  const [showPassword, setShowPassword] = useState(false)
  const [authLoading, setAuthLoading] = useState(false)

  const [activeService, setActiveService] = useState<any | null>(null)
  const [orderInput, setOrderInput] = useState('')
  const [correctionDetails, setCorrectionDetails] = useState('')
  const [uploadedFiles, setUploadedFiles] = useState<{ nidImage?: string; birthImage?: string }>({})

  const [birthForm, setBirthForm] = useState({
    motherNidOrBirth: '',
    fatherNidOrBirth: '',
    childName: '',
    birthDateTimePlace: '',
    permanentAddress: '',
    guardianPhone: ''
  })

  const [landFormValues, setLandFormValues] = useState<Record<string, string>>({})
  const [landFormFiles, setLandFormFiles] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)
  const [toast, setToast] = useState<{ title: string; message: string; show: boolean; actionBtn?: string; actionType?: 'recharge' | 'auth' } | null>(null)

  useEffect(() => {
    setServices(staticServices)
    const savedUser = typeof window !== 'undefined' ? localStorage.getItem('bd_portal_user') : null
    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser)
        setProfile(parsed)
        setIsRegistered(Boolean(parsed.phone || parsed.full_name !== 'প্রিয় নাগরিক'))
      } catch {
        setProfile({ id: 'guest_user', full_name: 'প্রিয় নাগরিক', balance: 0, account_type: 'Free', role: 'citizen' } as any)
        setIsRegistered(false)
      }
    }

    const syncSessionInBackground = async () => {
      try {
        const res = await fetch('/api/auth/session')
        if (!res.ok) return
        const data = await res.json()
        if (data?.user) {
          setProfile(data.user)
          setIsRegistered(true)
          localStorage.setItem('bd_portal_user', JSON.stringify(data.user))
        } else if (data?.dbConfigured) {
          localStorage.removeItem('bd_portal_user')
          setIsRegistered(false)
          setProfile({ id: 'guest_user', full_name: 'প্রিয় নাগরিক', balance: 0, account_type: 'Free', role: 'citizen' } as any)
        }
      } catch {}
      finally {
        setSessionSynced(true)
      }
    }
    syncSessionInBackground()
  }, [])

  useEffect(() => {
    if (!sessionSynced) return
    const serviceIdParam = searchParams.get('service')
    if (!serviceIdParam) return
    const target = staticServices.find((s) => s.id === serviceIdParam)
    if (target) handleServiceClick(target)
  }, [searchParams, sessionSynced])

  const triggerToast = (title: string, message: string, actionBtn?: string, actionType?: 'recharge' | 'auth') => {
    setToast({ title, message, show: true, actionBtn, actionType })
    setTimeout(() => { setToast(prev => prev ? { ...prev, show: false } : null) }, 5500)
  }

  const openServiceForm = (service: any) => {
    setActiveService(service)
    setOrderInput('')
    setCorrectionDetails('')
    setUploadedFiles({})
    setBirthForm({
      motherNidOrBirth: '',
      fatherNidOrBirth: '',
      childName: '',
      birthDateTimePlace: '',
      permanentAddress: '',
      guardianPhone: profile?.phone || ''
    })
    if (service.fields && Array.isArray(service.fields)) {
      const initialValues: Record<string, string> = {}
      service.fields.forEach((f: LandFormField) => {
        if (f.type === 'select' && f.options && f.options.length > 0) {
          initialValues[f.name] = f.options[0]
        } else {
          initialValues[f.name] = ''
        }
      })
      setLandFormValues(initialValues)
      setLandFormFiles({})
    }
  }

  const handleServiceClick = (service: any) => {
    if (!isRegistered) {
      setPendingService(service)
      setAuthNotice(`"${service.title}" সেবাটি নিতে প্রথমে অ্যাকাউন্ট রেজিস্ট্রেশন করুন। রেজিস্ট্রেশনের পর ডিপোজিট পেজে নিয়ে যাওয়া হবে।`)
      setAuthTab('register')
      setAuthModalOpen(true)
      return
    }

    if (profile?.account_type === 'Business' && isServiceExcludedForBusiness(service)) {
      alert(`⚠️ Business Account-এ "${service.title}" সেবাটি অন্তর্ভুক্ত নয়। সকল সেবা ৩% কমে পেতে Sub Admin Panel আপগ্রেড করুন।`)
      router.push('/dashboard/balance/subadmin')
      return
    }

    const effectivePrice = getDiscountedPrice(Number(service.price || 0), profile?.account_type)
    const currentBalance = Number(profile?.balance || 0)
    if (currentBalance < effectivePrice) {
      alert(`⚠️ "${service.title}" সেবাটি নিতে ডিপোজিট করতে হবে (প্রয়োজন ৳${effectivePrice}, আপনার ব্যালেন্স ৳${currentBalance})। আপনাকে ডিপোজিট পেজে নেওয়া হচ্ছে।`)
      router.push('/dashboard/balance')
      return
    }

    openServiceForm(service)
  }

  const handleFileUpload = (type: 'nidImage' | 'birthImage', e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) setUploadedFiles(prev => ({ ...prev, [type]: file.name }))
  }

  const handleLandFileUpload = (fieldName: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) setLandFormFiles(prev => ({ ...prev, [fieldName]: file.name }))
  }

  const isLandOfficialService = Boolean(activeService?.fields && Array.isArray(activeService.fields))
  const isCorrectionService = !isLandOfficialService && (
    activeService?.id?.includes('correction') ||
    activeService?.id?.includes('transfer') ||
    activeService?.title?.includes('সংশোধন') ||
    activeService?.title?.includes('স্থানান্তর')
  )
  const isNewBirthService = !isLandOfficialService && (
    activeService?.id === 'new-birth-reg' ||
    activeService?.title?.includes('নতুন জন্মনিবন্ধন')
  )

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setAuthLoading(true)
    const cleanName = authForm.name.trim() || 'নাগরিক'
    const cleanPhone = authForm.phone.trim()
    const password = authForm.password.trim()

    try {
      if (authTab === 'register') {
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            full_name: cleanName,
            phone: cleanPhone,
            email: authForm.email || `${cleanPhone}@service.gov.bd`,
            password
          }),
        })
        const data = await res.json()
        if (!res.ok || !data?.user) {
          alert(data?.error || 'রেজিস্ট্রেশন করতে সমস্যা হয়েছে')
          return
        }
        setProfile(data.user)
        setIsRegistered(true)
        localStorage.setItem('bd_portal_user', JSON.stringify(data.user))
        setAuthModalOpen(false)
        setAuthNotice('')
        setPendingService(null)
        router.push('/dashboard/balance')
      } else {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ identifier: cleanPhone, password }),
        })
        const data = await res.json()
        if (!res.ok || !data?.user) {
          alert(data?.error || 'মোবাইল নম্বর বা পাসওয়ার্ড সঠিক নয়')
          return
        }
        setProfile(data.user)
        setIsRegistered(true)
        localStorage.setItem('bd_portal_user', JSON.stringify(data.user))
        setAuthModalOpen(false)
        setAuthNotice('')

        const needed = Number(pendingService?.price || 0)
        if (Number(data.user.balance || 0) <= 0 || Number(data.user.balance || 0) < needed) {
          setPendingService(null)
          router.push('/dashboard/balance')
          return
        }

        if (pendingService) {
          const svc = pendingService
          setPendingService(null)
          openServiceForm(svc)
        } else {
          triggerToast('লগইন সফল!', `স্বাগতম, ${data.user.full_name}!`)
        }
      }
    } catch {
      alert('সার্ভারের সাথে সংযোগ করতে সমস্যা হয়েছে')
    } finally {
      setAuthLoading(false)
    }
  }

  const handlePlaceOrder = async (service: any) => {
    if (!isRegistered) {
      setAuthTab('register')
      setAuthModalOpen(true)
      return
    }
    const effectivePrice = getDiscountedPrice(Number(service.price || 0), profile?.account_type)
    if ((profile?.balance || 0) < effectivePrice) {
      alert(`⚠️ পর্যাপ্ত ব্যালেন্স নেই! "${service.title}" সেবাটি নিতে ৳ ${effectivePrice} প্রয়োজন।`)
      router.push('/dashboard/balance')
      return
    }

    let payload = ''
    if (service.fields && Array.isArray(service.fields)) {
      for (const field of service.fields as LandFormField[]) {
        if (field.required) {
          if (field.type === 'file' && !landFormFiles[field.name]) {
            return alert(`অনুগ্রহ করে "${field.label}" আপলোড করুন!`)
          } else if (field.type !== 'file' && !landFormValues[field.name]?.trim()) {
            return alert(`অনুগ্রহ করে "${field.label}" পূরণ করুন!`)
          }
        }
      }
      const formattedData: Record<string, string> = { service_category: '🏡 ভূমি সেবা', service_name: service.title }
      ;(service.fields as LandFormField[]).forEach(field => {
        formattedData[field.label] = field.type === 'file' ? (landFormFiles[field.name] || 'দেওয়া হয়নি') : (landFormValues[field.name]?.trim() || 'দেওয়া হয়নি')
      })
      payload = JSON.stringify(formattedData)
    } else if (isNewBirthService) {
      if (!birthForm.childName.trim() || !birthForm.motherNidOrBirth.trim() || !birthForm.fatherNidOrBirth.trim()) {
        return alert('অনুগ্রহ করে বাচ্চা এবং মাতা-পিতার প্রয়োজনীয় তথ্য দিন!')
      }
      payload = JSON.stringify(birthForm)
    } else if (isCorrectionService) {
      if (!orderInput.trim() || !correctionDetails.trim()) {
        return alert('অনুগ্রহ করে NID নম্বর ও সংশোধিত তথ্য চাহিদা লিখুন!')
      }
      payload = JSON.stringify({
        nid_or_info: orderInput.trim(),
        demanded_correction: correctionDetails.trim(),
        attached_nid: uploadedFiles.nidImage || 'জমা দেওয়া হয়নি',
        attached_birth_cert: uploadedFiles.birthImage || 'জমা দেওয়া হয়নি'
      })
    } else {
      if (!orderInput.trim()) return alert('অনুগ্রহ করে প্রয়োজনীয় তথ্য দিন!')
      payload = orderInput.trim()
    }

    setSubmitting(true)
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ service_id: service.id, service_name: service.title, price: service.price, input_data: payload }),
      })
      const data = await res.json()
      if (res.status === 401) {
        setIsRegistered(false)
        localStorage.removeItem('bd_portal_user')
        setAuthTab('login')
        setAuthModalOpen(true)
      } else if (!res.ok || !data?.success) {
        alert(data?.message || data?.error || 'অর্ডার করতে সমস্যা হয়েছে।')
      } else {
        alert('✅ আপনার সেবা অর্ডার সফল হয়েছে!')
        setActiveService(null)
        setOrderInput('')
        setCorrectionDetails('')
        setUploadedFiles({})
        setProfile(prev => {
          const charged = data.charged ?? getDiscountedPrice(Number(service.price || 0), prev?.account_type)
          const updated = prev ? { ...prev, balance: data.balance ?? (prev.balance - charged) } : null
          if (updated) localStorage.setItem('bd_portal_user', JSON.stringify(updated))
          return updated
        })
      }
    } catch {
      alert('সার্ভারের সাথে সংযোগ করতে সমস্যা হয়েছে।')
    }
    setSubmitting(false)
  }

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    localStorage.removeItem('bd_portal_user')
    setIsRegistered(false)
    setProfile({ id: 'guest_user', full_name: 'প্রিয় নাগরিক', balance: 0, account_type: 'Free', role: 'citizen' } as any)
    router.push('/')
  }

  const filteredServices = services.filter(s => {
    const matchCat = activeCategory === 'all' || s.category === activeCategory
    const matchSearch =
      s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ((s.titleEn || s.title_en) && (s.titleEn || s.title_en).toLowerCase().includes(searchQuery.toLowerCase()))
    return matchCat && matchSearch
  })

  const navItems = [
    { href: '/dashboard', icon: Home, label: 'ড্যাশবোর্ড' },
    { href: '/dashboard/profile', icon: User, label: 'প্রোফাইল' },
    { href: '/dashboard/orders', icon: Clock, label: 'অর্ডার লিস্ট' },
    { href: '/dashboard/balance', icon: Wallet, label: 'রিচার্জ / অ্যাকাউন্ট' },
    { href: '/dashboard/withdraw', icon: ArrowDownToLine, label: 'উইথড্র করুন' },
    { href: '/dashboard/settings', icon: Settings, label: 'সেটিংস' },
  ]

  const displayName = profile?.full_name || 'প্রিয় নাগরিক'
  const userInitial = displayName.charAt(0).toUpperCase()

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-[#f5f3ff] via-[#f8fafc] to-[#eef2ff] antialiased relative">
      {/* Toast Notification */}
      {toast && toast.show && (
        <div className="fixed top-6 right-6 z-50 p-4 rounded-2xl bg-white border-2 border-amber-400 shadow-2xl flex items-start gap-3.5 w-84 sm:w-96">
          <div className="p-2.5 bg-amber-50 text-amber-600 rounded-xl shrink-0 border border-amber-200">
            <CreditCard size={18} />
          </div>
          <div className="flex-1">
            <h5 className="text-xs font-black text-slate-900">{toast.title}</h5>
            <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed font-semibold">{toast.message}</p>
            {toast.actionBtn && (
              <div className="mt-3 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setToast(null)
                    if (toast.actionType === 'auth') setAuthModalOpen(true)
                    else router.push('/dashboard/balance')
                  }}
                  className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-purple-700 to-indigo-600 text-white font-bold text-[11px] shadow-sm cursor-pointer"
                >
                  {toast.actionBtn}
                </button>
                <button type="button" onClick={() => setToast(null)} className="px-2 py-1 text-slate-400 text-[11px] font-semibold cursor-pointer">
                  বন্ধ
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-black/45 backdrop-blur-xs lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Left Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-gradient-to-b from-[#2e1065] via-[#4c1d95] to-[#312e81] flex flex-col transform transition-transform duration-300 lg:translate-x-0 lg:static ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center justify-between px-6 py-5 border-b border-white/10">
          <Link href="/" className="text-white font-black text-xl tracking-tight flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-white/15 flex items-center justify-center text-amber-300 text-base">ন</span>
            <span>নাগরিক সেবা</span>
          </Link>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-white/70 hover:text-white"><X size={20} /></button>
        </div>

        <div className="px-4 py-5">
          <div className="bg-gradient-to-br from-amber-300 via-amber-400 to-orange-500 rounded-3xl p-5 text-center text-slate-950 shadow-xl border border-amber-200/50">
            <p className="text-[11px] font-black mb-1 uppercase tracking-wider text-slate-900/80">বর্তমান ব্যালেন্স</p>
            <p className="text-3xl font-black mb-3.5 font-mono text-slate-950">{profile?.balance || 0} ৳</p>
            <button
              onClick={() => router.push('/dashboard/balance')}
              className="w-full bg-white text-orange-600 py-2.5 rounded-xl text-xs font-black hover:bg-orange-50 shadow-sm cursor-pointer transition"
            >
              ⚡ রিচার্জ করুন
            </button>
          </div>
        </div>

        <nav className="flex-1 px-3 py-2 space-y-1">
          {navItems.map(item => (
            <button
              key={item.label}
              onClick={() => {
                setSidebarOpen(false)
                if (item.href === '/dashboard') setActiveService(null)
                else router.push(item.href)
              }}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold text-purple-100 hover:text-white hover:bg-white/10 transition text-left cursor-pointer"
            >
              <item.icon size={18} className="text-amber-300/90" />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="px-3 py-4 border-t border-white/10 space-y-2">
          <Link href="/" className="w-full flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-purple-200 hover:text-white hover:bg-white/10 text-xs font-bold transition">
            <ArrowLeft size={16} /> হোমপেজে ফিরে যান
          </Link>
          {isRegistered ? (
            <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-rose-300 hover:bg-rose-600/30 text-xs font-bold cursor-pointer">
              <LogOut size={16} /> লগআউট
            </button>
          ) : (
            <button onClick={() => { setAuthTab('register'); setAuthModalOpen(true) }} className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black shadow-sm cursor-pointer transition">
              <UserCheck size={16} /> একাউন্ট রেজিস্ট্রেশন
            </button>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white/90 backdrop-blur-md border-b border-purple-100 sticky top-0 z-30 h-[68px] flex items-center px-4 sm:px-6 gap-3">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 text-gray-500 rounded-xl hover:bg-gray-100 cursor-pointer"><Menu size={22} /></button>
          <Link href="/" className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-purple-700 bg-purple-50 hover:bg-purple-100 rounded-xl border border-purple-200 transition">
            <ArrowLeft size={14} /> হোমপেজ
          </Link>

          <div className="flex-1 relative max-w-md hidden sm:block">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="যেকোনো সরকারি সেবা খুঁজুন..."
              className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-purple-50/50 border border-purple-100 rounded-2xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-300"
            />
          </div>

          <div className="ml-auto flex items-center gap-2.5 sm:gap-3">
            <a href={WHATSAPP_LINK} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 bg-[#00c853] hover:bg-[#00b34a] text-white font-bold text-xs rounded-full shadow-md transition">
              <span>💬</span>
              <span className="hidden sm:inline">WhatsApp সাপোর্ট</span>
            </a>
            <div className="flex items-center gap-2">
              <div className="hidden sm:block text-right">
                <p className="text-xs font-black text-slate-800">{displayName}</p>
                <p className="text-[10px] text-purple-700 font-bold font-mono">ব্যালেন্স: {profile?.balance || 0}৳</p>
              </div>
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-purple-600 to-indigo-700 flex items-center justify-center text-white font-black text-sm uppercase shadow-md">{userInitial}</div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-24 overflow-y-auto space-y-6">
          {/* Sleek Upgraded Welcome Banner */}
          <div className="relative overflow-hidden bg-gradient-to-r from-[#2e1065] via-[#6d28d9] to-[#7c3aed] rounded-3xl p-6 sm:p-8 text-white shadow-[0_18px_45px_rgba(109,40,217,0.28)]">
            <div className="absolute -right-12 -top-12 w-56 h-56 rounded-full bg-fuchsia-400/20 blur-3xl pointer-events-none" />
            <div className="absolute right-20 -bottom-16 w-48 h-48 rounded-full bg-amber-300/15 blur-3xl pointer-events-none" />

            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-[11px] font-bold text-amber-200 mb-3">
                  <Sparkles size={13} />
                  <span>অ্যাকাউন্ট ধরন: {profile?.account_type || 'Free'} • {services.length}+ সক্রিয় সেবা</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-black mb-1.5 leading-tight">
                  আস্সালামু আলাইকুম, {displayName}! 👋
                </h2>
                <p className="text-purple-100 text-xs sm:text-sm font-medium max-w-xl">
                  আজকে আপনি কোন সরকারি সেবাটি নিতে চান? নিচের যেকোনো সেবায় ক্লিক করে সহজেই অর্ডার করতে পারবেন।
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <div className="px-4 py-2.5 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20">
                  <p className="text-[10px] text-purple-200 font-bold">আপনার ব্যালেন্স</p>
                  <p className="text-lg font-black text-amber-300 font-mono">৳ {profile?.balance || 0}</p>
                </div>
                <button
                  type="button"
                  onClick={() => router.push('/dashboard/balance')}
                  className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-300 via-amber-400 to-orange-400 hover:from-amber-200 hover:to-orange-300 text-slate-950 px-6 py-3.5 rounded-2xl font-black text-xs sm:text-sm shadow-lg hover:-translate-y-0.5 transition cursor-pointer"
                >
                  <Wallet size={17} />
                  <span>রিচার্জ করুন</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>
          </div>

          {/* 2 Clean Quick-Action Cards Below Welcome Card */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div
              onClick={() => router.push('/dashboard/orders')}
              className="group bg-white rounded-3xl p-4 sm:p-5 border border-purple-100 hover:border-indigo-400 shadow-sm hover:shadow-lg transition-all cursor-pointer flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 border border-indigo-100 flex items-center justify-center group-hover:scale-105 transition shrink-0">
                  <Clock size={22} />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-900">আমার অর্ডার লিস্ট</h3>
                  <p className="text-[11px] text-slate-500 font-semibold mt-0.5">সকল আবেদনের লাইভ স্ট্যাটাস দেখুন</p>
                </div>
              </div>
              <ArrowRight size={18} className="text-indigo-500 shrink-0 group-hover:translate-x-0.5 transition" />
            </div>

            <div
              onClick={() => router.push('/dashboard/withdraw')}
              className="group bg-white rounded-3xl p-4 sm:p-5 border border-purple-100 hover:border-emerald-400 shadow-sm hover:shadow-lg transition-all cursor-pointer flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center group-hover:scale-105 transition shrink-0">
                  <ShieldCheck size={22} />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-900">উইথড্র / টাকা তুলুন</h3>
                  <p className="text-[11px] text-slate-500 font-semibold mt-0.5">bKash ও Nagad-এ দ্রুত পেমেন্ট</p>
                </div>
              </div>
              <ArrowRight size={18} className="text-emerald-600 shrink-0 group-hover:translate-x-0.5 transition" />
            </div>
          </div>

          {/* Mobile Search Box */}
          <div className="sm:hidden relative">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="সেবা খুঁজুন..."
              className="w-full pl-10 pr-4 py-3 text-xs bg-white border border-purple-100 rounded-2xl text-slate-900 shadow-xs"
            />
          </div>

          {/* Categories */}
          <div className="flex flex-wrap gap-2">
            {categories.map(cat => {
              const isActive = activeCategory === cat.id
              return (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-bold transition cursor-pointer border ${
                    isActive
                      ? 'bg-[#7c3aed] text-white border-[#7c3aed] shadow-md'
                      : 'bg-white text-gray-700 border-purple-100 hover:border-purple-300 hover:text-purple-700'
                  }`}
                >
                  {cat.icon} {cat.label}
                </button>
              )
            })}
          </div>

          {/* Polished Services Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {filteredServices.map((service, index) => {
              const effectivePrice = getDiscountedPrice(service.price, profile?.account_type)
              const hasDiscount = profile?.account_type === 'Sub Admin' && effectivePrice < service.price
              const businessLocked = profile?.account_type === 'Business' && isServiceExcludedForBusiness(service)
              return (
              <div
                key={`${service.id}-${index}`}
                onClick={() => handleServiceClick(service)}
                className="bg-white hover:bg-gradient-to-b hover:from-white hover:to-purple-50/50 rounded-3xl p-4 sm:p-5 flex flex-col items-center text-center border border-purple-100/80 shadow-xs hover:shadow-xl hover:border-purple-300 hover:-translate-y-1 transition-all cursor-pointer relative group"
              >
                {service.deliveryTime && (
                  <div className="absolute top-3 right-3 bg-amber-50 text-amber-800 text-[9px] font-black px-2 py-0.5 rounded-full border border-amber-200">
                    ⏱ {service.deliveryTime}
                  </div>
                )}
                <div className={`w-14 h-14 sm:w-16 sm:h-16 ${service.color || 'bg-purple-50 text-purple-600'} rounded-2xl flex items-center justify-center text-3xl mb-3 shadow-xs group-hover:scale-110 transition-transform`}>
                  {service.icon}
                </div>
                <p className="text-xs sm:text-sm font-black text-slate-800 leading-snug mb-3 line-clamp-2 min-h-[2.3rem]">
                  {service.title}
                </p>
                <div className="mt-auto w-full pt-2.5 border-t border-purple-50 flex items-center justify-between gap-1">
                  <div className="flex items-center gap-1">
                    <span className="bg-purple-50 text-purple-700 px-2.5 py-1 rounded-full text-[11px] font-black font-mono border border-purple-100">
                      ৳ {effectivePrice}
                    </span>
                    {hasDiscount && (
                      <span className="text-[10px] text-slate-400 line-through font-mono">৳{service.price}</span>
                    )}
                  </div>
                  <span className={`inline-flex items-center gap-1 text-[10px] font-black ${businessLocked ? 'text-rose-600' : 'text-emerald-700 group-hover:text-purple-700'}`}>
                    <ShoppingBag size={11} />
                    <span>{businessLocked ? 'Sub Admin' : 'অর্ডার'}</span>
                  </span>
                </div>
              </div>
              )
            })}
          </div>
        </main>
      </div>

      {/* Auth Modal */}
      {authModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-950/70 backdrop-blur-xs" onClick={() => setAuthModalOpen(false)}>
          <div className="bg-white rounded-3xl w-full max-w-[420px] p-6 relative overflow-hidden shadow-2xl" onClick={e => e.stopPropagation()}>
            <button onClick={() => setAuthModalOpen(false)} className="absolute top-3 right-3 p-2 text-slate-400 hover:text-slate-700 cursor-pointer"><X size={18} /></button>
            <div className="text-center mb-4">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-gradient-to-br from-purple-600 to-indigo-700 flex items-center justify-center text-white font-black text-xl mb-2">ন</div>
              <h3 className="text-lg font-black text-slate-900">নাগরিক সেবা একাউন্ট</h3>
              {authNotice && (
                <p className="mt-2 text-[11px] font-bold text-amber-900 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                  🔒 {authNotice}
                </p>
              )}
            </div>

            <div className="p-1 rounded-xl bg-slate-100 flex gap-1 mb-4">
              <button
                type="button"
                onClick={() => setAuthTab('register')}
                className={`flex-1 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${authTab === 'register' ? 'bg-purple-600 text-white shadow-sm' : 'text-slate-600'}`}
              >
                রেজিস্ট্রেশন
              </button>
              <button
                type="button"
                onClick={() => setAuthTab('login')}
                className={`flex-1 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${authTab === 'login' ? 'bg-purple-600 text-white shadow-sm' : 'text-slate-600'}`}
              >
                লগইন
              </button>
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-3">
              {authTab === 'register' && (
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">আপনার পূর্ণ নাম</label>
                  <input type="text" required placeholder="আপনার পুরো নাম লিখুন" value={authForm.name} onChange={e => setAuthForm({ ...authForm, name: e.target.value })} className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold" />
                </div>
              )}
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">মোবাইল নম্বর</label>
                <div className="relative">
                  <Phone size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input type="tel" required placeholder="01XXXXXXXXX" value={authForm.phone} onChange={e => setAuthForm({ ...authForm, phone: e.target.value })} className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold" />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">পাসওয়ার্ড</label>
                <div className="relative">
                  <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input type={showPassword ? 'text' : 'password'} required placeholder="পাসওয়ার্ড দিন" value={authForm.password} onChange={e => setAuthForm({ ...authForm, password: e.target.value })} className="w-full pl-9 pr-9 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold" />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 cursor-pointer">
                    {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
              </div>
              <button type="submit" disabled={authLoading} className="w-full py-3 bg-gradient-to-r from-purple-700 to-indigo-600 text-white font-bold text-xs rounded-xl cursor-pointer disabled:opacity-50">
                {authLoading ? 'প্রক্রিয়াধীন...' : (authTab === 'register' ? 'রেজিস্ট্রেশন সম্পন্ন করুন →' : 'লগইন করুন →')}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Service Order Modal */}
      {activeService && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs" onClick={() => setActiveService(null)}>
          <div className="bg-white rounded-3xl w-full max-w-lg p-5 sm:p-7 shadow-2xl border border-purple-100 max-h-[92vh] flex flex-col overflow-hidden" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between pb-4 border-b border-purple-50 shrink-0">
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 rounded-2xl ${activeService.color || 'bg-purple-50'} flex items-center justify-center text-2xl shrink-0`}>
                  {activeService.icon}
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-black text-slate-900">{activeService.title}</h3>
                  <p className="text-[#7c3aed] font-black text-xs sm:text-sm font-mono">
                    চার্জ: ৳ {getDiscountedPrice(activeService.price, profile?.account_type)}
                    {profile?.account_type === 'Sub Admin' && ' (৩% ছাড়!)'}
                  </p>
                </div>
              </div>
              <button onClick={() => setActiveService(null)} className="p-2 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-100 cursor-pointer"><X size={18} /></button>
            </div>

            <div className="py-4 overflow-y-auto space-y-4">
              {!isRegistered ? (
                <div className="p-3.5 rounded-2xl bg-purple-50 border border-purple-200 flex items-center justify-between gap-2.5">
                  <span className="text-xs text-purple-950 font-bold">🔒 অর্ডার করতে আগে লগইন বা রেজিস্ট্রেশন করুন</span>
                  <button type="button" onClick={() => { setAuthTab('register'); setAuthModalOpen(true) }} className="px-3.5 py-1.5 rounded-xl bg-[#7c3aed] text-white text-xs font-black shrink-0 cursor-pointer">
                    রেজিস্ট্রেশন / লগইন
                  </button>
                </div>
              ) : (profile?.balance || 0) < activeService.price ? (
                <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-300 flex items-center justify-between gap-2.5">
                  <span className="text-xs text-amber-950 font-bold">⚠️ আপনার ব্যালেন্স ৳ {profile?.balance || 0}। অর্ডার করতে ৳ {activeService.price} প্রয়োজন।</span>
                  <button type="button" onClick={() => router.push('/dashboard/balance')} className="px-3.5 py-1.5 rounded-xl bg-amber-500 text-white text-xs font-black shrink-0 cursor-pointer">
                    ⚡ রিচার্জ করুন →
                  </button>
                </div>
              ) : null}

              {isLandOfficialService ? (
                <div className="space-y-3">
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-start gap-2 text-emerald-900">
                    <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                    <p className="text-[11px] font-bold">{activeService.officialNote || 'নিচের প্রয়োজনীয় তথ্যগুলো পূরণ করুন।'}</p>
                  </div>
                  {(activeService.fields as LandFormField[]).map((field) => (
                    <div key={field.name}>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        {field.label} {field.required && <span className="text-red-500">*</span>}
                      </label>
                      {field.type === 'select' ? (
                        <select value={landFormValues[field.name] || ''} onChange={e => setLandFormValues(prev => ({ ...prev, [field.name]: e.target.value }))} className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold">
                          {field.options?.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                        </select>
                      ) : field.type === 'textarea' ? (
                        <textarea rows={2} value={landFormValues[field.name] || ''} onChange={e => setLandFormValues(prev => ({ ...prev, [field.name]: e.target.value }))} placeholder={field.placeholder || ''} className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold resize-none" />
                      ) : field.type === 'file' ? (
                        <label className="flex flex-col items-center p-3 border-2 border-dashed border-purple-300 rounded-xl bg-purple-50/30 cursor-pointer text-center">
                          <Upload size={16} className="text-purple-600 mb-1" />
                          <span className="text-[10px] font-bold text-purple-700">{landFormFiles[field.name] ? `✅ ${landFormFiles[field.name]}` : 'ফাইল / ছবি সিলেক্ট করুন'}</span>
                          <input type="file" accept="image/*,.pdf" className="hidden" onChange={e => handleLandFileUpload(field.name, e)} />
                        </label>
                      ) : (
                        <input type="text" value={landFormValues[field.name] || ''} onChange={e => setLandFormValues(prev => ({ ...prev, [field.name]: e.target.value }))} placeholder={field.placeholder || ''} className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold" />
                      )}
                    </div>
                  ))}
                </div>
              ) : isNewBirthService ? (
                <div className="space-y-3">
                  <input type="text" placeholder="বাচ্চার নাম (বাংলা ও ইংরেজি) *" value={birthForm.childName} onChange={e => setBirthForm({ ...birthForm, childName: e.target.value })} className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold" />
                  <input type="text" placeholder="মাতার NID / জন্মনিবন্ধন নম্বর *" value={birthForm.motherNidOrBirth} onChange={e => setBirthForm({ ...birthForm, motherNidOrBirth: e.target.value })} className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold" />
                  <input type="text" placeholder="পিতার NID / জন্মনিবন্ধন নম্বর *" value={birthForm.fatherNidOrBirth} onChange={e => setBirthForm({ ...birthForm, fatherNidOrBirth: e.target.value })} className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold" />
                  <input type="text" placeholder="জন্মতারিখ, সময় ও স্থান" value={birthForm.birthDateTimePlace} onChange={e => setBirthForm({ ...birthForm, birthDateTimePlace: e.target.value })} className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold" />
                  <input type="text" placeholder="স্থায়ী ঠিকানা" value={birthForm.permanentAddress} onChange={e => setBirthForm({ ...birthForm, permanentAddress: e.target.value })} className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold" />
                  <input type="tel" placeholder="অভিভাবকের ফোন নম্বর" value={birthForm.guardianPhone} onChange={e => setBirthForm({ ...birthForm, guardianPhone: e.target.value })} className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold" />
                </div>
              ) : isCorrectionService ? (
                <div className="space-y-3">
                  <input type="text" placeholder="বর্তমান NID নম্বর / মোবাইল নম্বর *" value={orderInput} onChange={e => setOrderInput(e.target.value)} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-semibold" autoFocus />
                  <textarea rows={3} placeholder="সংশোধিত তথ্যের চাহিদা (কী পরিবর্তন হবে) *" value={correctionDetails} onChange={e => setCorrectionDetails(e.target.value)} className="w-full px-4 py-3 bg-purple-50/40 border border-purple-100 rounded-2xl text-xs font-semibold resize-none" />
                  <div className="grid grid-cols-2 gap-2">
                    <label className="p-3 border-2 border-dashed border-amber-300 rounded-xl bg-amber-50/40 text-center cursor-pointer text-[11px] font-bold">
                      {uploadedFiles.nidImage ? `✅ ${uploadedFiles.nidImage}` : 'আইডি কার্ডের ছবি'}
                      <input type="file" accept="image/*,.pdf" className="hidden" onChange={e => handleFileUpload('nidImage', e)} />
                    </label>
                    <label className="p-3 border-2 border-dashed border-amber-300 rounded-xl bg-amber-50/40 text-center cursor-pointer text-[11px] font-bold">
                      {uploadedFiles.birthImage ? `✅ ${uploadedFiles.birthImage}` : 'জন্ম নিবন্ধনের ছবি'}
                      <input type="file" accept="image/*,.pdf" className="hidden" onChange={e => handleFileUpload('birthImage', e)} />
                    </label>
                  </div>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">{activeService.inputLabel || 'প্রয়োজনীয় তথ্য (NID / ফরম নম্বর)'}</label>
                  <input type="text" value={orderInput} onChange={e => setOrderInput(e.target.value)} placeholder={activeService.inputPlaceholder || 'এখানে লিখুন...'} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm font-semibold" autoFocus />
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-slate-100 flex gap-3 shrink-0">
              <button type="button" onClick={() => setActiveService(null)} className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 rounded-2xl font-bold text-slate-600 text-xs sm:text-sm cursor-pointer">বাতিল</button>
              <button type="button" onClick={() => handlePlaceOrder(activeService)} disabled={submitting} className="flex-1 py-3 bg-[#7c3aed] hover:bg-purple-700 text-white rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg text-xs sm:text-sm cursor-pointer disabled:opacity-50">
                <Send size={15} />
                <span>{submitting ? 'লোড হচ্ছে...' : 'অর্ডার কনফার্ম করুন'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f3f0ff] flex items-center justify-center"><div className="w-12 h-12 border-4 border-[#7c3aed] border-t-transparent rounded-full animate-spin" /></div>}>
      <DashboardContent />
    </Suspense>
  )
}
