import { Tables } from "@/integrations/supabase/types";
import type { TranslationKey } from "@/i18n/translations";

export type Property = Tables<"properties">;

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
  categoryId?: string | null;
  googleMapsUrl?: string | null;
  virtualTourUrl?: string | null;
}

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
  categoryId: p.category_id,
  googleMapsUrl: p.google_maps_url,
  virtualTourUrl: p.virtual_tour_url,
});

export const PROPERTY_TYPE_LABEL_KEYS = {
  apartment: "type_apartment",
  home: "type_home",
  house: "type_house",
  villa: "type_villa",
  land: "type_land",
} satisfies Record<string, TranslationKey>;

export const getPropertyTypeLabelKey = (type: string): TranslationKey =>
  PROPERTY_TYPE_LABEL_KEYS[type as keyof typeof PROPERTY_TYPE_LABEL_KEYS] ?? "type_home";

export const formatPrice = (price: number): string =>
  new Intl.NumberFormat("de-DE").format(price) + " €";

export const getDisplayPrice = (property: Pick<PropertyDisplay, "priceOriginal" | "priceDiscounted">): number =>
  property.priceDiscounted || property.priceOriginal;

/** Sane limits for admin validation (also caps card display for legacy bad data). */
export const PROPERTY_FIELD_LIMITS = {
  rooms: { min: 1, max: 50 },
  bathrooms: { min: 0, max: 30 },
  squareMeters: { min: 1, max: 100_000 },
} as const;

const CARD_COUNT_CAP = PROPERTY_FIELD_LIMITS.rooms.max;
const CARD_SQM_COMPACT_AT = 100_000;

/** Compact listing rows: cap counts so typos do not blow flex layout. */
export const formatCountForCard = (value: number, cap: number = CARD_COUNT_CAP): string => {
  if (!Number.isFinite(value)) return "—";
  const n = Math.floor(value);
  if (n < 0) return "0";
  if (n > cap) return `${cap}+`;
  return String(n);
};

/** Grouped m² for detail / typography; no cap. */
export const formatSquareMeters = (sqm: number): string => {
  if (!Number.isFinite(sqm)) return "—";
  return new Intl.NumberFormat("de-DE", { maximumFractionDigits: 0 }).format(Math.round(sqm));
};

/** Listing cards: compact notation for huge areas. */
export const formatSquareMetersForCard = (sqm: number): string => {
  if (!Number.isFinite(sqm) || sqm <= 0) return "—";
  const rounded = Math.round(sqm);
  if (rounded >= CARD_SQM_COMPACT_AT) {
    return (
      new Intl.NumberFormat("de-DE", { notation: "compact", maximumFractionDigits: 1 }).format(rounded) + " m²"
    );
  }
  return new Intl.NumberFormat("de-DE").format(rounded) + " m²";
};

export const formatPricePerSquareMeter = (price: number, sqm: number): string => {
  if (!Number.isFinite(price) || !Number.isFinite(sqm) || sqm <= 0) return "—";
  return `${new Intl.NumberFormat("de-DE").format(Math.round(price / sqm))} €/m²`;
};

export const getDiscountPercent = (original: number, discounted?: number | null) => {
  if (!discounted || discounted >= original) return 0;
  return Math.round(((original - discounted) / original) * 100);
};
