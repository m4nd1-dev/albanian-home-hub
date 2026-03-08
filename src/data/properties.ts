import { Tables } from "@/integrations/supabase/types";

// DB property type (snake_case from Supabase)
export type Property = Tables<"properties">;

// Legacy camelCase interface for components that haven't migrated
export interface PropertyDisplay {
  id: string;
  title: string;
  description: string;
  type: string;
  location: string;
  address: string;
  squareMeters: number;
  rooms: number;
  bathrooms: number;
  floor?: number | null;
  totalFloors?: number | null;
  priceOriginal: number;
  priceDiscounted?: number | null;
  amenities: string[];
  photos: string[];
  isFeatured: boolean;
  status: string;
  viewsCount: number;
  createdAt: string;
  googleMapsUrl?: string | null;
  virtualTourUrl?: string | null;
}

// Convert DB row to display format
export const toDisplay = (p: Property): PropertyDisplay => ({
  id: p.id,
  title: p.title,
  description: p.description,
  type: p.type,
  location: p.location,
  address: p.address,
  squareMeters: p.square_meters,
  rooms: p.rooms,
  bathrooms: p.bathrooms,
  floor: p.floor,
  totalFloors: p.total_floors,
  priceOriginal: Number(p.price_original),
  priceDiscounted: p.price_discounted ? Number(p.price_discounted) : undefined,
  amenities: p.amenities || [],
  photos: p.photos || [],
  isFeatured: p.is_featured,
  status: p.status,
  viewsCount: p.views_count,
  createdAt: p.created_at,
  googleMapsUrl: (p as any).google_maps_url,
  virtualTourUrl: p.virtual_tour_url,
});

export const formatPrice = (price: number) =>
  new Intl.NumberFormat("de-DE").format(price) + " €";

export const getDiscountPercent = (original: number, discounted?: number | null) => {
  if (!discounted || discounted >= original) return 0;
  return Math.round(((original - discounted) / original) * 100);
};
