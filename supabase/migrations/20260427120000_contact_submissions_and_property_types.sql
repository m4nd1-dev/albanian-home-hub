-- Align property types with the current admin UI and category taxonomy.
UPDATE public.properties
SET type = 'house'
WHERE type = 'home';

ALTER TABLE public.properties
  DROP CONSTRAINT IF EXISTS properties_type_check;

ALTER TABLE public.properties
  ADD CONSTRAINT properties_type_check
  CHECK (type IN ('apartment', 'house', 'villa', 'land'));

-- Persist contact form and property inquiry submissions.
CREATE TABLE public.contact_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  phone text,
  message text NOT NULL,
  source text NOT NULL DEFAULT 'contact',
  property_id uuid REFERENCES public.properties(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.contact_submissions
  ADD CONSTRAINT contact_submissions_name_non_empty CHECK (trim(name) <> ''),
  ADD CONSTRAINT contact_submissions_email_non_empty CHECK (trim(email) <> ''),
  ADD CONSTRAINT contact_submissions_message_non_empty CHECK (trim(message) <> ''),
  ADD CONSTRAINT contact_submissions_source_check CHECK (source IN ('contact', 'property_inquiry'));

CREATE INDEX contact_submissions_created_at_idx
  ON public.contact_submissions (created_at DESC);

CREATE INDEX contact_submissions_property_id_idx
  ON public.contact_submissions (property_id)
  WHERE property_id IS NOT NULL;

ALTER TABLE public.contact_submissions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can submit contact forms"
  ON public.contact_submissions FOR INSERT TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Admins/editors can view contact submissions"
  ON public.contact_submissions FOR SELECT TO authenticated
  USING (public.is_admin_or_editor(auth.uid()));

CREATE POLICY "Admins can delete contact submissions"
  ON public.contact_submissions FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role));
