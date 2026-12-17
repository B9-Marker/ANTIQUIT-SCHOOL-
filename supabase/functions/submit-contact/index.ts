import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
};

const json = (status: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), { status, headers: cors });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json(405, { error: "method_not_allowed" });

  const secret = Deno.env.get("TURNSTILE_SECRET_KEY");
  const url = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!secret || !url || !serviceKey) {
    return json(503, { error: "contact_service_not_configured" });
  }

  try {
    const raw = await req.text();
    if (raw.length > 8000) return json(413, { error: "request_too_large" });
    const input = JSON.parse(raw);
    const name = String(input?.name || "").trim();
    const email = String(input?.email || "").trim();
    const requestType = String(input?.request_type || "").trim();
    const message = String(input?.message || "").trim();
    const token = String(input?.token || "");
    if (input?.website) return json(200, { ok: true });
    if (name.length < 2 || name.length > 120 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 ||
        requestType.length < 2 || requestType.length > 100 ||
        message.length < 5 || message.length > 5000 ||
        !token || token.length > 2048) {
      return json(400, { error: "invalid_contact_data" });
    }

    const form = new FormData();
    form.set("secret", secret);
    form.set("response", token);
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
    if (ip) form.set("remoteip", ip);
    const verificationResponse = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      { method: "POST", body: form },
    );
    if (!verificationResponse.ok) return json(502, { error: "captcha_verification_unavailable" });
    const verification = await verificationResponse.json();
    if (!verification.success || verification.action !== "contact") {
      return json(403, { error: "captcha_verification_failed" });
    }
    const expectedHost = Deno.env.get("TURNSTILE_EXPECTED_HOSTNAME");
    if (expectedHost && verification.hostname !== expectedHost) {
      return json(403, { error: "captcha_hostname_mismatch" });
    }

    const supabase = createClient(url, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const { error } = await supabase.from("contact_messages").insert({
      name, email, request_type: requestType, message,
    });
    if (error) {
      console.error("contact_messages insert failed", error.code);
      return json(500, { error: "message_storage_failed" });
    }
    return json(200, { ok: true });
  } catch (error) {
    console.error("submit-contact failed", error instanceof Error ? error.message : "unknown");
    return json(400, { error: "invalid_request" });
  }
});
