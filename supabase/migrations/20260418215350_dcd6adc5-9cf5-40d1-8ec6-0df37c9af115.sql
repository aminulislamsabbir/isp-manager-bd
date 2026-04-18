
-- 1. isp_settings table
CREATE TABLE public.isp_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  business_name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.isp_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view isp settings by slug"
  ON public.isp_settings FOR SELECT
  USING (true);

CREATE POLICY "Owner can insert own isp settings"
  ON public.isp_settings FOR INSERT
  WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Owner can update own isp settings"
  ON public.isp_settings FOR UPDATE
  USING (auth.uid() = owner_id);

CREATE INDEX idx_isp_settings_slug ON public.isp_settings(slug);

-- 2. complaints table
CREATE TABLE public.complaints (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  isp_owner_id UUID NOT NULL,
  ticket_number TEXT NOT NULL UNIQUE,
  customer_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  image_url TEXT,
  status TEXT NOT NULL DEFAULT 'new',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.complaints ENABLE ROW LEVEL SECURITY;

-- Public insert (গ্রাহক login ছাড়া submit করতে পারবে)
CREATE POLICY "Anyone can submit a complaint"
  ON public.complaints FOR INSERT
  WITH CHECK (true);

-- Owner only select
CREATE POLICY "Owner can view own complaints"
  ON public.complaints FOR SELECT
  USING (auth.uid() = isp_owner_id);

-- Owner only update (status change)
CREATE POLICY "Owner can update own complaints"
  ON public.complaints FOR UPDATE
  USING (auth.uid() = isp_owner_id);

CREATE INDEX idx_complaints_owner ON public.complaints(isp_owner_id, created_at DESC);
CREATE INDEX idx_complaints_ticket ON public.complaints(ticket_number);

-- 3. Ticket number generator
CREATE OR REPLACE FUNCTION public.generate_ticket_number()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  prefix TEXT;
  next_num INT;
BEGIN
  -- ISP slug এর প্রথম 2-3 অক্ষর uppercase prefix হিসেবে
  SELECT UPPER(LEFT(REGEXP_REPLACE(slug, '[^a-zA-Z]', '', 'g'), 3))
  INTO prefix
  FROM public.isp_settings
  WHERE owner_id = NEW.isp_owner_id;

  IF prefix IS NULL OR prefix = '' THEN
    prefix := 'TKT';
  END IF;

  -- count existing + 1000
  SELECT COUNT(*) + 1001 INTO next_num
  FROM public.complaints
  WHERE isp_owner_id = NEW.isp_owner_id;

  NEW.ticket_number := prefix || '-' || next_num::TEXT;
  RETURN NEW;
END;
$$;

CREATE TRIGGER set_ticket_number
  BEFORE INSERT ON public.complaints
  FOR EACH ROW
  WHEN (NEW.ticket_number IS NULL OR NEW.ticket_number = '')
  EXECUTE FUNCTION public.generate_ticket_number();

-- 4. updated_at trigger function (reuse if not exists)
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER update_isp_settings_updated_at
  BEFORE UPDATE ON public.isp_settings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_complaints_updated_at
  BEFORE UPDATE ON public.complaints
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 5. Realtime
ALTER TABLE public.complaints REPLICA IDENTITY FULL;
ALTER PUBLICATION supabase_realtime ADD TABLE public.complaints;

-- 6. Storage bucket for complaint images (public)
INSERT INTO storage.buckets (id, name, public)
VALUES ('complaint-images', 'complaint-images', true);

CREATE POLICY "Anyone can view complaint images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'complaint-images');

CREATE POLICY "Anyone can upload complaint images"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'complaint-images');
