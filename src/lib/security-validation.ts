import { PROPERTY_FIELD_LIMITS } from "@/data/properties";
import type { PropertyType } from "@/hooks/use-categories";

export const MAX_IMAGE_UPLOAD_BYTES = 5 * 1024 * 1024;
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export const ALLOWED_IMAGE_EXTENSIONS = ["jpg", "jpeg", "png", "webp"] as const;

const MAX_CONTACT_NAME_LENGTH = 100;
const MAX_CONTACT_PHONE_LENGTH = 32;
const MAX_CONTACT_MESSAGE_LENGTH = 2_000;
const MAX_CATEGORY_NAME_LENGTH = 80;
const MAX_SHORT_TEXT_LENGTH = 160;
const MAX_LONG_TEXT_LENGTH = 5_000;

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phonePattern = /^(?=(?:.*\d){3,})[+\d\s().-]{3,32}$/;
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export const trimToMax = (value: string, max: number) => value.trim().slice(0, max);

export const isAllowedHttpsUrl = (value: string, hosts?: string[]) => {
  if (!value.trim()) return true;
  try {
    const url = new URL(value.trim());
    return url.protocol === "https:" && (!hosts || hosts.some((host) => url.hostname === host || url.hostname.endsWith(`.${host}`)));
  } catch {
    return false;
  }
};

export const isUuid = (value: string) => uuidPattern.test(value);

export function validateContactInput(input: {
  name: string;
  email: string;
  phone?: string;
  message: string;
}) {
  const data = {
    name: trimToMax(input.name, MAX_CONTACT_NAME_LENGTH),
    email: input.email.trim().toLowerCase(),
    phone: trimToMax(input.phone ?? "", MAX_CONTACT_PHONE_LENGTH),
    message: trimToMax(input.message, MAX_CONTACT_MESSAGE_LENGTH),
  };
  const errors: string[] = [];

  if (!data.name) errors.push("Name is required.");
  if (!emailPattern.test(data.email)) errors.push("A valid email is required.");
  if (data.phone && !phonePattern.test(data.phone)) errors.push("Phone can only include digits, spaces, +, -, parentheses, and dots.");
  if (!data.message) errors.push("Message is required.");

  return { data, errors };
}

export function validateCategoryInput(name: string, type: string) {
  const normalizedName = trimToMax(name, MAX_CATEGORY_NAME_LENGTH);
  const allowedTypes = ["apartment", "house", "villa", "land"];
  const errors: string[] = [];

  if (!normalizedName) errors.push("Category name is required.");
  if (!allowedTypes.includes(type)) errors.push("Category type is invalid.");

  return { data: { name: normalizedName, type: type as PropertyType }, errors };
}

export function validateImageFile(file: File) {
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  const errors: string[] = [];

  if (!ALLOWED_IMAGE_TYPES.includes(file.type as (typeof ALLOWED_IMAGE_TYPES)[number])) {
    errors.push("Upload JPG, PNG, or WebP images only.");
  }
  if (!ALLOWED_IMAGE_EXTENSIONS.includes(extension as (typeof ALLOWED_IMAGE_EXTENSIONS)[number])) {
    errors.push("Image file extension must be jpg, jpeg, png, or webp.");
  }
  if (file.size > MAX_IMAGE_UPLOAD_BYTES) {
    errors.push("Image file size must be 5 MB or less.");
  }

  return errors;
}

export function validatePhotoUrl(value: string) {
  const url = value.trim();
  if (!url) return { url: "", errors: [] as string[] };
  if (!isAllowedHttpsUrl(url)) return { url, errors: ["Photo URL must be a valid HTTPS URL."] };
  return { url, errors: [] as string[] };
}

export function validatePropertyInput(input: {
  title: string;
  description: string;
  type: string;
  location: string;
  address: string;
  square_meters: number | null;
  rooms: number | null;
  bathrooms: number | null;
  floor: number | null;
  total_floors: number | null;
  price_original: number | null;
  price_discounted: number | null;
  google_maps_url: string;
  photos: string[];
  status: string;
  category_id: string | null;
}) {
  const data = {
    title: trimToMax(input.title, MAX_SHORT_TEXT_LENGTH),
    description: trimToMax(input.description, MAX_LONG_TEXT_LENGTH),
    type: input.type === "home" ? "house" : input.type,
    location: trimToMax(input.location, MAX_SHORT_TEXT_LENGTH),
    address: trimToMax(input.address, MAX_SHORT_TEXT_LENGTH),
    google_maps_url: input.google_maps_url.trim(),
  };
  const errors: string[] = [];
  const { rooms: rL, bathrooms: bL, squareMeters: sqL } = PROPERTY_FIELD_LIMITS;

  if (!data.title) errors.push("Title is required.");
  if (!data.description) errors.push("Description is required.");
  if (!data.location) errors.push("Location is required.");
  if (!["apartment", "house", "villa", "land"].includes(data.type)) errors.push("Property type is invalid.");
  if (!["active", "sold", "archived"].includes(input.status)) errors.push("Property status is invalid.");
  if (input.category_id && !isUuid(input.category_id)) errors.push("Category is invalid.");
  if (input.price_original == null || input.price_original < 0) errors.push("Original price must be 0 or greater.");
  if (input.price_discounted != null && input.price_discounted < 0) errors.push("Discounted price must be 0 or greater.");
  if (input.square_meters == null || input.square_meters < sqL.min || input.square_meters > sqL.max) errors.push("Square meters are outside the allowed range.");
  if (input.rooms == null || input.rooms < rL.min || input.rooms > rL.max) errors.push("Rooms are outside the allowed range.");
  if (input.bathrooms == null || input.bathrooms < bL.min || input.bathrooms > bL.max) errors.push("Bathrooms are outside the allowed range.");
  if (input.floor != null && input.floor < 0) errors.push("Floor must be 0 or greater.");
  if (input.total_floors != null && input.total_floors < 0) errors.push("Total floors must be 0 or greater.");
  if (data.google_maps_url && !isAllowedHttpsUrl(data.google_maps_url, ["google.com"])) errors.push("Google Maps URL must be a valid HTTPS Google URL.");
  for (const photo of input.photos) {
    if (validatePhotoUrl(photo).errors.length) errors.push("Each photo URL must be a valid HTTPS URL.");
  }

  return { data, errors };
}

export function validateSiteSettings(site: {
  site_name: string;
  contact_email: string;
  contact_phone: string;
  address: string;
  facebook_url: string;
  instagram_url: string;
  whatsapp_number: string;
}) {
  const data = {
    site_name: trimToMax(site.site_name, MAX_SHORT_TEXT_LENGTH),
    contact_email: site.contact_email.trim().toLowerCase(),
    contact_phone: trimToMax(site.contact_phone, MAX_CONTACT_PHONE_LENGTH),
    address: trimToMax(site.address, MAX_SHORT_TEXT_LENGTH),
    facebook_url: site.facebook_url.trim(),
    instagram_url: site.instagram_url.trim(),
    whatsapp_number: trimToMax(site.whatsapp_number, MAX_CONTACT_PHONE_LENGTH),
  };
  const errors: string[] = [];

  if (!data.site_name) errors.push("Site name is required.");
  if (data.contact_email && !emailPattern.test(data.contact_email)) errors.push("Contact email is invalid.");
  if (data.contact_phone && !phonePattern.test(data.contact_phone)) errors.push("Contact phone is invalid.");
  if (data.whatsapp_number && !phonePattern.test(data.whatsapp_number)) errors.push("WhatsApp number is invalid.");
  if (!isAllowedHttpsUrl(data.facebook_url, ["facebook.com"])) errors.push("Facebook URL must be an HTTPS facebook.com URL.");
  if (!isAllowedHttpsUrl(data.instagram_url, ["instagram.com"])) errors.push("Instagram URL must be an HTTPS instagram.com URL.");

  return { data, errors };
}

export function validatePropertyDefaults(input: { default_status: string; default_type: string; currency: string; price_label: string }) {
  const errors: string[] = [];
  if (!["active", "sold", "archived"].includes(input.default_status)) errors.push("Default status is invalid.");
  if (!["apartment", "house", "villa", "land"].includes(input.default_type)) errors.push("Default type is invalid.");
  if (!["EUR", "USD", "ALL"].includes(input.currency)) errors.push("Currency is invalid.");
  if (!trimToMax(input.price_label, 8)) errors.push("Price label is required.");
  return { data: { ...input, price_label: trimToMax(input.price_label, 8) }, errors };
}

export function validateProfileInput(input: { full_name: string; new_password: string; confirm_password: string }) {
  const data = {
    full_name: trimToMax(input.full_name, MAX_SHORT_TEXT_LENGTH),
    new_password: input.new_password,
    confirm_password: input.confirm_password,
  };
  const errors: string[] = [];

  if (data.new_password || data.confirm_password) {
    if (data.new_password !== data.confirm_password) errors.push("Passwords do not match.");
    if (data.new_password.length < 8) errors.push("Password must be at least 8 characters.");
  }

  return { data, errors };
}
