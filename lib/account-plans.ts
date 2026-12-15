import { services as allServices, type Service } from './services'

export type AccountPlanId = 'personal' | 'business' | 'subadmin'

export interface AccountPlan {
  id: AccountPlanId
  dbAccountType: 'Personal' | 'Business' | 'Sub Admin'
  name: string
  bnTitle: string
  price: number
  priceBn: string
  badge?: string
  badgeColor?: string
  lanternTheme: 'blue' | 'emerald' | 'purple'
  walletSubmitLabel: string
  walletTheme: {
    cardBg: string
    border: string
    accentText: string
    buttonBg: string
    glow: string
  }
  serviceCategories: string[]
}

export const ACCOUNT_PLANS: AccountPlan[] = [
  {
    id: 'personal',
    dbAccountType: 'Personal',
    name: 'Personal Account',
    bnTitle: 'পার্সোনাল অ্যাকাউন্ট',
    price: 500,
    priceBn: '৫০০',
    lanternTheme: 'blue',
    walletSubmitLabel: 'পার্সোনাল ওয়ালেটে জমা দিন',
    walletTheme: {
      cardBg: 'from-[#062925] via-[#041f1e] to-[#04161a]',
      border: 'border-emerald-500/35',
      accentText: 'text-emerald-300',
      buttonBg: 'from-emerald-500 via-teal-500 to-emerald-600 hover:from-emerald-400 hover:to-teal-500 shadow-emerald-900/50',
      glow: 'shadow-[0_0_40px_rgba(16,185,129,0.22)]',
    },
    serviceCategories: ['nid', 'birth', 'tax', 'education', 'other'],
  },
  {
    id: 'business',
    dbAccountType: 'Business',
    name: 'Business Account',
    bnTitle: 'বিজনেস অ্যাকাউন্ট',
    price: 1450,
    priceBn: '১,৪৫০',
    badge: 'সবচেয়ে জনপ্রিয়',
    badgeColor: 'from-orange-500 to-amber-500',
    lanternTheme: 'emerald',
    walletSubmitLabel: 'বিজনেস ওয়ালেটে জমা দিন',
    walletTheme: {
      cardBg: 'from-[#281e06] via-[#1b1505] to-[#120e04]',
      border: 'border-amber-500/35',
      accentText: 'text-amber-300',
      buttonBg: 'from-emerald-600 via-green-500 to-amber-500 hover:from-emerald-500 hover:to-amber-400 shadow-amber-900/50',
      glow: 'shadow-[0_0_40px_rgba(245,158,11,0.22)]',
    },
    serviceCategories: ['nid', 'birth', 'tax', 'suborno', 'mobile', 'location', 'cert', 'land', 'education', 'trade', 'other'],
  },
  {
    id: 'subadmin',
    dbAccountType: 'Sub Admin',
    name: 'Sub Admin Panel',
    bnTitle: 'সাব এডমিন প্যানেল',
    price: 2950,
    priceBn: '২,৯৫০',
    badge: 'Recommended',
    badgeColor: 'from-violet-600 to-fuchsia-600',
    lanternTheme: 'purple',
    walletSubmitLabel: 'সাব এডমিন ওয়ালেটে জমা দিন',
    walletTheme: {
      cardBg: 'from-[#210b3b] via-[#160728] to-[#0f051d]',
      border: 'border-purple-400/40',
      accentText: 'text-purple-300',
      buttonBg: 'from-purple-600 via-fuchsia-500 to-amber-500 hover:from-purple-500 hover:to-amber-400 shadow-purple-900/50',
      glow: 'shadow-[0_0_40px_rgba(168,85,247,0.28)]',
    },
    serviceCategories: ['nid', 'birth', 'suborno', 'tax', 'mobile', 'location', 'cert', 'land', 'education', 'trade', 'ylock', 'other'],
  },
]

export function getServicesForPlan(plan: AccountPlan): Service[] {
  return allServices.filter((s) => plan.serviceCategories.includes(s.category))
}

export function getPlanById(id?: string | null): AccountPlan {
  return ACCOUNT_PLANS.find((p) => p.id === id) || ACCOUNT_PLANS[0]
}
