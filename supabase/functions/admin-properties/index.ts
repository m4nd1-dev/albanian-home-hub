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
      if (!id) return json({ error: "Property id is required" }, 400);
      const { id: _id, action: _a, ...updates } = body;
      const payload = {
        ...updates,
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
    const { action: _a, ...rest } = body;
    const payload = {
      ...rest,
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
