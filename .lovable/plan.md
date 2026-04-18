

User wants signup + login pages. Need to clarify profile data need before finalizing, but per landing page context (ISP owners signing up for trial), basic profile (name, ISP name) makes sense. I'll present a concrete plan with Lovable Cloud auth.

## Signup + Login pages — Plan

বাংলা/English mixed, landing page এর navy + gold theme এর সাথে match করে।

### Backend (Lovable Cloud)
- Lovable Cloud enable করে Supabase auth ব্যবহার করব (Email + Password)
- `profiles` table তৈরি করব auth.users এর সাথে FK দিয়ে:
  - `id` (uuid, FK → auth.users), `full_name`, `isp_name`, `phone`, `created_at`
- RLS policies: user নিজের profile read/update করতে পারবে
- Trigger: signup এর সময় auto profile create হবে (raw_user_meta_data থেকে)
- Email confirmation **off** রাখব testing সহজ করতে (user চাইলে পরে on করা যাবে)

### Pages & Routes
1. **`/signup`** — `src/pages/Signup.tsx`
   - Card layout, navy background, gold accents
   - Fields: পূর্ণ নাম, ISP/কোম্পানির নাম, ইমেইল, মোবাইল, পাসওয়ার্ড
   - Zod validation (length limits, email format, password ≥ 6)
   - Submit → `supabase.auth.signUp()` with `emailRedirectTo: window.location.origin`, metadata pass
   - Success → redirect to `/dashboard`
   - Bottom link: "অ্যাকাউন্ট আছে? লগইন করুন"

2. **`/login`** — `src/pages/Login.tsx`
   - Card layout, same theme
   - Fields: ইমেইল, পাসওয়ার্ড
   - Submit → `supabase.auth.signInWithPassword()`
   - Success → `/dashboard`
   - Link: "নতুন? Free Trial শুরু করুন" → `/signup`

3. **`/dashboard`** — `src/pages/Dashboard.tsx` (simple placeholder)
   - Protected route — auth check, redirect to `/login` if not signed in
   - Welcome message + Logout button
   - Just a stub so signup/login flow এর end থাকে

### Auth state management
- `src/hooks/useAuth.ts` — `onAuthStateChange` listener (set up BEFORE `getSession()`), expose `user`, `session`, `loading`, `signOut`
- Pattern: synchronous state setter inside listener, defer any Supabase calls with `setTimeout(..., 0)`

### Navbar updates
- `Free Trial` button → link to `/signup`
- Add "লগইন" text link beside it (desktop + mobile sheet)

### Routing
- Update `src/App.tsx`: add `/signup`, `/login`, `/dashboard` routes above catch-all

### Files
- New: `src/pages/Signup.tsx`, `src/pages/Login.tsx`, `src/pages/Dashboard.tsx`, `src/hooks/useAuth.ts`
- Updated: `src/App.tsx`, `src/components/landing/Navbar.tsx`
- Auto-generated: `src/integrations/supabase/client.ts`, migration for profiles table + trigger + RLS

