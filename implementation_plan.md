# ISP Manager BD — Full Stack Migration Plan

Replace Supabase (Auth + DB + Realtime) with **Firebase Phone OTP** + **PostgreSQL/Prisma** + **Node.js Express** backend.

---

## Hotfix Plan - Redirect Authenticated Users to Dashboard

### Problem Statement

- Current behavior: after login, if a user enters the site via `/`, the app shows the public home page.
- Expected behavior: authenticated users should not stay on the landing page.
- Desired redirect rules:
  - Authenticated user with profile -> `/dashboard`
  - Authenticated user without profile -> `/signup`
  - Unauthenticated user -> `/`

### Root Cause

- [src/App.tsx](file:///c:/Users/aminu/Desktop/isp-manager-bd/src/App.tsx) routes `/` directly to [src/pages/Index.tsx](file:///c:/Users/aminu/Desktop/isp-manager-bd/src/pages/Index.tsx).
- [src/pages/Index.tsx](file:///c:/Users/aminu/Desktop/isp-manager-bd/src/pages/Index.tsx) is currently a fully public landing page and does not check auth state.
- [src/pages/Login.tsx](file:///c:/Users/aminu/Desktop/isp-manager-bd/src/pages/Login.tsx) and [src/pages/Signup.tsx](file:///c:/Users/aminu/Desktop/isp-manager-bd/src/pages/Signup.tsx) already contain redirect logic, so the missing behavior is isolated to the root page flow.

### Implementation Steps

1. Update [src/pages/Index.tsx](file:///c:/Users/aminu/Desktop/isp-manager-bd/src/pages/Index.tsx)
   - Import `useAuth` and `useNavigate`.
   - Wait until auth loading finishes.
   - Redirect authenticated users with profile to `/dashboard`.
   - Redirect authenticated users without profile to `/signup`.
2. Prevent landing-page flash during auth bootstrap
   - Return `null` or show a lightweight loading state while auth status is resolving.
   - Only render the marketing home page for unauthenticated users.
3. Sanity-check related auth pages
   - Confirm [src/pages/Login.tsx](file:///c:/Users/aminu/Desktop/isp-manager-bd/src/pages/Login.tsx) still redirects authenticated users correctly.
   - Confirm [src/pages/Signup.tsx](file:///c:/Users/aminu/Desktop/isp-manager-bd/src/pages/Signup.tsx) still sends users with profiles to `/dashboard`.
   - Confirm [src/pages/Dashboard.tsx](file:///c:/Users/aminu/Desktop/isp-manager-bd/src/pages/Dashboard.tsx) still redirects unauthenticated users to `/login`.

### Files Involved

- [src/pages/Index.tsx](file:///c:/Users/aminu/Desktop/isp-manager-bd/src/pages/Index.tsx) - main hotfix
- [src/hooks/useAuth.ts](file:///c:/Users/aminu/Desktop/isp-manager-bd/src/hooks/useAuth.ts) - existing loading/profile signals used by the fix
- [src/pages/Login.tsx](file:///c:/Users/aminu/Desktop/isp-manager-bd/src/pages/Login.tsx) - regression check
- [src/pages/Signup.tsx](file:///c:/Users/aminu/Desktop/isp-manager-bd/src/pages/Signup.tsx) - regression check

### Verification Checklist

1. Logged-out visitor opens `/` -> landing page stays visible.
2. Logged-in user with profile opens `/` -> redirected to `/dashboard`.
3. Logged-in user without profile opens `/` -> redirected to `/signup`.
4. Logged-in user opens `/login` -> redirected away from login page.
5. Refresh on `/dashboard` -> user remains on dashboard if session is valid.

### Risk Notes

- Avoid redirecting before `useAuth()` finishes loading, otherwise users may briefly see the wrong page.
- Avoid redirect loops between `/`, `/login`, `/signup`, and `/dashboard` by keeping each page's auth rule consistent.

## Current Architecture (Before)

```mermaid
graph LR
  A["React SPA (Vite)"] --> B["Supabase Client SDK"]
  B --> C["Supabase Auth (Email/Password)"]
  B --> D["Supabase PostgreSQL (RLS)"]
  B --> E["Supabase Storage (Images)"]
  B --> F["Supabase Realtime"]
```

## Target Architecture (After)

```mermaid
graph LR
  A["React SPA (Vite)"] --> B["Firebase SDK (Auth only)"]
  A --> C["Express REST API"]
  B --> D["Firebase Auth (Phone OTP)"]
  C --> E["PostgreSQL (Prisma ORM)"]
  C --> F["Firebase Admin SDK (verify tokens)"]
  C --> G["Local File Storage / Cloudinary"]
```

---

## User Review Required

> [!IMPORTANT]
> **Auth model change**: Currently uses **email + password**. Migrating to **phone OTP only** means:
>
> - No more email-based login/signup
> - Users identified by phone number, not email
> - Super admin identified by phone number instead of email
> - The `/signup` page flow changes to: enter phone → verify OTP → enter profile details

> [!IMPORTANT]
> **Image Upload Strategy**: Supabase Storage is being removed. We need a replacement:
>
> - **Option A**: Store images locally on the Express server (simple, free for small scale)
> - **Option B**: Use Cloudinary free tier (better for production)
> - **Recommendation**: Option A for MVP, easy to swap to Cloudinary later

> [!WARNING]
> **Realtime removal**: Supabase Realtime (live complaint notifications) will be removed initially. Can be added later via WebSocket/Socket.io on the Express server. For now, the dashboard will use polling or manual refresh.

> [!CAUTION]
> **Data migration**: Existing Supabase data (users, profiles, complaints) will need to be manually exported and imported to the new PostgreSQL database. This is a one-time operation that should be planned separately.

---

## Proposed Changes

### 1. Backend — New `server/` Directory

Create a new `server/` directory at the project root with the Express API.

#### [NEW] [server/package.json](file:///c:/Users/aminu/Desktop/isp-manager-bd/server/package.json)

- Express, Prisma, Firebase Admin SDK, cors, helmet, multer, dotenv, zod

#### [NEW] [server/tsconfig.json](file:///c:/Users/aminu/Desktop/isp-manager-bd/server/tsconfig.json)

- TypeScript config for Node.js backend

#### [NEW] [server/.env](file:///c:/Users/aminu/Desktop/isp-manager-bd/server/.env)

```env
DATABASE_URL="postgresql://user:password@localhost:5432/isp_manager"
FIREBASE_SERVICE_ACCOUNT_PATH="./firebase-service-account.json"
PORT=4000
SUPER_ADMIN_PHONE="+8801XXXXXXXXX"  # Your admin phone number
```

#### [NEW] [server/src/index.ts](file:///c:/Users/aminu/Desktop/isp-manager-bd/server/src/index.ts)

- Express app setup with CORS, helmet, JSON parsing
- Firebase Admin SDK initialization
- Route mounting
- Error handling middleware

#### [NEW] [server/src/middleware/auth.ts](file:///c:/Users/aminu/Desktop/isp-manager-bd/server/src/middleware/auth.ts)

- `requireAuth` middleware: verifies Firebase ID token from `Authorization: Bearer <token>` header
- Attaches `req.user = { uid, phone }` to request
- `requireAdmin` middleware: checks if user phone matches `SUPER_ADMIN_PHONE` env var
- `optionalAuth` middleware: for public endpoints that may or may not have a user

#### [NEW] [server/src/routes/auth.routes.ts](file:///c:/Users/aminu/Desktop/isp-manager-bd/server/src/routes/auth.routes.ts)

- `POST /api/auth/register` — After Firebase phone auth, creates profile in DB
  - Body: `{ full_name, isp_name, phone }`
  - Creates `User` + `Profile` record
- `GET /api/auth/me` — Returns current user profile
- `PUT /api/auth/profile` — Updates profile

#### [NEW] [server/src/routes/isp.routes.ts](file:///c:/Users/aminu/Desktop/isp-manager-bd/server/src/routes/isp.routes.ts)

- `GET /api/isp/settings` — Get ISP settings for current user (auth required)
- `PUT /api/isp/settings` — Upsert ISP settings (slug, business_name)
- `GET /api/isp/by-slug/:slug` — Public: Get ISP info by slug (no auth)

#### [NEW] [server/src/routes/complaint.routes.ts](file:///c:/Users/aminu/Desktop/isp-manager-bd/server/src/routes/complaint.routes.ts)

- `POST /api/complaints` — Public: Submit a complaint (no auth, with optional image upload via multer)
  - Generates ticket number using same prefix logic
- `GET /api/complaints` — Auth: List complaints for current ISP owner
  - Query params: `?status=new|in_progress|resolved&page=1&limit=20`
- `GET /api/complaints/stats` — Auth: Get stats (total, today, open)
- `GET /api/complaints/recent` — Auth: Get last 5 complaints
- `PATCH /api/complaints/:id/status` — Auth: Update complaint status

#### [NEW] [server/src/routes/admin.routes.ts](file:///c:/Users/aminu/Desktop/isp-manager-bd/server/src/routes/admin.routes.ts)

- `GET /api/admin/stats` — Platform-wide stats (admin only)
- `GET /api/admin/isps` — List all ISPs with complaint counts (admin only)
- `GET /api/admin/complaints` — List all complaints across ISPs (admin only)

#### [NEW] [server/src/routes/upload.routes.ts](file:///c:/Users/aminu/Desktop/isp-manager-bd/server/src/routes/upload.routes.ts)

- `POST /api/upload/complaint-image` — Upload complaint image (multer, stored in `server/uploads/`)
- Returns public URL

---

### 2. Database — Prisma Schema

#### [NEW] [server/prisma/schema.prisma](file:///c:/Users/aminu/Desktop/isp-manager-bd/server/prisma/schema.prisma)

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum AppRole {
  admin
  user
}

model User {
  id          String       @id @default(uuid())
  firebaseUid String       @unique @map("firebase_uid")
  phone       String       @unique
  fullName    String?      @map("full_name")
  ispName     String?      @map("isp_name")
  role        AppRole      @default(user)
  createdAt   DateTime     @default(now()) @map("created_at")
  updatedAt   DateTime     @updatedAt @map("updated_at")

  ispSettings IspSettings?
  complaints  Complaint[]

  @@map("users")
}

model IspSettings {
  id           String   @id @default(uuid())
  userId       String   @unique @map("user_id")
  slug         String   @unique
  businessName String   @map("business_name")
  createdAt    DateTime @default(now()) @map("created_at")
  updatedAt    DateTime @updatedAt @map("updated_at")

  user       User        @relation(fields: [userId], references: [id], onDelete: Cascade)
  complaints Complaint[]

  @@map("isp_settings")
}

model Complaint {
  id           String   @id @default(uuid())
  ispOwnerId   String   @map("isp_owner_id")
  ticketNumber String   @unique @map("ticket_number")
  customerName String   @map("customer_name")
  phone        String
  areaName     String?  @map("area_name")
  buildingName String?  @map("building_name")
  category     String
  description  String
  imageUrl     String?  @map("image_url")
  status       String   @default("new")
  createdAt    DateTime @default(now()) @map("created_at")
  updatedAt    DateTime @updatedAt @map("updated_at")

  owner      User        @relation(fields: [ispOwnerId], references: [id], onDelete: Cascade)

  @@index([ispOwnerId, createdAt(sort: Desc)])
  @@index([ticketNumber])
  @@map("complaints")
}
```

Key decisions:

- `User.firebaseUid` stores the Firebase UID for token verification
- `User.phone` is the primary identifier (unique)
- Ticket number generation moves to Express service layer (same prefix logic)
- No RLS needed — access control via Express middleware

---

### 3. Frontend — Firebase Auth Integration

#### [NEW] [src/lib/firebase.ts](file:///c:/Users/aminu/Desktop/isp-manager-bd/src/lib/firebase.ts)

- Initialize Firebase app with config from env vars
- Export `auth` instance
- Export helper functions: `sendOtp(phone)`, `verifyOtp(code)`

#### [NEW] [src/lib/api.ts](file:///c:/Users/aminu/Desktop/isp-manager-bd/src/lib/api.ts)

- Axios/fetch wrapper with base URL from env
- Auto-attaches Firebase ID token to `Authorization` header
- Typed API functions:
  - `api.auth.register(data)` / `api.auth.me()` / `api.auth.updateProfile(data)`
  - `api.isp.getSettings()` / `api.isp.upsertSettings(data)` / `api.isp.getBySlug(slug)`
  - `api.complaints.list(params)` / `api.complaints.stats()` / `api.complaints.recent()`
  - `api.complaints.submit(data)` / `api.complaints.updateStatus(id, status)`
  - `api.admin.stats()` / `api.admin.isps()` / `api.admin.complaints()`
  - `api.upload.complaintImage(file)`

---

### 4. Frontend — Rewrite Auth Pages

#### [MODIFY] [Login.tsx](file:///c:/Users/aminu/Desktop/isp-manager-bd/src/pages/Login.tsx)

Complete rewrite: Email/password login → Phone OTP login

- Step 1: Enter phone number → Send OTP via Firebase
- Step 2: Enter 6-digit OTP → Verify
- On success: check if profile exists via `api.auth.me()`, if not redirect to onboarding
- If profile exists: redirect to `/dashboard`
- Uses `RecaptchaVerifier` for SMS verification
- Remove email/password fields, add phone input with BD country code (+88)

#### [MODIFY] [Signup.tsx](file:///c:/Users/aminu/Desktop/isp-manager-bd/src/pages/Signup.tsx)

Rewrite to profile completion page (after OTP verification):

- Already authenticated via Firebase at this point
- Fields: full_name, isp_name (no email, no password)
- Calls `api.auth.register({ full_name, isp_name, phone })` to create DB profile
- Redirects to `/dashboard`

#### [MODIFY] [useAuth.ts](file:///c:/Users/aminu/Desktop/isp-manager-bd/src/hooks/useAuth.ts)

Complete rewrite:

- Uses `onAuthStateChanged` from Firebase instead of Supabase
- Returns `{ user, loading, signOut, getToken }` where `getToken()` returns Firebase ID token
- `user` will have `{ uid, phone, displayName }` shape

---

### 5. Frontend — Rewire All Supabase Calls

#### [MODIFY] [Dashboard.tsx](file:///c:/Users/aminu/Desktop/isp-manager-bd/src/pages/Dashboard.tsx)

- Replace `supabase.from("profiles")` → `api.auth.me()`
- Replace `supabase.from("complaints")` queries → `api.complaints.stats()` + `api.complaints.recent()`
- Remove Supabase realtime subscription
- Admin check: `user.phone === ADMIN_PHONE` instead of `user.email === ADMIN_EMAIL`
- Load data via useEffect + API calls

#### [MODIFY] [Complaints.tsx](file:///c:/Users/aminu/Desktop/isp-manager-bd/src/pages/Complaints.tsx)

- Replace `supabase.from("complaints").select("*")` → `api.complaints.list({ status: filter })`
- Replace `supabase.from("complaints").update(...)` → `api.complaints.updateStatus(id, status)`
- Remove Supabase realtime subscription (add polling with setInterval as temporary replacement)

#### [MODIFY] [ComplaintForm.tsx](file:///c:/Users/aminu/Desktop/isp-manager-bd/src/pages/ComplaintForm.tsx)

- Replace `supabase.from("isp_settings").select(...)` → `api.isp.getBySlug(slug)`
- Replace `supabase.storage.from("complaint-images").upload(...)` → `api.upload.complaintImage(file)`
- Replace `supabase.rpc("submit_complaint", ...)` → `api.complaints.submit(data)`
- This is a **public** page — no auth token needed for these calls

#### [MODIFY] [SuperAdmin.tsx](file:///c:/Users/aminu/Desktop/isp-manager-bd/src/pages/SuperAdmin.tsx)

- Replace `supabase.rpc("admin_platform_stats")` → `api.admin.stats()`
- Replace `supabase.rpc("admin_list_isps")` → `api.admin.isps()`
- Replace `supabase.rpc("admin_list_complaints")` → `api.admin.complaints()`
- Admin check: phone-based instead of email-based

#### [MODIFY] [ComplaintLinkCard.tsx](file:///c:/Users/aminu/Desktop/isp-manager-bd/src/components/dashboard/ComplaintLinkCard.tsx)

- Replace `supabase.from("isp_settings")` queries → `api.isp.getSettings()` + `api.isp.upsertSettings(data)`

---

### 6. Frontend — Remove Supabase

#### [DELETE] [src/integrations/supabase/client.ts](file:///c:/Users/aminu/Desktop/isp-manager-bd/src/integrations/supabase/client.ts)

#### [DELETE] [src/integrations/supabase/types.ts](file:///c:/Users/aminu/Desktop/isp-manager-bd/src/integrations/supabase/types.ts)

#### [MODIFY] [.env](file:///c:/Users/aminu/Desktop/isp-manager-bd/.env)

Remove Supabase env vars, add:

```env
VITE_FIREBASE_API_KEY="..."
VITE_FIREBASE_AUTH_DOMAIN="..."
VITE_FIREBASE_PROJECT_ID="..."
VITE_FIREBASE_APP_ID="..."
VITE_API_BASE_URL="http://localhost:4000/api"
VITE_SUPER_ADMIN_PHONE="+8801XXXXXXXXX"
```

#### [MODIFY] [package.json](file:///c:/Users/aminu/Desktop/isp-manager-bd/package.json)

- Remove: `@supabase/supabase-js`
- Add: `firebase` (v10+)

---

## Project Structure (After)

```
isp-manager-bd/
├── server/                          # NEW — Express Backend
│   ├── package.json
│   ├── tsconfig.json
│   ├── .env
│   ├── firebase-service-account.json  # gitignored
│   ├── prisma/
│   │   └── schema.prisma
│   ├── uploads/                     # complaint images
│   └── src/
│       ├── index.ts                 # Express entry point
│       ├── prisma.ts                # Prisma client singleton
│       ├── middleware/
│       │   └── auth.ts              # Firebase token verification
│       ├── routes/
│       │   ├── auth.routes.ts
│       │   ├── isp.routes.ts
│       │   ├── complaint.routes.ts
│       │   ├── admin.routes.ts
│       │   └── upload.routes.ts
│       └── services/
│           └── ticket.service.ts    # Ticket number generation
├── src/                             # Existing React Frontend
│   ├── lib/
│   │   ├── firebase.ts              # NEW
│   │   ├── api.ts                   # NEW
│   │   ├── bangla.ts
│   │   └── utils.ts
│   ├── hooks/
│   │   └── useAuth.ts              # REWRITTEN (Firebase)
│   ├── pages/
│   │   ├── Login.tsx               # REWRITTEN (Phone OTP)
│   │   ├── Signup.tsx              # REWRITTEN (Profile completion)
│   │   ├── Dashboard.tsx           # MODIFIED (API calls)
│   │   ├── Complaints.tsx          # MODIFIED (API calls)
│   │   ├── ComplaintForm.tsx       # MODIFIED (API calls)
│   │   └── SuperAdmin.tsx          # MODIFIED (API calls)
│   ├── components/                  # Minimal changes
│   │   ├── dashboard/
│   │   │   └── ComplaintLinkCard.tsx  # MODIFIED (API calls)
│   │   └── ...                      # Unchanged
│   └── integrations/
│       └── supabase/                # DELETED
└── ...
```

---

## Implementation Order

| Phase  | Task                                                                | Est. Time |
| ------ | ------------------------------------------------------------------- | --------- |
| **1**  | Create Firebase project, enable Phone Auth, get service account key | 15 min    |
| **2**  | Scaffold `server/` with Express + Prisma + Firebase Admin           | 30 min    |
| **3**  | Define Prisma schema + run migrations on local PostgreSQL           | 15 min    |
| **4**  | Build auth middleware + auth routes                                 | 30 min    |
| **5**  | Build ISP settings, complaints, admin, upload routes                | 1 hr      |
| **6**  | Add `firebase.ts` + `api.ts` to frontend                            | 30 min    |
| **7**  | Rewrite `useAuth.ts` hook (Firebase)                                | 20 min    |
| **8**  | Rewrite `Login.tsx` (Phone OTP UI)                                  | 30 min    |
| **9**  | Rewrite `Signup.tsx` (Profile completion)                           | 15 min    |
| **10** | Rewire Dashboard, Complaints, ComplaintForm, SuperAdmin             | 1 hr      |
| **11** | Rewire ComplaintLinkCard                                            | 15 min    |
| **12** | Remove Supabase dependencies + old files                            | 10 min    |
| **13** | Test end-to-end locally                                             | 30 min    |

**Total estimated: ~5.5 hours**

---

## Deployment Strategy (Finalized)

| Component    | Service                      | Est. Cost       |
| ------------ | ---------------------------- | --------------- |
| **Frontend** | Vercel (free)                | $0              |
| **Backend**  | Railway (Node.js)            | ~$3/month       |
| **Database** | Railway PostgreSQL           | ~$2/month       |
| **Auth**     | Firebase Phone OTP           | ~$1-2/month     |
| **Images**   | Railway server local storage | $0              |
| **Total**    |                              | **~$5-7/month** |

### Railway Setup

- Create Railway project with 2 services:
  1. **PostgreSQL** add-on (one-click)
  2. **Web Service** from GitHub repo → `server/` directory
- Railway auto-detects Node.js, runs `npm start`
- Environment variables set via Railway dashboard
- `DATABASE_URL` auto-injected by Railway PostgreSQL add-on

### Production Environment Variables (Railway)

```env
DATABASE_URL="postgresql://..."  # Auto-set by Railway
FIREBASE_SERVICE_ACCOUNT_JSON='{...}'  # JSON string (not file path)
PORT=4000
SUPER_ADMIN_PHONE="+8801XXXXXXXXX"
FRONTEND_URL="https://isp-manager-bd.vercel.app"
```

### Production Environment Variables (Vercel)

```env
VITE_FIREBASE_API_KEY="..."
VITE_FIREBASE_AUTH_DOMAIN="..."
VITE_FIREBASE_PROJECT_ID="..."
VITE_FIREBASE_APP_ID="..."
VITE_API_BASE_URL="https://your-backend.up.railway.app/api"
VITE_SUPER_ADMIN_PHONE="+8801XXXXXXXXX"
```

---

## Open Questions (Remaining)

> [!IMPORTANT]
> **1. Firebase Project**: Do you already have a Firebase project created? If not, you need to:
>
> - Go to [Firebase Console](https://console.firebase.google.com)
> - Create a project
> - Enable **Phone Authentication** under Authentication → Sign-in methods
> - Get the web app config (apiKey, authDomain, projectId, appId)
> - Download the **Service Account key** (Project Settings → Service accounts → Generate new private key)

> [!IMPORTANT]
> **2. Super Admin Phone**: What phone number should be the super admin? (Currently `ai.sabbir.dev@gmail.com` is the admin email)

> [!IMPORTANT]
> **3. Image Storage**: Server local storage (recommended for MVP) — OK?

---

## Verification Plan

### Automated Tests

- Run `npx prisma migrate dev` to verify schema
- Run `npm run build` on both server and frontend to check TypeScript
- Test each API endpoint with curl/Postman

### Manual Verification

1. **Phone OTP flow**: Sign up with phone → receive OTP → verify → complete profile → land on dashboard
2. **Complaint submission**: Visit `/c/{slug}` → fill form → upload image → submit → verify ticket number
3. **Dashboard**: Login → see stats, recent complaints → update status
4. **Super Admin**: Login with admin phone → see platform stats, ISP list, all complaints
5. **QR code / poster**: Generate and download poster — verify link works
