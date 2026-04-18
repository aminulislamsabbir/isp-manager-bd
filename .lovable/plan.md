
## Plan: Add area + building fields to complaint form

### 1. DB migration
Add two nullable text columns to `complaints`:
- `area_name text`
- `building_name text`

### 2. Public complaint form (`src/pages/ComplaintForm.tsx`)
- Add `area_name` and `building_name` to form state
- Extend zod schema:
  - `area_name`: trim, min 2, max 100, required
  - `building_name`: trim, max 150, optional
- Insert two new field blocks between phone and category (matching existing styling)
- Include both in the `supabase.from("complaints").insert(...)` payload (trim; send `building_name` as `null` if empty)

### 3. Complaints inbox (`src/pages/Complaints.tsx`)
- Add `area_name` and `building_name` to the `Complaint` type and SELECT
- In each card, below the phone link, render a single line when `area_name` or `building_name` exists:
  - Both → `📍 {area} • {building}`
  - Only area → `📍 {area}`
  - Neither → render nothing
- Style: `text-[13px] text-[#64748B]`

### Out of scope
- Dashboard, recent complaints widget, auth, routing, QR/poster — untouched.
- `src/integrations/supabase/types.ts` regenerates automatically after migration.
