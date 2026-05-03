export const SITE_NAME = "Apro";
export const DEFAULT_TITLE = "Apro - Real Estate Albania";
export const DEFAULT_DESCRIPTION =
  "Discover premium apartments, villas, and properties for sale across Albania. Browse listings in Tirana, Durres, Vlore, and more.";
export const DEFAULT_OG_IMAGE = "/og-image.svg";

export const SITE_URL = (import.meta.env.VITE_SITE_URL || "https://apro.al").replace(/\/$/, "");

export const absoluteUrl = (path: string) => {
  try {
    return new URL(path, SITE_URL).toString();
  } catch {
    return `${SITE_URL}/${path.replace(/^\/+/, "")}`;
  }
};
