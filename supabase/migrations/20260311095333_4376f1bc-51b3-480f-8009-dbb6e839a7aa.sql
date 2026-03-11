
-- FIX: profiles table - conflicting RESTRICTIVE SELECT policies
DROP POLICY IF EXISTS "Admins can insert profiles" ON public.profiles;
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;

CREATE POLICY "Users and admins can view profiles"
  ON public.profiles FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can insert profiles"
  ON public.profiles FOR INSERT TO authenticated
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role) OR auth.uid() = user_id);

-- FIX: properties table
DROP POLICY IF EXISTS "Admins can delete properties" ON public.properties;
DROP POLICY IF EXISTS "Admins/editors can insert properties" ON public.properties;
DROP POLICY IF EXISTS "Admins/editors can update properties" ON public.properties;
DROP POLICY IF EXISTS "Admins/editors can view all properties" ON public.properties;
DROP POLICY IF EXISTS "Anyone can view active properties" ON public.properties;

CREATE POLICY "Anyone can view active properties"
  ON public.properties FOR SELECT TO anon, authenticated
  USING (status = 'active'::text);

CREATE POLICY "Admins/editors can view all properties"
  ON public.properties FOR SELECT TO authenticated
  USING (is_admin_or_editor(auth.uid()));

CREATE POLICY "Admins/editors can insert properties"
  ON public.properties FOR INSERT TO authenticated
  WITH CHECK (is_admin_or_editor(auth.uid()));

CREATE POLICY "Admins/editors can update properties"
  ON public.properties FOR UPDATE TO authenticated
  USING (is_admin_or_editor(auth.uid()));

CREATE POLICY "Admins can delete properties"
  ON public.properties FOR DELETE TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));

-- FIX: user_roles table
DROP POLICY IF EXISTS "Admins can delete roles" ON public.user_roles;
DROP POLICY IF EXISTS "Admins can insert roles" ON public.user_roles;
DROP POLICY IF EXISTS "Admins can view all roles" ON public.user_roles;

CREATE POLICY "Admins can view all roles"
  ON public.user_roles FOR SELECT TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can insert roles"
  ON public.user_roles FOR INSERT TO authenticated
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete roles"
  ON public.user_roles FOR DELETE TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Users can view own role"
  ON public.user_roles FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

-- FIX: site_settings table
DROP POLICY IF EXISTS "Admins can manage site settings" ON public.site_settings;
DROP POLICY IF EXISTS "Editors can view site settings" ON public.site_settings;

CREATE POLICY "Editors and admins can view site settings"
  ON public.site_settings FOR SELECT TO authenticated
  USING (is_admin_or_editor(auth.uid()));

CREATE POLICY "Admins can insert site settings"
  ON public.site_settings FOR INSERT TO authenticated
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update site settings"
  ON public.site_settings FOR UPDATE TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete site settings"
  ON public.site_settings FOR DELETE TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));
