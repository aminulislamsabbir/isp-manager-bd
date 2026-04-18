-- 1. Recreate complaints INSERT policy with explicit roles
DROP POLICY IF EXISTS "Anyone can submit a complaint" ON public.complaints;
CREATE POLICY "Anyone can submit a complaint"
  ON public.complaints FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- 2. Ensure explicit grants
GRANT INSERT ON public.complaints TO anon, authenticated;
GRANT SELECT ON public.isp_settings TO anon, authenticated;

-- 3. Ensure ticket number trigger exists
DROP TRIGGER IF EXISTS set_ticket_number ON public.complaints;
CREATE TRIGGER set_ticket_number
  BEFORE INSERT ON public.complaints
  FOR EACH ROW
  EXECUTE FUNCTION public.generate_ticket_number();

-- 4. Ensure updated_at trigger
DROP TRIGGER IF EXISTS update_complaints_updated_at ON public.complaints;
CREATE TRIGGER update_complaints_updated_at
  BEFORE UPDATE ON public.complaints
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- 5. Storage policies for complaint-images bucket
DROP POLICY IF EXISTS "Anyone can upload complaint images" ON storage.objects;
CREATE POLICY "Anyone can upload complaint images"
  ON storage.objects FOR INSERT
  TO anon, authenticated
  WITH CHECK (bucket_id = 'complaint-images');

DROP POLICY IF EXISTS "Anyone can view complaint images" ON storage.objects;
CREATE POLICY "Anyone can view complaint images"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'complaint-images');