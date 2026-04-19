
CREATE OR REPLACE FUNCTION public.submit_complaint(
  _isp_owner_id uuid,
  _customer_name text,
  _phone text,
  _area_name text,
  _building_name text,
  _category text,
  _description text,
  _image_url text
)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  new_ticket text;
BEGIN
  -- basic server-side validation
  IF _isp_owner_id IS NULL THEN
    RAISE EXCEPTION 'invalid isp';
  END IF;
  IF length(coalesce(trim(_customer_name), '')) < 2 THEN
    RAISE EXCEPTION 'invalid name';
  END IF;
  IF length(coalesce(trim(_phone), '')) < 10 THEN
    RAISE EXCEPTION 'invalid phone';
  END IF;
  IF length(coalesce(trim(_category), '')) < 1 THEN
    RAISE EXCEPTION 'invalid category';
  END IF;
  IF length(coalesce(trim(_description), '')) < 5 THEN
    RAISE EXCEPTION 'invalid description';
  END IF;

  -- ensure isp exists
  IF NOT EXISTS (SELECT 1 FROM public.isp_settings WHERE owner_id = _isp_owner_id) THEN
    RAISE EXCEPTION 'unknown isp';
  END IF;

  INSERT INTO public.complaints (
    isp_owner_id, customer_name, phone, area_name, building_name,
    category, description, image_url, ticket_number
  ) VALUES (
    _isp_owner_id,
    trim(_customer_name),
    trim(_phone),
    NULLIF(trim(coalesce(_area_name, '')), ''),
    NULLIF(trim(coalesce(_building_name, '')), ''),
    _category,
    trim(_description),
    _image_url,
    ''
  )
  RETURNING ticket_number INTO new_ticket;

  RETURN new_ticket;
END;
$$;

GRANT EXECUTE ON FUNCTION public.submit_complaint(uuid, text, text, text, text, text, text, text) TO anon, authenticated;
