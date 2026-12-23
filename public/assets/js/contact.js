/**
 * VDNET Technologies — Contact Page Controller
 * Client-side validation, optional Cloudflare Turnstile widget loading,
 * and real POST submission to the Cloudflare Pages Function (/api/contact).
 * Never fakes success: clearly reports configuration requirements if the
 * Pages Function bindings (D1 / KV / Email) are not yet connected.
 */
document.addEventListener("DOMContentLoaded", () => {
  const cfg = window.VDNET_CONFIG || {};
  const form = document.querySelector("[data-contact-form]");
  const statusBox = document.querySelector("[data-form-status]");
  const submitBtn = document.querySelector("[data-submit-btn]");
  const emailEls = document.querySelectorAll("[data-contact-email]");
  const socialsWrap = document.querySelector("[data-social-links]");

  /* Hydrate configured email, phone, location & socials */
  emailEls.forEach((el) => {
    const addr = cfg.contactEmail || "vasanthofficial2008@gmail.com";
    if (el.tagName === "A") {
      el.href = `mailto:${addr}`;
    }
    el.textContent = addr;
  });
  document.querySelectorAll("[data-contact-phone]").forEach((el) => {
    const phone = cfg.contactPhone || "+91 73586 54720";
    if (el.tagName === "A") {
      el.href = cfg.contactPhoneHref || "tel:+917358654720";
    }
    el.textContent = phone;
  });
  document.querySelectorAll("[data-contact-location]").forEach((el) => {
    el.textContent = cfg.location || "Cuddalore, Tamil Nadu, India";
  });

  if (socialsWrap && Array.isArray(cfg.socials)) {
    const icons = {
      GitHub:
        '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"/></svg>',
      LinkedIn:
        '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z"/></svg>',
      "X / Twitter":
        '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>',
      YouTube:
        '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M23.5 6.2a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.51A3.02 3.02 0 0 0 .5 6.2 31.3 31.3 0 0 0 0 12a31.3 31.3 0 0 0 .5 5.8 3.02 3.02 0 0 0 2.12 2.14c1.88.51 9.38.51 9.38.51s7.5 0 9.38-.51a3.02 3.02 0 0 0 2.12-2.14A31.3 31.3 0 0 0 24 12a31.3 31.3 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.25 3.6-6.25 3.6Z"/></svg>'
    };

    socialsWrap.innerHTML = cfg.socials
      .map((s) => {
        const icon = icons[s.name] || "";
        if (s.url) {
          return `<a class="social-link" href="${s.url}" target="_blank" rel="noopener noreferrer">${icon}<span>${s.label}</span></a>`;
        }
        return `<span class="social-link" style="opacity:0.65;cursor:default;">${icon}<span>${s.label}</span></span>`;
      })
      .join("");
  }

  if (!form) return;

  /* Pre-fill subject from query string (e.g. from product modal) */
  const params = new URLSearchParams(window.location.search);
  const subjectParam = params.get("subject");
  if (subjectParam && form.elements.subject) {
    form.elements.subject.value = subjectParam;
  }

  /* Optional Cloudflare Turnstile rendering */
  const turnstileMount = document.querySelector("[data-turnstile-mount]");
  if (turnstileMount && cfg.turnstileSiteKey) {
    const widget = document.createElement("div");
    widget.className = "cf-turnstile";
    widget.setAttribute("data-sitekey", cfg.turnstileSiteKey);
    widget.setAttribute(
      "data-theme",
      document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark"
    );
    turnstileMount.appendChild(widget);

    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js";
    script.async = true;
    script.defer = true;
    document.head.appendChild(script);
  }

  function showStatus(type, message) {
    if (!statusBox) return;
    statusBox.hidden = false;
    statusBox.className = `form-status form-status--${type}`;
    statusBox.textContent = message;
  }

  function clearInvalid() {
    form.querySelectorAll("[aria-invalid]").forEach((el) => el.removeAttribute("aria-invalid"));
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearInvalid();

    const name = form.elements.name.value.trim();
    const email = form.elements.email.value.trim();
    const company = form.elements.company?.value.trim() || "";
    const topic = form.elements.topic?.value || "General Inquiry";
    const subject = form.elements.subject?.value.trim() || "";
    const message = form.elements.message.value.trim();
    const website = form.elements.website?.value || ""; // honeypot
    const turnstileToken =
      form.querySelector('input[name="cf-turnstile-response"]')?.value || "";

    if (name.length < 2) {
      form.elements.name.setAttribute("aria-invalid", "true");
      form.elements.name.focus();
      showStatus("error", "Please enter your name (at least 2 characters).");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      form.elements.email.setAttribute("aria-invalid", "true");
      form.elements.email.focus();
      showStatus("error", "Please enter a valid email address.");
      return;
    }

    if (message.length < 15) {
      form.elements.message.setAttribute("aria-invalid", "true");
      form.elements.message.focus();
      showStatus("error", "Please write a brief message (at least 15 characters).");
      return;
    }

    const originalText = submitBtn?.textContent || "Send Message";
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Sending...";
    }
    showStatus("info", "Submitting your message securely via Cloudflare...");

    try {
      const response = await fetch(cfg.contactEndpoint || "/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        body: JSON.stringify({
          name,
          email,
          company,
          topic,
          subject,
          message,
          website,
          turnstileToken
        })
      });

      const contentType = response.headers.get("content-type") || "";
      const data = contentType.includes("application/json") ? await response.json() : null;

      if (response.ok && data?.ok) {
        form.reset();
        if (window.turnstile && typeof window.turnstile.reset === "function") {
          window.turnstile.reset();
        }
        showStatus(
          "success",
          data.message || "Thank you. Your inquiry has been received and stored securely."
        );
      } else if (response.status === 503) {
        showStatus(
          "info",
          data?.message ||
            "The Cloudflare Pages contact endpoint is deployed, but storage/email bindings (D1, KV, or Send Email) have not been configured yet. See README.md to activate live delivery."
        );
      } else if (response.status === 404 || response.status === 405) {
        showStatus(
          "info",
          "The serverless endpoint (/api/contact) is not active in this static preview. Deploy to Cloudflare Pages with the included functions/api/contact.js handler and bindings to enable live submissions."
        );
      } else {
        showStatus(
          "error",
          data?.message || "Could not submit your message right now. Please check your details and try again."
        );
      }
    } catch (_) {
      showStatus(
        "error",
        "Unable to reach /api/contact. When previewing locally as static files, Cloudflare Pages Functions are inactive — deploy to Cloudflare Pages or run via Wrangler Pages dev."
      );
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
      }
    }
  });
});
