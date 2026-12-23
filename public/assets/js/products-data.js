/**
 * VDNET Technologies — Central Product Directory Data
 * --------------------------------------------------------------------------
 * Add future VDNET products by appending a new object to this array.
 * Every product renders automatically on the Products page and featured
 * products appear on the Home page.
 */
window.VDNET_PRODUCTS = [
  {
    id: "vkshop",
    name: "VKShop",
    logo: "/assets/img/logos/vkshop.svg",
    category: "E-Commerce",
    status: "Live",
    statusKey: "live",
    featured: true,
    shortDescription:
      "VDNET Technologies' live digital storefront and commerce platform built for fast browsing, clean catalog organization, and scalable retail experiences.",
    description:
      "VKShop is VDNET Technologies' flagship e-commerce product focused on delivering lightweight, responsive shopping experiences. Designed for fast loading across everyday devices, it runs on Cloudflare's edge infrastructure for reliable global access.",
    features: [
      "Live storefront hosted on Cloudflare Workers",
      "Responsive mobile-first shopping layout",
      "Structured product catalog and browsing experience",
      "Fast edge-delivered static and dynamic pages",
      "Built for continued feature and catalog expansion"
    ],
    techFocus: ["E-Commerce", "Web Standards", "Cloudflare Workers", "Responsive UI"],
    websiteUrl: "https://home.vkshop.workers.dev",
    websiteLabel: "Visit VKShop"
  },
  {
    id: "lumina",
    name: "Lumina",
    logo: "/assets/img/logos/lumina.svg",
    category: "Streaming & Entertainment",
    status: "Live",
    statusKey: "live",
    featured: true,
    shortDescription:
      "An OTT-style digital streaming and entertainment platform built for smooth discovery and cinematic viewing across devices.",
    description:
      "Lumina is VDNET Technologies' entertainment and streaming web platform designed to deliver a sleek, modern OTT-style browsing and playback experience inspired by leading streaming services, running on Cloudflare's edge network.",
    features: [
      "Live OTT-style streaming interface on Cloudflare Workers",
      "Cinematic content browsing and discovery layout",
      "Responsive viewing experience across mobile and desktop",
      "Fast edge-delivered navigation and assets",
      "Minimalist dark-first entertainment UI"
    ],
    techFocus: ["OTT Streaming", "Media UI", "Cloudflare Workers", "Responsive Web"],
    websiteUrl: "https://vk.720725115113.workers.dev/",
    websiteLabel: "Visit Lumina"
  }
];
