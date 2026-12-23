/**
 * VDNET Technologies — Central Site Configuration
 * --------------------------------------------------------------------------
 * Update these placeholders once your custom domain, business email,
 * Cloudflare Turnstile site key, and official social handles are ready.
 */
window.VDNET_CONFIG = {
  companyName: "VDNET Technologies",
  tagline: "Connecting Ideas. Creating Technology.",
  // Production custom domain hosted on Cloudflare Pages.
  domain: "https://vdnet.in",
  // Placeholder contact email. Replace with your real business mailbox.
  contactEmail: "contact@vdnet.example",
  contactEmailLabel: "contact@vdnet.example (placeholder — update in config.js)",
  // Cloudflare Pages Function endpoint for contact submissions.
  contactEndpoint: "/api/contact",
  // Optional Cloudflare Turnstile public site key. Leave empty until configured.
  turnstileSiteKey: "",
  // Official social profiles (leave url empty to display as "Coming soon").
  socials: [
    { name: "GitHub", url: "https://github.com/wwwvasanth507-create", label: "GitHub" },
    { name: "LinkedIn", url: "", label: "LinkedIn (Pending)" },
    { name: "X / Twitter", url: "", label: "X (Pending)" },
    { name: "YouTube", url: "", label: "YouTube (Pending)" }
  ],
  // Current announcements shown on the Home page.
  announcements: [
    {
      tag: "Platform",
      title: "VDNET Technologies Corporate Website Launch",
      summary: "Built on a static-first architecture and deployed globally through Cloudflare Pages for reliable, low-latency access.",
      href: "/technology/"
    },
    {
      tag: "Ecosystem",
      title: "Unified Product Directory Now Live",
      summary: "Explore VKShop, Jalra, CampusPlayer, Kutty Chat, and upcoming VDNET product tracks from one central hub.",
      href: "/products/"
    },
    {
      tag: "Infrastructure",
      title: "Edge-Native Engineering Standard",
      summary: "Zero external server dependencies: static edge delivery paired with optional Cloudflare Pages Functions and Turnstile protection.",
      href: "/services/"
    }
  ]
};
