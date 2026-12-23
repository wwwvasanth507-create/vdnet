/**
 * VDNET Technologies — Cloudflare Pages Function
 * Route: POST /api/contact
 *
 * Runs strictly inside the Cloudflare ecosystem (no external backends):
 * - Validates and sanitizes incoming contact submissions
 * - Honeypot bot check
 * - Optional Cloudflare Turnstile verification (env.TURNSTILE_SECRET_KEY)
 * - Stores submissions in Cloudflare D1 (env.CONTACT_DB) and/or KV (env.CONTACT_KV)
 * - Optional email delivery via Cloudflare send_email binding (env.SEND_EMAIL)
 * - Never fakes success: returns HTTP 503 if no storage/delivery binding is set.
 */

const JSON_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store"
};

const MAX_BODY_BYTES = 16 * 1024;

function json(status, payload) {
  return new Response(JSON.stringify(payload), { status, headers: JSON_HEADERS });
}

function cleanText(value, maxLen) {
  return String(value ?? "")
    .replace(/\r\n/g, "\n")
    .trim()
    .slice(0, maxLen);
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 254;
}

async function verifyTurnstile(secret, token, remoteIp) {
  const formData = new FormData();
  formData.append("secret", secret);
  formData.append("response", token);
  if (remoteIp) formData.append("remoteip", remoteIp);

  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    body: formData
  });

  if (!res.ok) return false;
  const result = await res.json();
  return Boolean(result && result.success);
}

export async function onRequestPost(context) {
  const { request, env } = context;

  const contentType = request.headers.get("content-type") || "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return json(415, {
      ok: false,
      message: "Unsupported media type. Please submit JSON data."
    });
  }

  const declaredLen = Number(request.headers.get("content-length") || "0");
  if (declaredLen > MAX_BODY_BYTES) {
    return json(413, { ok: false, message: "Request payload is too large." });
  }

  let rawBody;
  try {
    rawBody = await request.text();
  } catch {
    return json(400, { ok: false, message: "Could not read request body." });
  }

  if (rawBody.length > MAX_BODY_BYTES) {
    return json(413, { ok: false, message: "Request payload is too large." });
  }

  let body;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return json(400, { ok: false, message: "Invalid JSON payload." });
  }

  // Honeypot trap: silently succeed for bots that fill the hidden field
  if (body.website && String(body.website).trim() !== "") {
    return json(200, { ok: true, message: "Thank you. Your inquiry has been received." });
  }

  const name = cleanText(body.name, 120);
  const email = cleanText(body.email, 254).toLowerCase();
  const company = cleanText(body.company, 140);
  const topic = cleanText(body.topic || "General Inquiry", 80);
  const subject = cleanText(body.subject, 160);
  const message = cleanText(body.message, 4000);
  const turnstileToken = cleanText(body.turnstileToken, 2048);

  if (name.length < 2) {
    return json(400, { ok: false, message: "Please enter your name (at least 2 characters)." });
  }
  if (!isValidEmail(email)) {
    return json(400, { ok: false, message: "Please provide a valid email address." });
  }
  if (message.length < 15) {
    return json(400, { ok: false, message: "Please enter a message of at least 15 characters." });
  }

  // Optional Cloudflare Turnstile verification
  if (env.TURNSTILE_SECRET_KEY) {
    if (!turnstileToken) {
      return json(400, {
        ok: false,
        message: "Please complete the Turnstile verification challenge."
      });
    }
    const clientIp = request.headers.get("CF-Connecting-IP") || "";
    const passed = await verifyTurnstile(env.TURNSTILE_SECRET_KEY, turnstileToken, clientIp);
    if (!passed) {
      return json(403, {
        ok: false,
        message: "Turnstile verification failed. Please retry and submit again."
      });
    }
  }

  const hasD1 = Boolean(env.CONTACT_DB && typeof env.CONTACT_DB.prepare === "function");
  const hasKV = Boolean(env.CONTACT_KV && typeof env.CONTACT_KV.put === "function");
  const hasEmail = Boolean(
    env.SEND_EMAIL && typeof env.SEND_EMAIL.send === "function" && env.CONTACT_TO_EMAIL
  );

  // Refuse to fake submission success when no Cloudflare binding is connected
  if (!hasD1 && !hasKV && !hasEmail) {
    return json(503, {
      ok: false,
      code: "BINDINGS_NOT_CONFIGURED",
      message:
        "Contact endpoint is live, but no Cloudflare storage or email binding (CONTACT_DB, CONTACT_KV, or SEND_EMAIL) is configured yet. Follow README.md to enable live delivery."
    });
  }

  const record = {
    id: crypto.randomUUID(),
    name,
    email,
    company,
    topic,
    subject,
    message,
    country: request.cf?.country || "UNKNOWN",
    created_at: new Date().toISOString()
  };

  let persisted = false;
  const errors = [];

  if (hasD1) {
    try {
      await env.CONTACT_DB.prepare(
        `INSERT INTO contact_submissions (id, name, email, company, topic, subject, message, country, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
        .bind(
          record.id,
          record.name,
          record.email,
          record.company,
          record.topic,
          record.subject,
          record.message,
          record.country,
          record.created_at
        )
        .run();
      persisted = true;
    } catch (err) {
      errors.push(`D1: ${err?.message || "write failed"}`);
    }
  }

  if (hasKV) {
    try {
      await env.CONTACT_KV.put(`contact:${record.created_at}:${record.id}`, JSON.stringify(record));
      persisted = true;
    } catch (err) {
      errors.push(`KV: ${err?.message || "write failed"}`);
    }
  }

  if (hasEmail) {
    try {
      const emailBody = [
        `New inquiry submitted on VDNET Technologies website`,
        `--------------------------------------------------`,
        `Reference: ${record.id}`,
        `Name:      ${record.name}`,
        `Email:     ${record.email}`,
        `Company:   ${record.company || "—"}`,
        `Topic:     ${record.topic}`,
        `Subject:   ${record.subject || "—"}`,
        `Country:   ${record.country}`,
        `Submitted: ${record.created_at}`,
        ``,
        `Message:`,
        record.message
      ].join("\n");

      await env.SEND_EMAIL.send({
        to: env.CONTACT_TO_EMAIL,
        from: env.CONTACT_FROM_EMAIL || env.CONTACT_TO_EMAIL,
        subject: `[VDNET Contact] ${record.subject || record.topic} — ${record.name}`,
        content: [{ type: "text/plain", value: emailBody }]
      });
      persisted = true;
    } catch (err) {
      errors.push(`Email: ${err?.message || "send failed"}`);
    }
  }

  if (!persisted) {
    console.error("Contact submission failed across configured bindings:", errors);
    return json(500, {
      ok: false,
      message: "We could not store your message right now. Please try again shortly."
    });
  }

  return json(200, {
    ok: true,
    reference: record.id,
    message: "Thank you. Your inquiry has been received and stored securely."
  });
}

export async function onRequest() {
  return json(405, { ok: false, message: "Method not allowed. Use POST." });
}
