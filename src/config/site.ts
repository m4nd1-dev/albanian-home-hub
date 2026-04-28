export const BRAND_NAME = "Haven";

export const DEFAULT_SITE_SETTINGS = {
  site_name: BRAND_NAME,
  contact_email: "hello@haven.al",
  contact_phone: "+355 69 700 7777",
  address: "Rruga Ibrahim Rugova 56, Tirana 1019, Albania",
  facebook_url: "https://www.facebook.com/havenrealestatealbania",
  instagram_url: "https://www.instagram.com/haven.realestate.al",
  linkedin_url: "https://www.linkedin.com/company/haven-real-estate-albania",
  whatsapp_number: "+355697007777",
  hero_property_id: "",
} as const;

export type SiteSettings = Record<keyof typeof DEFAULT_SITE_SETTINGS, string>;

export const BRAND_LEGAL_NAME = "Haven Real Estate";
