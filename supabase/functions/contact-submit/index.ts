declare const Deno: {
  env: { get(key: string): string | undefined };
  serve: (handler: (req: Request) => Response | Promise<Response>) => void;
};

// @ts-expect-error - ESM URL import; resolved at runtime by Deno
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function jsonResp(data: object, status: number) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return jsonResp({ error: "Method not allowed" }, 405);
  }

  try {
    const body = await req.json();
    const { name, email, phone, message, source, propertyId } = body as {
      name?: string;
      email?: string;
      phone?: string;
      message?: string;
      source?: string;
      propertyId?: string;
    };

    if (!name || !email || !message) {
      return jsonResp(
        { error: "Missing required fields: name, email, message" },
        400
      );
    }

    const serviceClient = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const submissionSource = source === "property_inquiry" ? "property_inquiry" : "contact";

    const { error: insertError } = await serviceClient
      .from("contact_submissions")
      .insert({
        name,
        email,
        phone: phone || null,
        message,
        source: submissionSource,
        property_id: propertyId || null,
      });

    if (insertError) {
      return jsonResp({ error: insertError.message }, 500);
    }

    // Fetch admin contact email from site_settings
    const { data: settingsRow } = await serviceClient
      .from("site_settings")
      .select("value")
      .eq("key", "site")
      .maybeSingle();

    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    const contactEmail =
      typeof settingsRow?.value === "string"
        ? settingsRow.value
        : (settingsRow?.value as { contact_email?: string; email?: string })?.contact_email ??
          (settingsRow?.value as { email?: string })?.email ??
          null;

    if (resendApiKey && contactEmail) {
      const isPropertyInquiry = submissionSource === "property_inquiry";
      const subject = isPropertyInquiry
        ? `New property inquiry from ${name}`
        : `New contact message from ${name}`;

      const siteUrl = Deno.env.get("SITE_URL") ?? Deno.env.get("PUBLIC_SITE_URL");
      const propertyLine =
        isPropertyInquiry && propertyId && siteUrl
          ? `<p><strong>Property:</strong> ${escapeHtml(siteUrl.replace(/\/$/, ""))}/property/${escapeHtml(propertyId)}</p>`
          : "";

      const htmlBody = `
        <h2>${subject}</h2>
        <p><strong>Name:</strong> ${escapeHtml(name)}</p>
        <p><strong>Email:</strong> ${escapeHtml(email)}</p>
        ${phone ? `<p><strong>Phone:</strong> ${escapeHtml(phone)}</p>` : ""}
        <p><strong>Message:</strong></p>
        <p>${escapeHtml(message)}</p>
        ${propertyLine}
      `.trim();

      const resendRes = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "Haven Contact Form <onboarding@resend.dev>",
          to: [contactEmail],
          subject,
          html: htmlBody,
        }),
      });

      if (!resendRes.ok) {
        const errBody = await resendRes.text();
        console.error("Resend API error:", resendRes.status, errBody);
      }
    } else {
      if (!resendApiKey) console.warn("RESEND_API_KEY not set – skipping email");
      if (!contactEmail) console.warn("No contact_email in site_settings – skipping email");
    }

    return jsonResp({ ok: true }, 200);
  } catch (err) {
    return jsonResp({ error: (err as Error).message }, 500);
  }
});

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
