-- =============================================================================
-- Full schema for Albanian Home Hub (run once in Supabase SQL Editor)
-- Mirrors migrations through 20260427120000.
-- =============================================================================

-- 1. Role enum and user_roles
CREATE TYPE public.app_role AS ENUM ('admin', 'editor');

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role public.app_role NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  );
$$;

CREATE OR REPLACE FUNCTION public.is_admin_or_editor(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role IN ('admin', 'editor')
  );
$$;

CREATE POLICY "Admins can view all roles"
  ON public.user_roles FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE POLICY "Admins can insert roles"
  ON public.user_roles FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE POLICY "Admins can delete roles"
  ON public.user_roles FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE POLICY "Users can view own role"
  ON public.user_roles FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

-- 2. Categories
CREATE TABLE public.categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  parent_id uuid REFERENCES public.categories(id) ON DELETE CASCADE,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  type text NOT NULL DEFAULT 'apartment',
  CONSTRAINT categories_type_check CHECK (type IN ('apartment', 'house', 'villa', 'land'))
);

ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view categories"
  ON public.categories FOR SELECT
  USING (true);

CREATE POLICY "Admins can insert categories"
  ON public.categories FOR INSERT
  WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE POLICY "Admins can update categories"
  ON public.categories FOR UPDATE
  USING (public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE POLICY "Admins can delete categories"
  ON public.categories FOR DELETE
  USING (public.has_role(auth.uid(), 'admin'::public.app_role));

-- 3. Properties
CREATE TABLE public.properties (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  type text NOT NULL DEFAULT 'apartment' CHECK (type IN ('apartment', 'house', 'villa', 'land')),
  location text NOT NULL DEFAULT '',
  address text NOT NULL DEFAULT '',
  square_meters integer NOT NULL DEFAULT 0,
  rooms integer NOT NULL DEFAULT 0,
  bathrooms integer NOT NULL DEFAULT 0,
  floor integer,
  total_floors integer,
  price_original numeric NOT NULL DEFAULT 0,
  price_discounted numeric,
  amenities text[] DEFAULT '{}',
  photos text[] DEFAULT '{}',
  virtual_tour_url text,
  google_maps_url text DEFAULT NULL,
  is_featured boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'sold', 'archived')),
  views_count integer NOT NULL DEFAULT 0,
  created_by uuid REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz DEFAULT NULL,
  category_id uuid REFERENCES public.categories(id) ON DELETE SET NULL,
  CONSTRAINT properties_title_non_empty CHECK (trim(title) <> ''),
  CONSTRAINT properties_description_non_empty CHECK (trim(description) <> ''),
  CONSTRAINT properties_location_non_empty CHECK (trim(location) <> ''),
  CONSTRAINT properties_price_original_non_negative CHECK (price_original >= 0),
  CONSTRAINT properties_square_meters_non_negative CHECK (square_meters >= 0),
  CONSTRAINT properties_rooms_non_negative CHECK (rooms >= 0),
  CONSTRAINT properties_bathrooms_non_negative CHECK (bathrooms >= 0)
);

ALTER TABLE public.properties ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active properties"
  ON public.properties FOR SELECT TO anon, authenticated
  USING (status = 'active'::text AND deleted_at IS NULL);

CREATE POLICY "Admins/editors can view all properties"
  ON public.properties FOR SELECT TO authenticated
  USING (public.is_admin_or_editor(auth.uid()));

CREATE POLICY "Admins/editors can insert properties"
  ON public.properties FOR INSERT TO authenticated
  WITH CHECK (public.is_admin_or_editor(auth.uid()));

CREATE POLICY "Admins/editors can update properties"
  ON public.properties FOR UPDATE TO authenticated
  USING (public.is_admin_or_editor(auth.uid()));

CREATE POLICY "Admins can delete properties"
  ON public.properties FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER update_properties_updated_at
  BEFORE UPDATE ON public.properties
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE OR REPLACE FUNCTION public.increment_property_views(_property_id uuid)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path TO public
AS $$
  UPDATE public.properties
  SET views_count = views_count + 1
  WHERE id = _property_id;
$$;

-- 4. Profiles
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  full_name text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users and admins can view profiles"
  ON public.profiles FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can insert profiles"
  ON public.profiles FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role) OR auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, full_name)
  VALUES (NEW.id, NEW.raw_user_meta_data ->> 'full_name');
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 5. Site settings
CREATE TABLE public.site_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text NOT NULL UNIQUE,
  value jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by uuid REFERENCES auth.users(id)
);

ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Editors and admins can view site settings"
  ON public.site_settings FOR SELECT TO authenticated
  USING (public.is_admin_or_editor(auth.uid()));

CREATE POLICY "Admins can insert site settings"
  ON public.site_settings FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE POLICY "Admins can update site settings"
  ON public.site_settings FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE POLICY "Admins can delete site settings"
  ON public.site_settings FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::public.app_role));

INSERT INTO public.site_settings (key, value) VALUES
  ('site', '{"site_name": "Apro", "contact_email": "", "contact_phone": "", "address": "", "facebook_url": "", "instagram_url": "", "whatsapp_number": ""}'::jsonb),
  ('property_defaults', '{"default_status": "active", "default_type": "apartment", "currency": "EUR", "price_label": "€"}'::jsonb);

-- 6. Contact submissions
CREATE TABLE public.contact_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  phone text,
  message text NOT NULL,
  source text NOT NULL DEFAULT 'contact',
  property_id uuid REFERENCES public.properties(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT contact_submissions_name_non_empty CHECK (trim(name) <> ''),
  CONSTRAINT contact_submissions_email_non_empty CHECK (trim(email) <> ''),
  CONSTRAINT contact_submissions_message_non_empty CHECK (trim(message) <> ''),
  CONSTRAINT contact_submissions_source_check CHECK (source IN ('contact', 'property_inquiry'))
);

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
  USING (public.has_role(auth.uid(), 'admin'::public.app_role));

-- 7. Storage bucket for property images
INSERT INTO storage.buckets (id, name, public)
VALUES ('property-images', 'property-images', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Anyone can view property images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'property-images');

CREATE POLICY "Admins/editors can upload property images"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'property-images' AND public.is_admin_or_editor(auth.uid()));

CREATE POLICY "Admins/editors can update property images"
  ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'property-images' AND public.is_admin_or_editor(auth.uid()));

CREATE POLICY "Admins can delete property images"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'property-images' AND public.has_role(auth.uid(), 'admin'::public.app_role));

-- 8. Seed categories
INSERT INTO public.categories (name, type, parent_id, sort_order)
SELECT 'Apartament 1+1', 'apartment', NULL, 1
WHERE NOT EXISTS (SELECT 1 FROM public.categories WHERE name = 'Apartament 1+1' AND type = 'apartment');

INSERT INTO public.categories (name, type, parent_id, sort_order)
SELECT 'Apartament 2+1', 'apartment', NULL, 2
WHERE NOT EXISTS (SELECT 1 FROM public.categories WHERE name = 'Apartament 2+1' AND type = 'apartment');

INSERT INTO public.categories (name, type, parent_id, sort_order)
SELECT 'Apartament 3+1', 'apartment', NULL, 3
WHERE NOT EXISTS (SELECT 1 FROM public.categories WHERE name = 'Apartament 3+1' AND type = 'apartment');

INSERT INTO public.categories (name, type, parent_id, sort_order)
SELECT 'Penthouse', 'apartment', NULL, 4
WHERE NOT EXISTS (SELECT 1 FROM public.categories WHERE name = 'Penthouse' AND type = 'apartment');

INSERT INTO public.categories (name, type, parent_id, sort_order)
SELECT 'Studio', 'apartment', NULL, 5
WHERE NOT EXISTS (SELECT 1 FROM public.categories WHERE name = 'Studio' AND type = 'apartment');

INSERT INTO public.categories (name, type, parent_id, sort_order)
SELECT 'Shtëpi private', 'house', NULL, 1
WHERE NOT EXISTS (SELECT 1 FROM public.categories WHERE name = 'Shtëpi private' AND type = 'house');

INSERT INTO public.categories (name, type, parent_id, sort_order)
SELECT 'Shtëpi fshati', 'house', NULL, 2
WHERE NOT EXISTS (SELECT 1 FROM public.categories WHERE name = 'Shtëpi fshati' AND type = 'house');

INSERT INTO public.categories (name, type, parent_id, sort_order)
SELECT 'Duplex', 'house', NULL, 3
WHERE NOT EXISTS (SELECT 1 FROM public.categories WHERE name = 'Duplex' AND type = 'house');

INSERT INTO public.categories (name, type, parent_id, sort_order)
SELECT 'Shtëpi me oborr', 'house', NULL, 4
WHERE NOT EXISTS (SELECT 1 FROM public.categories WHERE name = 'Shtëpi me oborr' AND type = 'house');

INSERT INTO public.categories (name, type, parent_id, sort_order)
SELECT 'Vilë moderne', 'villa', NULL, 1
WHERE NOT EXISTS (SELECT 1 FROM public.categories WHERE name = 'Vilë moderne' AND type = 'villa');

INSERT INTO public.categories (name, type, parent_id, sort_order)
SELECT 'Vilë luksoze', 'villa', NULL, 2
WHERE NOT EXISTS (SELECT 1 FROM public.categories WHERE name = 'Vilë luksoze' AND type = 'villa');

INSERT INTO public.categories (name, type, parent_id, sort_order)
SELECT 'Vilë buzë detit', 'villa', NULL, 3
WHERE NOT EXISTS (SELECT 1 FROM public.categories WHERE name = 'Vilë buzë detit' AND type = 'villa');

INSERT INTO public.categories (name, type, parent_id, sort_order)
SELECT 'Vilë me pishinë', 'villa', NULL, 4
WHERE NOT EXISTS (SELECT 1 FROM public.categories WHERE name = 'Vilë me pishinë' AND type = 'villa');

INSERT INTO public.categories (name, type, parent_id, sort_order)
SELECT 'Tokë për ndërtim', 'land', NULL, 1
WHERE NOT EXISTS (SELECT 1 FROM public.categories WHERE name = 'Tokë për ndërtim' AND type = 'land');

INSERT INTO public.categories (name, type, parent_id, sort_order)
SELECT 'Tokë bujqësore', 'land', NULL, 2
WHERE NOT EXISTS (SELECT 1 FROM public.categories WHERE name = 'Tokë bujqësore' AND type = 'land');

INSERT INTO public.categories (name, type, parent_id, sort_order)
SELECT 'Truall', 'land', NULL, 3
WHERE NOT EXISTS (SELECT 1 FROM public.categories WHERE name = 'Truall' AND type = 'land');

INSERT INTO public.categories (name, type, parent_id, sort_order)
SELECT 'Tokë industriale', 'land', NULL, 4
WHERE NOT EXISTS (SELECT 1 FROM public.categories WHERE name = 'Tokë industriale' AND type = 'land');
