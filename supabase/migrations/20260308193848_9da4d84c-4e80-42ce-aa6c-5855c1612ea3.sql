
CREATE OR REPLACE FUNCTION public.increment_property_views(_property_id uuid)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  UPDATE properties
  SET views_count = views_count + 1
  WHERE id = _property_id;
$$;
