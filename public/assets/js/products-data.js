/**
 * VDNET Technologies — Central Product Directory Data
 * --------------------------------------------------------------------------
 * Add future VDNET products by appending a new object to this array.
 * Every product renders automatically on the Products page and featured
 * products appear on the Home page.
 *
 * IMPORTANT: Only include verified statuses, URLs, and capabilities.
 * Leave `websiteUrl` empty ("") when a product site is not yet publicly live.
 */
window.VDNET_PRODUCTS = [
  {
    id: "vkshop",
    name: "VKShop",
    logo: "/assets/img/logos/vkshop.svg",
    category: "E-Commerce",
    status: "In Development",
    statusKey: "development",
    featured: true,
    shortDescription:
      "A modern digital storefront and commerce platform designed for fast browsing, clean catalog organization, and scalable retail experiences.",
    description:
      "VKShop is VDNET Technologies' dedicated e-commerce product track focused on delivering lightweight, responsive shopping experiences. It is architected to simplify product discovery, inventory presentation, and future payment workflow integration.",
    features: [
      "Responsive mobile-first storefront layout",
      "Structured product catalog and category browsing",
      "Lightweight static-first front-end architecture",
      "Modular design ready for future checkout integrations",
      "SEO-friendly product page structure"
    ],
    techFocus: ["HTML5", "CSS3", "JavaScript", "Edge Hosting"],
    websiteUrl: "",
    websiteLabel: "Website Coming Soon"
  },
  {
    id: "jalra",
    name: "Jalra",
    logo: "/assets/img/logos/jalra.svg",
    category: "Audio & Media",
    status: "In Development",
    statusKey: "development",
    featured: true,
    shortDescription:
      "A digital audio and media experience crafted around clarity, minimalism, and responsive playback across everyday devices.",
    description:
      "Jalra explores modern web and mobile media playback with a clean, distraction-free interface. Its design prioritizes fast load times, intuitive controls, and accessible navigation for listeners on any screen size.",
    features: [
      "Clean, low-clutter media interface",
      "Adaptive layout for mobile and desktop screens",
      "Keyboard-friendly playback controls",
      "Theme-aware dark and light presentation",
      "Built for future playlist and catalog expansion"
    ],
    techFocus: ["Web Audio", "Progressive UI", "Responsive CSS", "Cloudflare Pages"],
    websiteUrl: "",
    websiteLabel: "Website Coming Soon"
  },
  {
    id: "campusplayer",
    name: "CampusPlayer",
    logo: "/assets/img/logos/campusplayer.svg",
    category: "Education & Media",
    status: "In Development",
    statusKey: "development",
    featured: true,
    shortDescription:
      "A streamlined media and learning playback hub designed to organize campus-focused digital content cleanly in one place.",
    description:
      "CampusPlayer brings structured navigation and smooth media viewing together for educational and campus environments. It emphasizes simplicity, fast accessibility on varied network speeds, and a scalable modular structure.",
    features: [
      "Organized media and learning channel layout",
      "Fast page transitions suited for varied connections",
      "Accessible typography and focus navigation",
      "Responsive experience across phones, tablets, and laptops",
      "Extensible directory architecture for growing content libraries"
    ],
    techFocus: ["HTML5 Media", "Modular JS", "Accessibility", "Edge Caching"],
    websiteUrl: "",
    websiteLabel: "Website Coming Soon"
  },
  {
    id: "kuttychat",
    name: "Kutty Chat",
    logo: "/assets/img/logos/kuttychat.svg",
    category: "Communication",
    status: "Planned",
    statusKey: "planned",
    featured: true,
    shortDescription:
      "A lightweight, minimalist communication product concept centered on fast conversations and clean, uncluttered messaging UI.",
    description:
      "Kutty Chat represents VDNET Technologies' communication track — focused on building an approachable, fast, and thoughtfully designed messaging experience with privacy-conscious engineering from the ground up.",
    features: [
      "Minimalist conversation-first interface concept",
      "Responsive mobile-ready messaging layout",
      "Privacy-conscious architectural planning",
      "Designed for low-overhead edge-friendly delivery",
      "Dark and light mode visual comfort"
    ],
    techFocus: ["Cloudflare Ecosystem", "Web Standards", "UI Systems"],
    websiteUrl: "",
    websiteLabel: "Website Coming Soon"
  },
  {
    id: "future-products",
    name: "Future VDNET Products",
    logo: "/assets/img/logos/future-lab.svg",
    category: "Research & AI",
    status: "Concept",
    statusKey: "concept",
    featured: false,
    shortDescription:
      "An open product track reserved for upcoming AI tools, automation utilities, developer platforms, and digital products.",
    description:
      "VDNET Technologies is structured as a multi-product technology company. This directory slot reserves space for upcoming internal initiatives across artificial intelligence, automation workflows, cloud tooling, and focused web applications.",
    features: [
      "Modular directory ready for instant product additions",
      "Shared VDNET design language and quality standards",
      "Static-first deployment compatibility on Cloudflare Pages",
      "Independent product branding and dedicated web links",
      "Open for technology partnerships and custom builds"
    ],
    techFocus: ["AI / ML", "Automation", "Cloud Architecture", "Developer Tools"],
    websiteUrl: "/contact/",
    websiteLabel: "Discuss an Idea"
  }
];
