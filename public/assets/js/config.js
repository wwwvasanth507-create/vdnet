/**
 * VDNET Technologies — Central Site Configuration
 * --------------------------------------------------------------------------
 * Update official contact details, social handles, and optional Cloudflare
 * Turnstile site key here.
 */
window.VDNET_CONFIG = {
  companyName: "VDNET Technologies",
  tagline: "Connecting Ideas. Creating Technology.",
  // Production custom domain hosted on Cloudflare.
  domain: "https://vdnet.in",
  // Official contact details displayed on the website.
  contactEmail: "vasanthofficial2008@gmail.com",
  contactEmailLabel: "vasanthofficial2008@gmail.com",
  contactPhone: "+91 73586 54720",
  contactPhoneHref: "tel:+917358654720",
  location: "Cuddalore, Tamil Nadu, India",
  // Serverless contact endpoint (Cloudflare Worker / Pages Function).
  contactEndpoint: "/api/contact",
  // Optional Cloudflare Turnstile public site key. Leave empty until configured.
  turnstileSiteKey: "",
  // Official social profiles (leave url empty to display as pending).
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
      summary: "Built on a static-first architecture and deployed globally through Cloudflare for reliable, low-latency access.",
      href: "/technology/"
    },
    {
      tag: "Products",
      title: "VKShop & Lumina Are Live",
      summary: "Explore our live e-commerce platform (VKShop) and OTT-style streaming platform (Lumina), both powered by Cloudflare.",
      href: "/products/"
    },
    {
      tag: "Infrastructure",
      title: "Edge-Native Engineering Standard",
      summary: "Zero external server dependencies: static edge delivery paired with serverless Cloudflare functions and optional Turnstile protection.",
      href: "/services/"
    }
  ]
};
