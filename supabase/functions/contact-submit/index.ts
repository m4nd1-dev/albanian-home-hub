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

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phonePattern = /^(?=(?:.*\d){3,})[+\d\s().-]{3,32}$/;
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const trimToMax = (value: unknown, max: number) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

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

    const submission = {
      name: trimToMax(name, 100),
      email: trimToMax(email, 254).toLowerCase(),
      phone: trimToMax(phone, 32),
      message: trimToMax(message, 2_000),
      propertyId: trimToMax(propertyId, 36),
    };

    if (!submission.name || !emailPattern.test(submission.email) || !submission.message) {
      return jsonResp({ error: "Provide a name, valid email, and message." }, 400);
    }
    if (submission.phone && !phonePattern.test(submission.phone)) {
      return jsonResp({ error: "Phone number contains unsupported characters." }, 400);
    }
    if (source === "property_inquiry" && !uuidPattern.test(submission.propertyId)) {
      return jsonResp({ error: "A valid property id is required." }, 400);
    }

    const serviceClient = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const submissionSource = source === "property_inquiry" ? "property_inquiry" : "contact";

    const { error: insertError } = await serviceClient
      .from("contact_submissions")
      .insert({
        name: submission.name,
        email: submission.email,
        phone: submission.phone || null,
        message: submission.message,
        source: submissionSource,
        property_id: submissionSource === "property_inquiry" ? submission.propertyId : null,
      });

    if (insertError) {
      return jsonResp({ error: insertError.message }, 500);
    }

    // Fetch admin contact email from site_settings
    const { data: settingsRow } = await serviceClient
      .from("site_settings")
      .select("value")
      .eq("key", "contact_email")
      .maybeSingle();

    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    const contactEmail =
      typeof settingsRow?.value === "string"
        ? settingsRow.value
        : (settingsRow?.value as { email?: string })?.email ?? null;

    if (resendApiKey && contactEmail) {
      const isPropertyInquiry = submissionSource === "property_inquiry";
      const subject = isPropertyInquiry
        ? `New property inquiry from ${submission.name}`
        : `New contact message from ${submission.name}`;

      const propertyLine =
        isPropertyInquiry && submission.propertyId
          ? `<p><strong>Property:</strong> ${Deno.env.get("SUPABASE_URL")!.replace(".supabase.co", "")}/property/${submission.propertyId}</p>`
          : "";

      const htmlBody = `
        <h2>${subject}</h2>
        <p><strong>Name:</strong> ${escapeHtml(submission.name)}</p>
        <p><strong>Email:</strong> ${escapeHtml(submission.email)}</p>
        ${submission.phone ? `<p><strong>Phone:</strong> ${escapeHtml(submission.phone)}</p>` : ""}
        <p><strong>Message:</strong></p>
        <p>${escapeHtml(submission.message)}</p>
        ${propertyLine}
      `.trim();

      const resendRes = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "APRO Contact Form <onboarding@resend.dev>",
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
