# সহজ ডিজিটাল সেবা - Supabase + Vercel Version

## Cloudflare Workers এ Deploy

এই প্রজেক্টে Next.js frontend এবং API routes OpenNext দিয়ে Cloudflare Worker-এ চলে।

1. Cloudflare Workers Builds-এ build command `npx opennextjs-cloudflare build` রাখুন এবং deploy command `npx wrangler deploy --keep-vars` রাখুন। CLI-কে সরাসরি চালালে ভুল/পুরোনো package script lookup-এর কারণে build আটকে যাওয়ার ঝুঁকি থাকে না। শুধু `npm run build` দিলে Next.js build হবে, Cloudflare Worker output তৈরি হবে না।
2. Worker-এর **Settings → Variables and Secrets → Production**-এ runtime secret হিসেবে `DATABASE_URL` (Neon connection string) এবং `AUTH_SECRET` (দীর্ঘ, random secret) যোগ করুন। শুধু `.env.local` বা Workers Builds-এর build variables-এ রাখলে deployed Worker runtime-এ পাবে না। `--keep-vars` deploy-এ dashboard secrets মুছে যাওয়া ঠেকায়। এগুলো repository-তে বা `wrangler.jsonc`-এ রাখবেন না।
3. একই Worker-এ deployment করলে frontend ও `/api/*` backend route এক origin-এ serve হবে।

লোকাল Worker preview: `npm run preview`। CLI থেকে deploy: `npm run deploy`। `npm run build` সাধারণ Next.js build-এর জন্য।

## ✅ এই version এ যা আছে
- Real Supabase Authentication (ইমেইল + পাসওয়ার্ড)
- Secure database (Row Level Security)
- User profile table
- Production-ready code

---

## ধাপ ১: Supabase Database Setup

1. Supabase dashboard → **SQL Editor** যান
2. `supabase-setup.sql` ফাইলের সম্পূর্ণ SQL copy করুন
3. SQL Editor এ paste করে **Run** বাটন চাপুন
4. "Success" দেখলে সম্পন্ন

---

## ধাপ ২: Local এ Test করুন

```bash
npm install
npm run dev
```
→ http://localhost:3000

---

## ধাপ ৩: Vercel এ Deploy করুন

### Option A - GitHub দিয়ে (সবচেয়ে সহজ)

1. GitHub এ repo তৈরি করুন
2. এই ফোল্ডারের সব ফাইল push করুন
3. [vercel.com](https://vercel.com) → "New Project" → GitHub repo select করুন
4. **Environment Variables** যোগ করুন:
   - `NEXT_PUBLIC_SUPABASE_URL` = `https://rngsftxfbpazehhylyzr.supabase.co`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = আপনার anon key
5. Deploy বাটন চাপুন → ৩ মিনিটে site live!

### Option B - Vercel CLI দিয়ে

```bash
npm install -g vercel
vercel
# প্রশ্নগুলোর উত্তর দিন
```

---

## ⚠️ গুরুত্বপূর্ণ - Email Confirmation বন্ধ করুন

Supabase default এ email confirmation চালু থাকে।
ব্যবহারকারী যেন সাথে সাথে লগইন করতে পারে তার জন্য:

1. Supabase Dashboard → **Authentication** → **Providers**
2. **Email** সেকশনে যান
3. **"Confirm email"** toggle OFF করুন
4. Save করুন

---

## ফাইল স্ট্রাকচার

```
digital-sheba-v2/
├── app/
│   ├── page.tsx              ← হোমপেজ
│   ├── layout.tsx
│   ├── globals.css
│   ├── auth/
│   │   ├── login/page.tsx    ← Supabase login
│   │   └── register/page.tsx ← Supabase register
│   ├── dashboard/page.tsx    ← Protected dashboard
│   ├── services/page.tsx
│   ├── about/page.tsx
│   └── contact/page.tsx
├── components/layout/
│   ├── Navbar.tsx
│   └── Footer.tsx
├── lib/
│   ├── supabase.ts           ← Supabase client
│   └── services.ts           ← Services data
├── supabase-setup.sql        ← Database tables
├── .env.local                ← API keys (local only)
└── package.json
```
