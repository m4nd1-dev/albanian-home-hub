import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Property, toDisplay } from "@/data/properties";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const QUERY_TIMEOUT_MS = 8_000;

const withTimeout = async <T,>(promise: PromiseLike<T>): Promise<T> =>
  Promise.race([
    promise,
    new Promise<never>((_, reject) =>
      window.setTimeout(() => reject(new Error("Property data request timed out")), QUERY_TIMEOUT_MS)
    ),
  ]);

function isValidUUID(s: string): boolean {
  return UUID_REGEX.test(s);
}

export function useActiveProperties() {
  return useQuery({
    queryKey: ["properties", "active"],
    queryFn: async () => {
      const { data, error } = await withTimeout(supabase
        .from("properties")
        .select("*")
        .eq("status", "active")
        .is("deleted_at", null)
        .order("created_at", { ascending: false }));
      if (error) throw error;
      return (data as Property[]).map(toDisplay);
    },
  });
}

export function useFeaturedProperties() {
  return useQuery({
    queryKey: ["properties", "featured"],
    queryFn: async () => {
      const { data, error } = await withTimeout(supabase
        .from("properties")
        .select("*")
        .eq("status", "active")
        .eq("is_featured", true)
        .is("deleted_at", null)
        .order("created_at", { ascending: false }));
      if (error) throw error;
      return (data as Property[]).map(toDisplay);
    },
  });
}

export function useProperty(id: string) {
  return useQuery({
    queryKey: ["properties", id],
    queryFn: async () => {
      const { data, error } = await withTimeout(supabase
        .from("properties")
        .select("*")
        .eq("id", id)
        .is("deleted_at", null)
        .maybeSingle());
      if (error) throw error;
      return data ? toDisplay(data as Property) : null;
    },
    enabled: !!id && isValidUUID(id),
  });
}
