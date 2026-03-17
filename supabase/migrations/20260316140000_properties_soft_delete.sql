-- Soft delete: add deleted_at to properties
ALTER TABLE public.properties
  ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ DEFAULT NULL;

-- Public and authenticated: only see non-deleted rows
DROP POLICY IF EXISTS "Anyone can view active properties" ON public.properties;
CREATE POLICY "Anyone can view active properties"
  ON public.properties FOR SELECT TO anon, authenticated
  USING (status = 'active'::text AND deleted_at IS NULL);

-- Admins/editors can still see all rows (including soft-deleted for future restore)
-- No change to "Admins/editors can view all properties"
