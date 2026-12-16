import { services as allServices, type Service } from './services'

export type AccountPlanId = 'personal' | 'business' | 'subadmin'

export type DiscountedService = Service & {
  originalPrice?: number
}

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
  includedServiceIds?: string[]
  excludedServiceIds?: string[]
  discountPercent?: number
}

export const BUSINESS_EXCLUDED_SERVICE_IDS = [
  'nid-full-name-correction',
  'nid-partial-name-correction',
  'nid-age-correction-per-year',
  'nid-address-transfer',
  'birth-correction',
  'police-clearance',
]

export const BUSINESS_EXCLUDED_CATEGORIES = ['land', 'ylock', 'suborno']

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
    includedServiceIds: ['passport-apply'],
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
    serviceCategories: ['nid', 'birth', 'tax', 'mobile', 'location', 'cert', 'education', 'trade', 'other'],
    excludedServiceIds: BUSINESS_EXCLUDED_SERVICE_IDS,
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
    discountPercent: 3,
  },
]

export function getDiscountedPrice(basePrice: number, accountType?: string | null): number {
  if (accountType === 'Sub Admin') {
    return Math.round(basePrice * 0.97)
  }
  return basePrice
}

export function isServiceExcludedForBusiness(service: Pick<Service, 'id' | 'category'>): boolean {
  return (
    BUSINESS_EXCLUDED_CATEGORIES.includes(service.category) ||
    BUSINESS_EXCLUDED_SERVICE_IDS.includes(service.id)
  )
}

export function getServicesForPlan(plan: AccountPlan): DiscountedService[] {
  const filtered = allServices.filter((s) => {
    const inCategory = plan.serviceCategories.includes(s.category)
    const explicitlyIncluded = plan.includedServiceIds?.includes(s.id) ?? false
    const explicitlyExcluded = plan.excludedServiceIds?.includes(s.id) ?? false
    return (inCategory || explicitlyIncluded) && !explicitlyExcluded
  })

  if (plan.discountPercent && plan.discountPercent > 0) {
    const factor = 1 - plan.discountPercent / 100
    return filtered.map((s) => ({
      ...s,
      originalPrice: s.price,
      price: Math.round(s.price * factor),
    }))
  }

  return filtered
}

export function getPlanById(id?: string | null): AccountPlan {
  return ACCOUNT_PLANS.find((p) => p.id === id) || ACCOUNT_PLANS[0]
}
