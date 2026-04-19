-- 1. Roles enum + table
CREATE TYPE public.app_role AS ENUM ('admin', 'user');

CREATE TABLE public.user_roles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Users can view their own roles
CREATE POLICY "Users can view own roles"
ON public.user_roles
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- 2. has_role security definer function (prevents recursive RLS)
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- 3. Seed admin role for ai.sabbir.dev@gmail.com (if user exists)
INSERT INTO public.user_roles (user_id, role)
SELECT id, 'admin'::public.app_role
FROM auth.users
WHERE email = 'ai.sabbir.dev@gmail.com'
ON CONFLICT (user_id, role) DO NOTHING;

-- 4. Admin platform stats
CREATE OR REPLACE FUNCTION public.admin_platform_stats()
RETURNS TABLE (
  total_isps BIGINT,
  total_complaints BIGINT,
  today_complaints BIGINT
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'forbidden';
  END IF;

  RETURN QUERY
  SELECT
    (SELECT COUNT(*) FROM public.profiles)::BIGINT,
    (SELECT COUNT(*) FROM public.complaints)::BIGINT,
    (SELECT COUNT(*) FROM public.complaints WHERE created_at >= date_trunc('day', now()))::BIGINT;
END;
$$;

-- 5. Admin list of ISPs
CREATE OR REPLACE FUNCTION public.admin_list_isps()
RETURNS TABLE (
  user_id UUID,
  business_name TEXT,
  slug TEXT,
  email TEXT,
  created_at TIMESTAMPTZ,
  complaint_count BIGINT
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'forbidden';
  END IF;

  RETURN QUERY
  SELECT
    p.id,
    COALESCE(s.business_name, p.isp_name, '—')::TEXT,
    COALESCE(s.slug, '')::TEXT,
    u.email::TEXT,
    p.created_at,
    (SELECT COUNT(*) FROM public.complaints c WHERE c.isp_owner_id = p.id)::BIGINT
  FROM public.profiles p
  LEFT JOIN public.isp_settings s ON s.owner_id = p.id
  LEFT JOIN auth.users u ON u.id = p.id
  ORDER BY p.created_at DESC;
END;
$$;

-- 6. Admin list of complaints across all ISPs
CREATE OR REPLACE FUNCTION public.admin_list_complaints(_limit INT DEFAULT 20)
RETURNS TABLE (
  id UUID,
  ticket_number TEXT,
  isp_slug TEXT,
  customer_name TEXT,
  phone TEXT,
  area_name TEXT,
  category TEXT,
  status TEXT,
  created_at TIMESTAMPTZ
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'forbidden';
  END IF;

  RETURN QUERY
  SELECT
    c.id,
    c.ticket_number,
    COALESCE(s.slug, '')::TEXT,
    c.customer_name,
    c.phone,
    c.area_name,
    c.category,
    c.status,
    c.created_at
  FROM public.complaints c
  LEFT JOIN public.isp_settings s ON s.owner_id = c.isp_owner_id
  ORDER BY c.created_at DESC
  LIMIT _limit;
END;
$$;