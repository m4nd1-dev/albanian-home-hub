import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface SiteSettings {
  site_name: string;
  hero_property_id: string;
  contact_email: string;
  contact_phone: string;
  address: string;
  facebook_url: string;
  instagram_url: string;
  linkedin_url: string;
  whatsapp_number: string;
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  site_name: "Apro",
  hero_property_id: "",
  contact_email: "",
  contact_phone: "",
  address: "",
  facebook_url: "",
  instagram_url: "",
  linkedin_url: "",
  whatsapp_number: "",
};

const parseSiteSettings = (value: unknown): SiteSettings => ({
  ...DEFAULT_SITE_SETTINGS,
  ...((value && typeof value === "object" && !Array.isArray(value)) ? value : {}),
});

export const siteSettingsQueryKey = ["site-settings", "site"] as const;

export function useSiteSettings() {
  return useQuery({
    queryKey: siteSettingsQueryKey,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("site_settings")
        .select("value")
        .eq("key", "site")
        .maybeSingle();

      if (error) throw error;
      return parseSiteSettings(data?.value);
    },
    staleTime: 60_000,
  });
}
