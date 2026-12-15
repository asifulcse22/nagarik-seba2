-- ══════════════════════════════════════════════════
-- নাগরিক সেবা - Neon PostgreSQL Database Setup
-- Neon SQL Editor এ এই SQL টা Run করতে পারেন (অথবা অ্যাপ প্রথমবার চললেই auto-create হবে)
-- ══════════════════════════════════════════════════

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ১. Profiles table
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  full_name TEXT NOT NULL,
  phone TEXT UNIQUE NOT NULL,
  email TEXT UNIQUE,
  nid TEXT,
  password_hash TEXT NOT NULL,
  balance DECIMAL(10,2) DEFAULT 0,
  account_type TEXT DEFAULT 'Free',
  role TEXT DEFAULT 'client',
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ২. Orders table
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  service_id TEXT NOT NULL,
  service_name TEXT NOT NULL,
  order_number TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'cancelled')),
  amount DECIMAL(10,2) DEFAULT 0,
  price DECIMAL(10,2) DEFAULT 0,
  notes TEXT,
  input_data JSONB,
  result_data JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ৩. Transactions table
CREATE TABLE IF NOT EXISTS public.transactions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  type TEXT CHECK (type IN ('recharge', 'deduct', 'refund')),
  amount DECIMAL(10,2) NOT NULL,
  trx_id TEXT UNIQUE,
  method TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'deduct', 'refund')),
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ৪. Withdraw requests table
CREATE TABLE IF NOT EXISTS public.withdraw_requests (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  amount DECIMAL(10,2) NOT NULL CHECK (amount >= 500),
  method TEXT NOT NULL CHECK (method IN ('bKash', 'Nagad')),
  account_number TEXT NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  admin_note TEXT,
  processed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ৫. Optional custom services table
CREATE TABLE IF NOT EXISTS public.services (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  title_en TEXT,
  description TEXT,
  icon TEXT,
  color TEXT,
  category TEXT,
  price DECIMAL(10,2) DEFAULT 0,
  popular BOOLEAN DEFAULT FALSE,
  delivery_time TEXT,
  input_label TEXT,
  input_placeholder TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- কোনো ইউজারকে Admin করতে:
-- UPDATE public.profiles SET role = 'admin' WHERE phone = '017XXXXXXXX';
