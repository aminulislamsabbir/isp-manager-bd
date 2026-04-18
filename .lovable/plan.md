
Error: "new row violates row-level security policy for table complaints" on submit.

Looking at RLS: `Anyone can submit a complaint` INSERT policy has `WITH CHECK true` for `{public}` role. That should allow anonymous inserts. But anon role may not be in `{public}` grants properly, OR the issue is that policy targets `public` (the Postgres role group) but anon needs explicit grant.

Actually `{public}` role in Postgres includes anon and authenticated. So policy is correct. The likely issue: the `complaints` table requires `isp_owner_id` (NOT NULL) and `ticket_number` (NOT NULL). Looking at ComplaintForm.tsx insert — it sets `isp_owner_id: isp.owner_id` from the `isp_settings` lookup. That should work.

Wait — let me check the form code again. It does `.select("owner_id, business_name")` from isp_settings, then inserts with `isp_owner_id: isp.owner_id`. That sets the value, so NOT NULL is fine.

But RLS WITH CHECK is `true` so any insert should pass... unless the anon role doesn't have INSERT grant on the table. By default in Supabase, GRANT INSERT to anon is needed alongside RLS policy. The migration may have created RLS policy but not granted table privileges to anon.

Actually Supabase auto-grants anon/authenticated SELECT/INSERT/UPDATE/DELETE on public schema tables by default. So that's usually not the issue.

Another possibility: the `ticket_number` is NOT NULL with no default — relies on a BEFORE INSERT trigger to populate it. If trigger isn't there or failed, insert fails. But that error would say "null value in column ticket_number", not RLS violation.

So it IS RLS. Most likely cause: anon role lacks INSERT grant, OR the policy `{public}` actually means the public role only, and anon needs to be added. Let me plan to fix by recreating the policy with explicit `TO anon, authenticated` and ensuring grants.

## Fix Plan

### Issue
Public form submit fails with RLS violation, even though policy says "Anyone can submit a complaint" with `WITH CHECK true`. The `complaint-images` storage bucket may also be missing public INSERT policy for anonymous uploads.

### Migration
1. Drop and recreate `complaints` INSERT policy explicitly targeting `anon, authenticated`:
   ```sql
   DROP POLICY "Anyone can submit a complaint" ON public.complaints;
   CREATE POLICY "Anyone can submit a complaint"
     ON public.complaints FOR INSERT
     TO anon, authenticated
     WITH CHECK (true);
   ```
2. Ensure explicit grants:
   ```sql
   GRANT INSERT ON public.complaints TO anon, authenticated;
   GRANT SELECT ON public.isp_settings TO anon, authenticated;
   ```
3. Storage policy for `complaint-images` bucket — allow anon INSERT:
   ```sql
   CREATE POLICY "Anyone can upload complaint images"
     ON storage.objects FOR INSERT
     TO anon, authenticated
     WITH CHECK (bucket_id = 'complaint-images');
   CREATE POLICY "Anyone can view complaint images"
     ON storage.objects FOR SELECT
     TO anon, authenticated
     USING (bucket_id = 'complaint-images');
   ```

### Verify
After migration, test public form submit (with and without image) from incognito tab on published URL.

### Files
- New migration only. No code changes needed.
