-- Public pages need read access to published site contact settings.
CREATE TABLE IF NOT EXISTS public.contact_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  phone text,
  message text NOT NULL,
  source text NOT NULL DEFAULT 'contact',
  property_id uuid REFERENCES public.properties(id) ON DELETE SET NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.contact_submissions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins and editors can view contact submissions" ON public.contact_submissions;
CREATE POLICY "Admins and editors can view contact submissions"
  ON public.contact_submissions FOR SELECT
  TO authenticated
  USING (is_admin_or_editor(auth.uid()));

DROP POLICY IF EXISTS "Public can view site settings" ON public.site_settings;
CREATE POLICY "Public can view site settings"
  ON public.site_settings FOR SELECT
  TO anon, authenticated
  USING (key = 'site');

UPDATE public.site_settings
SET value = value
  || '{
    "site_name": "Haven",
    "contact_email": "hello@haven.al",
    "contact_phone": "+355 69 700 7777",
    "address": "Rruga Ibrahim Rugova 56, Tirana 1019, Albania",
    "facebook_url": "https://www.facebook.com/havenrealestatealbania",
    "instagram_url": "https://www.instagram.com/haven.realestate.al",
    "linkedin_url": "https://www.linkedin.com/company/haven-real-estate-albania",
    "whatsapp_number": "+355697007777"
  }'::jsonb,
  updated_at = now()
WHERE key = 'site';
