import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type CategoryRow = {
  id: string;
  name: string;
  parent_id: string | null;
  type: PropertyType;
  sort_order: number;
};

export const categoriesQueryKey = ["categories"] as const;
export const propertyTypes = ["apartment", "house", "villa", "land"] as const;
export type PropertyType = (typeof propertyTypes)[number];

const normalizeType = (value: string | null | undefined): PropertyType => {
  if (value === "house" || value === "home") return "house";
  if (value === "villa") return "villa";
  if (value === "land") return "land";
  return "apartment";
};

async function fetchCategories(): Promise<CategoryRow[]> {
  const { data, error } = await supabase
    .from("categories")
    .select("id, name, parent_id, type, sort_order")
    .order("sort_order")
    .order("name");

  if (!error) {
    return ((data ?? []) as Array<{
      id: string;
      name: string;
      parent_id: string | null;
      type: string | null;
      sort_order: number;
    }>).map((row) => ({
      ...row,
      type: normalizeType(row.type),
    }));
  }

  // Backward compatibility before type migration lands.
  const { data: legacyData, error: legacyError } = await supabase
    .from("categories")
    .select("id, name, parent_id, sort_order")
    .order("sort_order")
    .order("name");

  if (legacyError) return [];

  const legacy = (legacyData ?? []) as Array<{
    id: string;
    name: string;
    parent_id: string | null;
    sort_order: number;
  }>;
  const byId = new Map(legacy.map((row) => [row.id, row]));

  return legacy.map((row) => {
    const parent = row.parent_id ? byId.get(row.parent_id) : null;
    const sourceName = (parent?.name ?? row.name).toLowerCase();
    const inferredType = sourceName.includes("vill")
      ? "villa"
      : sourceName.includes("land") || sourceName.includes("tok")
      ? "land"
      : sourceName.includes("home") || sourceName.includes("house") || sourceName.includes("shtepi")
      ? "house"
      : "apartment";

    return {
      ...row,
      type: inferredType,
    } as CategoryRow;
  });
}

/** Single cached fetch for categories (avoids duplicate /categories requests per page). */
export function useCategories() {
  return useQuery({
    queryKey: categoriesQueryKey,
    queryFn: fetchCategories,
    staleTime: 60_000,
  });
}
