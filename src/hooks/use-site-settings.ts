import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { DEFAULT_SITE_SETTINGS, type SiteSettings } from "@/config/site";

type SiteSettingsRow = Partial<SiteSettings> & Record<string, unknown>;

export function useSiteSettings() {
  return useQuery({
    queryKey: ["site-settings", "site"],
    queryFn: async (): Promise<SiteSettings> => {
      const { data, error } = await supabase
        .from("site_settings")
        .select("value")
        .eq("key", "site")
        .maybeSingle();

      if (error) throw error;

      return {
        ...DEFAULT_SITE_SETTINGS,
        ...((data?.value as SiteSettingsRow | null) ?? {}),
      };
    },
    placeholderData: DEFAULT_SITE_SETTINGS,
    staleTime: 5 * 60 * 1000,
  });
}
