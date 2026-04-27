import { describe, expect, it } from "vitest";
import {
  MAX_IMAGE_UPLOAD_BYTES,
  validateCategoryInput,
  validateContactInput,
  validateImageFile,
  validatePropertyInput,
  validateSiteSettings,
} from "./security-validation";

const validProperty = {
  title: "Central apartment",
  description: "A detailed description",
  type: "apartment",
  location: "Tirana",
  address: "Main street",
  square_meters: 80,
  rooms: 2,
  bathrooms: 1,
  floor: 2,
  total_floors: 8,
  price_original: 120000,
  price_discounted: null,
  google_maps_url: "https://www.google.com/maps/embed?pb=test",
  photos: ["https://example.com/photo.webp"],
  status: "active",
  category_id: null,
};

describe("security validation", () => {
  it("rejects malformed contact submissions", () => {
    const result = validateContactInput({
      name: "Visitor",
      email: "not-an-email",
      phone: "<script>",
      message: "Hello",
    });

    expect(result.errors).toContain("A valid email is required.");
    expect(result.errors[1]).toMatch(/Phone/);
  });

  it("requires phone numbers to contain at least three digits", () => {
    expect(validateContactInput({
      name: "Visitor",
      email: "visitor@example.com",
      phone: "abcxyz123-",
      message: "Hello",
    }).errors).toContain("Phone can only include digits, spaces, +, -, parentheses, and dots.");
  });

  it("validates property numeric ranges and URL protocols", () => {
    const result = validatePropertyInput({
      ...validProperty,
      square_meters: 0,
      google_maps_url: "javascript:alert(1)",
      photos: ["http://example.com/photo.webp"],
    });

    expect(result.errors).toContain("Square meters are outside the allowed range.");
    expect(result.errors).toContain("Google Maps URL must be a valid HTTPS Google URL.");
    expect(result.errors).toContain("Each photo URL must be a valid HTTPS URL.");
  });

  it("accepts valid property data after normalization", () => {
    const result = validatePropertyInput({
      ...validProperty,
      title: "  Central apartment  ",
    });

    expect(result.errors).toEqual([]);
    expect(result.data.title).toBe("Central apartment");
  });

  it("rejects invalid category and settings values", () => {
    expect(validateCategoryInput("", "boat").errors).toEqual([
      "Category name is required.",
      "Category type is invalid.",
    ]);
    expect(validateSiteSettings({
      site_name: "Apro",
      contact_email: "bad",
      contact_phone: "+355 69 000 0000",
      address: "Tirana",
      facebook_url: "https://evil.example/profile",
      instagram_url: "https://instagram.com/apro",
      whatsapp_number: "+355 69 000 0000",
    }).errors).toContain("Contact email is invalid.");
  });

  it("enforces image MIME type, extension, and size", () => {
    const invalid = new File(["x".repeat(MAX_IMAGE_UPLOAD_BYTES + 1)], "payload.svg", {
      type: "image/svg+xml",
    });

    expect(validateImageFile(invalid)).toEqual([
      "Upload JPG, PNG, or WebP images only.",
      "Image file extension must be jpg, jpeg, png, or webp.",
      "Image file size must be 5 MB or less.",
    ]);
  });
});
