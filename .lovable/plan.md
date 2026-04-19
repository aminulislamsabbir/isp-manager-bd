

## Super Admin Panel Plan

A new gated `/superadmin` route only accessible to `ai.sabbir.dev@gmail.com`, plus a subtle entry link from the main dashboard navbar for that same user.

### Access control
- Client-side gate inside the page: on mount, check `useAuth().user?.email`. If not `ai.sabbir.dev@gmail.com` → `navigate("/dashboard", { replace: true })`. While loading → show "লোড হচ্ছে...".
- Note: this is UI gating only. Real data protection still comes from Supabase RLS — the existing policies already restrict each ISP owner to their own complaints/profiles. So a non-admin who manually visits `/superadmin` won't actually see other ISPs' data even before the redirect fires.
- **Caveat the user should know**: current RLS lets each user read only their own `profiles` row and their own `complaints`. The Super Admin needs to read **all** rows. Without a backend change, the admin's queries will return only their own row too. To make this work properly we'll add a tiny backend piece (see "Backend" below).

### Files to create

1. `src/pages/SuperAdmin.tsx` — the new page.
2. `src/components/superadmin/StatsCards.tsx` — 4 stat cards (মোট ISP / মোট অভিযোগ / আজকের নতুন / MRR "শীঘ্রই").
3. `src/components/superadmin/IspClientList.tsx` — table of all ISPs (business_name, slug, email, joined date, complaint count, "Free MVP" badge). Empty state: 📭 "এখনো কোনো ISP যোগ দেয়নি".
4. `src/components/superadmin/AllComplaintsTable.tsx` — last 20 complaints across all ISPs, newest first, with colored category + status badges.
5. `src/components/superadmin/SuperAdminComingSoon.tsx` — 3 dashed cards (Subscription Management, Revenue Analytics, Announcements — all "Phase 4"), reusing the same visual pattern as `ComingSoonCards.tsx`.

### Files to edit

- `src/App.tsx` — add `<Route path="/superadmin" element={<SuperAdmin />} />` above the catch-all.
- `src/pages/Dashboard.tsx` — in the top navbar, conditionally show a subtle "⚙ Super Admin" link → `/superadmin` only when `user.email === "ai.sabbir.dev@gmail.com"`.

### Backend (required for the page to actually show cross-ISP data)

Current RLS blocks the admin from seeing other users' rows. We'll add **two SECURITY DEFINER RPCs** + a **role check** that only return data when the caller is the platform admin:

1. New enum + table:
   - `create type app_role as enum ('admin', 'user');`
   - `public.user_roles (id, user_id, role)` with RLS enabled.
2. `public.has_role(_user_id uuid, _role app_role) returns boolean` (SECURITY DEFINER, stable).
3. Seed: insert one row giving the `admin` role to the user whose email is `ai.sabbir.dev@gmail.com` (looked up from `auth.users` in the migration).
4. Three SECURITY DEFINER functions, each guarded by `if not has_role(auth.uid(), 'admin') then raise exception 'forbidden'; end if;`:
   - `admin_list_isps()` → returns `business_name, slug, email, created_at, complaint_count` (joins `profiles` + `isp_settings` + `auth.users.email` + count from `complaints`).
   - `admin_list_complaints(_limit int)` → returns last N complaints joined with their ISP slug.
   - `admin_platform_stats()` → returns `total_isps, total_complaints, today_complaints`.

The frontend will call these with `supabase.rpc('admin_list_isps')` etc. This keeps RLS strict everywhere else and only opens cross-tenant access through audited admin RPCs.

### UI / styling notes

- Reuse existing tokens: `bg-navy`, `text-gold`, `bg-secondary/40` page bg (matches dashboard).
- Tables: white card, `rounded-[14px]`, navy header row with white text, alternating `bg-white` / `bg-[#F8FAFC]`, hover `bg-blue-50`, row height ~52px.
- Stats cards: navy / brandblue / gold / muted-gray for MRR (faded). Use existing `Card` primitive.
- Bangla date formatting: reuse `banglaDate()` from `src/lib/bangla.ts`.
- Status badge colors: `new` → blue, `in_progress` → gold, `resolved` → success green.
- Coming-soon cards: copy structure from `src/components/dashboard/ComingSoonCards.tsx`, swap content + use "Phase 4" badge.

### Out of scope (explicitly untouched)

- `/dashboard`, `/dashboard/complaints`, `/c/{slug}` pages
- Auth flow (`useAuth`, Login, Signup)
- Supabase client config
- Existing RLS on `profiles`, `complaints`, `isp_settings` — only **adds** new tables/functions, never modifies existing policies

### Verification after build

- Log in as `ai.sabbir.dev@gmail.com` → "⚙ Super Admin" link appears in dashboard navbar → `/superadmin` loads with real numbers.
- Log in as any other user → `/superadmin` redirects to `/dashboard`, no admin link visible.
- Tables show all ISPs and last 20 complaints across the platform.

