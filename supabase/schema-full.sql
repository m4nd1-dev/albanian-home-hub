-- =============================================================================
-- Full schema for Albanian Home Hub (run once in Supabase SQL Editor)
-- Use this if you have not run any migrations yet.
-- =============================================================================

-- 1. Role enum and user_roles
CREATE TYPE public.app_role AS ENUM ('admin', 'editor');

CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role);
$$;

CREATE OR REPLACE FUNCTION public.is_admin_or_editor(_user_id UUID)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role IN ('admin', 'editor'));
$$;

CREATE POLICY "Admins can view all roles" ON public.user_roles FOR SELECT TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can insert roles" ON public.user_roles FOR INSERT TO authenticated WITH CHECK (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can delete roles" ON public.user_roles FOR DELETE TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Users can view own role" ON public.user_roles FOR SELECT TO authenticated USING (auth.uid() = user_id);

-- 2. Properties table (with apartment, home, house, villa)
CREATE TABLE public.properties (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  type TEXT NOT NULL DEFAULT 'apartment' CHECK (type IN ('apartment', 'home', 'house', 'villa')),
  location TEXT NOT NULL DEFAULT '',
  address TEXT NOT NULL DEFAULT '',
  square_meters INTEGER NOT NULL DEFAULT 0,
  rooms INTEGER NOT NULL DEFAULT 0,
  bathrooms INTEGER NOT NULL DEFAULT 0,
  floor INTEGER,
  total_floors INTEGER,
  price_original NUMERIC NOT NULL DEFAULT 0,
  price_discounted NUMERIC,
  amenities TEXT[] DEFAULT '{}',
  photos TEXT[] DEFAULT '{}',
  virtual_tour_url TEXT,
  google_maps_url TEXT,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'sold', 'archived')),
  views_count INTEGER NOT NULL DEFAULT 0,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ DEFAULT NULL
);
ALTER TABLE public.properties ENABLE ROW LEVEL SECURITY;

-- Required / non-negative constraints
ALTER TABLE public.properties
  ADD CONSTRAINT properties_title_non_empty CHECK (trim(title) <> ''),
  ADD CONSTRAINT properties_description_non_empty CHECK (trim(description) <> ''),
  ADD CONSTRAINT properties_location_non_empty CHECK (trim(location) <> ''),
  ADD CONSTRAINT properties_price_original_non_negative CHECK (price_original >= 0),
  ADD CONSTRAINT properties_square_meters_non_negative CHECK (square_meters >= 0),
  ADD CONSTRAINT properties_rooms_non_negative CHECK (rooms >= 0),
  ADD CONSTRAINT properties_bathrooms_non_negative CHECK (bathrooms >= 0);

CREATE POLICY "Anyone can view active properties"
  ON public.properties FOR SELECT TO anon, authenticated
  USING (status = 'active' AND deleted_at IS NULL);
CREATE POLICY "Admins/editors can view all properties" ON public.properties FOR SELECT TO authenticated USING (is_admin_or_editor(auth.uid()));
CREATE POLICY "Admins/editors can insert properties" ON public.properties FOR INSERT TO authenticated WITH CHECK (is_admin_or_editor(auth.uid()));
CREATE POLICY "Admins/editors can update properties" ON public.properties FOR UPDATE TO authenticated USING (is_admin_or_editor(auth.uid()));
CREATE POLICY "Admins can delete properties" ON public.properties FOR DELETE TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$ BEGIN NEW.updated_at = now(); RETURN NEW; END; $$ LANGUAGE plpgsql SET search_path = public;
CREATE TRIGGER update_properties_updated_at BEFORE UPDATE ON public.properties FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE OR REPLACE FUNCTION public.increment_property_views(_property_id uuid)
RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path TO public AS $$
  UPDATE properties SET views_count = views_count + 1 WHERE id = _property_id;
$$;

-- 3. Profiles
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  full_name TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users and admins can view profiles" ON public.profiles FOR SELECT TO authenticated USING (auth.uid() = user_id OR has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Admins can insert profiles" ON public.profiles FOR INSERT TO authenticated WITH CHECK (has_role(auth.uid(), 'admin'::app_role) OR auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (user_id, full_name) VALUES (NEW.id, NEW.raw_user_meta_data ->> 'full_name');
  RETURN NEW;
END; $$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 4. Site settings
CREATE TABLE public.site_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text NOT NULL UNIQUE,
  value jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_by uuid REFERENCES auth.users(id)
);
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Editors and admins can view site settings" ON public.site_settings FOR SELECT TO authenticated USING (is_admin_or_editor(auth.uid()));
CREATE POLICY "Admins can insert site settings" ON public.site_settings FOR INSERT TO authenticated WITH CHECK (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can update site settings" ON public.site_settings FOR UPDATE TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can delete site settings" ON public.site_settings FOR DELETE TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));

INSERT INTO public.site_settings (key, value) VALUES
  ('site', '{"site_name": "Haven", "contact_email": "hello@haven.al", "contact_phone": "+355 69 700 7777", "address": "Rruga Ibrahim Rugova 56, Tirana 1019, Albania", "facebook_url": "https://www.facebook.com/havenrealestatealbania", "instagram_url": "https://www.instagram.com/haven.realestate.al", "linkedin_url": "https://www.linkedin.com/company/haven-real-estate-albania", "whatsapp_number": "+355697007777"}'::jsonb),
  ('property_defaults', '{"default_status": "active", "default_type": "apartment", "currency": "EUR", "price_label": "€"}'::jsonb);

-- 5. Storage bucket for property images
INSERT INTO storage.buckets (id, name, public) VALUES ('property-images', 'property-images', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Anyone can view property images" ON storage.objects FOR SELECT USING (bucket_id = 'property-images');
CREATE POLICY "Admins/editors can upload property images" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'property-images' AND public.is_admin_or_editor(auth.uid()));
CREATE POLICY "Admins/editors can update property images" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'property-images' AND public.is_admin_or_editor(auth.uid()));
CREATE POLICY "Admins can delete property images" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'property-images' AND public.has_role(auth.uid(), 'admin'));
