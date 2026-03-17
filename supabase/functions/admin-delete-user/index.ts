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

async function requireAdmin(req: Request) {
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
    .eq("role", "admin")
    .maybeSingle();
  if (!roleRow) {
    return { error: errResp("Forbidden: admin only", 403) };
  }
  return { serviceClient };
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
    const auth = await requireAdmin(req);
    if (auth.error) return auth.error;
    const { serviceClient } = auth;

    const body = await req.json().catch(() => ({}));
    const { role_id, user_id } = body as { role_id?: string; user_id?: string };

    if (role_id) {
      const { error } = await serviceClient.from("user_roles").delete().eq("id", role_id);
      if (error) return json({ error: error.message }, 400);
      return json({ success: true, message: "Role removed" }, 200);
    }

    if (user_id) {
      const { data: roleRow } = await serviceClient
        .from("user_roles")
        .select("id")
        .eq("user_id", user_id)
        .maybeSingle();
      if (!roleRow) return json({ error: "User role not found" }, 404);
      const { error } = await serviceClient.from("user_roles").delete().eq("id", roleRow.id);
      if (error) return json({ error: error.message }, 400);
      // Optionally delete auth user: await serviceClient.auth.admin.deleteUser(user_id);
      return json({ success: true, message: "User role removed" }, 200);
    }

    return json({ error: "Provide role_id or user_id" }, 400);
  } catch (err) {
    return json({ error: (err as Error).message }, 500);
  }
});
