-- Harden data and storage constraints behind admin/editor UI validation.

ALTER TABLE public.categories
  ADD CONSTRAINT IF NOT EXISTS categories_name_non_empty CHECK (trim(name) <> ''),
  ADD CONSTRAINT IF NOT EXISTS categories_name_length CHECK (char_length(trim(name)) <= 80);

ALTER TABLE public.properties
  ADD CONSTRAINT IF NOT EXISTS properties_title_length CHECK (char_length(trim(title)) <= 160),
  ADD CONSTRAINT IF NOT EXISTS properties_location_length CHECK (char_length(trim(location)) <= 160),
  ADD CONSTRAINT IF NOT EXISTS properties_address_length CHECK (char_length(trim(address)) <= 160),
  ADD CONSTRAINT IF NOT EXISTS properties_description_length CHECK (char_length(trim(description)) <= 5000),
  ADD CONSTRAINT IF NOT EXISTS properties_google_maps_https CHECK (google_maps_url IS NULL OR google_maps_url ~* '^https://'),
  ADD CONSTRAINT IF NOT EXISTS properties_photos_https CHECK (
    photos IS NULL OR NOT EXISTS (
      SELECT 1
      FROM unnest(photos) AS photo
      WHERE photo !~* '^https://'
    )
  );

DROP POLICY IF EXISTS "Admins/editors can upload property images" ON storage.objects;
CREATE POLICY "Admins/editors can upload property images"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'property-images'
    AND public.is_admin_or_editor(auth.uid())
    AND lower(storage.extension(name)) IN ('jpg', 'jpeg', 'png', 'webp')
    AND coalesce((metadata ->> 'size')::bigint, 0) <= 5242880
    AND lower(coalesce(metadata ->> 'mimetype', '')) IN ('image/jpeg', 'image/png', 'image/webp')
  );
