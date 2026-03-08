
CREATE TABLE public.site_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text NOT NULL UNIQUE,
  value jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_by uuid REFERENCES auth.users(id)
);

ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage site settings"
  ON public.site_settings FOR ALL
  TO authenticated
  USING (has_role(auth.uid(), 'admin'))
  WITH CHECK (has_role(auth.uid(), 'admin'));

CREATE POLICY "Editors can view site settings"
  ON public.site_settings FOR SELECT
  TO authenticated
  USING (is_admin_or_editor(auth.uid()));

-- Seed default rows
INSERT INTO public.site_settings (key, value) VALUES
  ('site', '{"site_name": "Apro", "contact_email": "", "contact_phone": "", "address": "", "facebook_url": "", "instagram_url": "", "whatsapp_number": ""}'::jsonb),
  ('property_defaults', '{"default_status": "active", "default_type": "apartment", "currency": "EUR", "price_label": "€"}'::jsonb);
