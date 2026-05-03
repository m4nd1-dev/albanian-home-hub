// Supabase Edge Function (runs on Deno); declare Deno for IDE/TS in Node workspace
declare const Deno: {
  env: { get(key: string): string | undefined };
  serve: (handler: (req: Request) => Response | Promise<Response>) => void;
};

// @ts-expect-error - ESM URL import; resolved at runtime by Deno
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const propertyTypes = ["apartment", "house", "villa", "land"];
const propertyStatuses = ["active", "sold", "archived"];
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function trimToMax(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function optionalNumber(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function isHttpsUrl(value: string) {
  if (!value) return true;
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

function validatePropertyPayload(body: Record<string, unknown>, userId: string) {
  const title = trimToMax(body.title, 160);
  const description = trimToMax(body.description, 5000);
  const location = trimToMax(body.location, 160);
  const address = trimToMax(body.address, 160);
  const type = body.type === "home" ? "house" : body.type;
  const status = body.status ?? "active";
  const googleMapsUrl = trimToMax(body.google_maps_url, 1000);
  const photos = Array.isArray(body.photos) ? body.photos.filter((photo) => typeof photo === "string" && isHttpsUrl(photo)).slice(0, 30) : [];
  const errors: string[] = [];
  const squareMeters = optionalNumber(body.square_meters);
  const rooms = optionalNumber(body.rooms);
  const bathrooms = optionalNumber(body.bathrooms);
  const priceOriginal = optionalNumber(body.price_original);
  const priceDiscounted = optionalNumber(body.price_discounted);
  const floor = optionalNumber(body.floor);
  const totalFloors = optionalNumber(body.total_floors);
  const categoryId = typeof body.category_id === "string" ? body.category_id : null;

  if (!title) errors.push("Title is required");
  if (!description) errors.push("Description is required");
  if (!location) errors.push("Location is required");
  if (!propertyTypes.includes(type as string)) errors.push("Property type is invalid");
  if (!propertyStatuses.includes(status as string)) errors.push("Property status is invalid");
  if (priceOriginal == null || priceOriginal < 0) errors.push("Original price must be 0 or greater");
  if (priceDiscounted != null && priceDiscounted < 0) errors.push("Discounted price must be 0 or greater");
  if (squareMeters == null || squareMeters < 1 || squareMeters > 10000) errors.push("Square meters are outside the allowed range");
  if (rooms == null || rooms < 0 || rooms > 50) errors.push("Rooms are outside the allowed range");
  if (bathrooms == null || bathrooms < 0 || bathrooms > 50) errors.push("Bathrooms are outside the allowed range");
  if (floor != null && floor < 0) errors.push("Floor must be 0 or greater");
  if (totalFloors != null && totalFloors < 0) errors.push("Total floors must be 0 or greater");
  if (googleMapsUrl && !isHttpsUrl(googleMapsUrl)) errors.push("Google Maps URL must be HTTPS");
  if (categoryId && !uuidPattern.test(categoryId)) errors.push("Category is invalid");
  if (photos.length !== (Array.isArray(body.photos) ? body.photos.length : 0)) errors.push("Each photo URL must be HTTPS");

  return {
    errors,
    payload: {
      title,
      description,
      type,
      location,
      address,
      square_meters: squareMeters,
      rooms,
      bathrooms,
      floor,
      total_floors: totalFloors,
      price_original: priceOriginal,
      price_discounted: priceDiscounted,
      amenities: Array.isArray(body.amenities) ? body.amenities.filter((item) => typeof item === "string").slice(0, 50) : [],
      photos,
      google_maps_url: googleMapsUrl || null,
      is_featured: body.is_featured === true,
      status,
      category_id: categoryId || null,
      created_by: userId,
    },
  };
}

function errResp(message: string, status: number) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

async function requireAdminOrEditor(req: Request) {
  const authHeader = req.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return { error: errResp("Unauthorized", 401) };
  }
  const serviceClient = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  );
  const token = authHeader.replace("Bearer ", "");
  const { data: { user } } = await serviceClient.auth.getUser(token);
  if (!user) {
    return { error: errResp("Unauthorized", 401) };
  }
  const { data: roleRow } = await serviceClient
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id)
    .maybeSingle();
  const isAdmin = roleRow?.role === "admin";
  const isEditor = roleRow?.role === "editor";
  if (!isAdmin && !isEditor) {
    return { error: errResp("Forbidden: admin or editor required", 403) };
  }
  return { serviceClient, userId: user.id, isAdmin };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  const json = (data: object, status: number) =>
    new Response(JSON.stringify(data), {
      status,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  try {
    const auth = await requireAdminOrEditor(req);
    if (auth.error) return auth.error;
    const { serviceClient, userId, isAdmin } = auth;

    const body = (await req.json().catch(() => ({}))) as {
      action?: "create" | "update" | "delete";
      id?: string;
      [k: string]: unknown;
    };
    const action = body.action ?? "create";

    // delete – admin only (soft delete: set deleted_at)
    if (action === "delete") {
      if (!isAdmin) {
        return json({ error: "Forbidden: admin only for delete" }, 403);
      }
      const id = body.id;
      if (!id) return json({ error: "Property id is required" }, 400);
      const now = new Date().toISOString();
      const { error } = await serviceClient
        .from("properties")
        .update({ deleted_at: now, updated_at: now })
        .eq("id", id);
      if (error) return json({ error: error.message }, 400);
      return json({ success: true, id }, 200);
    }

    // update
    if (action === "update") {
      const id = body.id;
      if (typeof id !== "string" || !uuidPattern.test(id)) return json({ error: "Property id is required" }, 400);
      const validation = validatePropertyPayload(body, userId);
      if (validation.errors.length) return json({ error: validation.errors[0] }, 400);
      const payload = {
        ...validation.payload,
        updated_at: new Date().toISOString(),
      };
      const { data, error } = await serviceClient
        .from("properties")
        .update(payload)
        .eq("id", id)
        .select("id")
        .single();
      if (error) return json({ error: error.message }, 400);
      return json({ success: true, property: data }, 200);
    }

    // create
    const validation = validatePropertyPayload(body, userId);
    if (validation.errors.length) return json({ error: validation.errors[0] }, 400);
    const payload = {
      ...validation.payload,
      created_by: userId,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    const { data, error } = await serviceClient
      .from("properties")
      .insert(payload)
      .select("id")
      .single();
    if (error) return json({ error: error.message }, 400);
    return json({ success: true, property: data }, 201);
  } catch (err) {
    return json({ error: (err as Error).message }, 500);
  }
});
