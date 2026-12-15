export type Profile = {
  id: string
  full_name: string
  phone: string
  email: string
  nid?: string | null
  balance: number
  account_type?: string
  role?: string
  is_active: boolean
  created_at: string
}
