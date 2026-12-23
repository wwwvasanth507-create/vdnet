/**
 * VDNET Technologies — Core UI Interactions
 * Navigation, scroll header, mobile drawer, scroll reveals, spotlight cards,
 * hero constellation canvas, featured products & announcements hydration.
 */
document.addEventListener("DOMContentLoaded", () => {
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Header scroll state ---------- */
  const header = document.querySelector(".site-header");
  if (header) {
    const updateHeader = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 18);
    };
    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });
  }

  /* ---------- Mobile drawer ---------- */
  const menuToggle = document.querySelector("[data-menu-toggle]");
  const drawer = document.querySelector("[data-mobile-drawer]");
  if (menuToggle && drawer) {
    const setDrawerOpen = (open) => {
      drawer.classList.toggle("is-open", open);
      drawer.setAttribute("aria-hidden", String(!open));
      menuToggle.setAttribute("aria-expanded", String(open));
      menuToggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
      document.body.classList.toggle("nav-open", open);
      const iconOpen = menuToggle.querySelector(".icon-menu");
      const iconClose = menuToggle.querySelector(".icon-close");
      if (iconOpen && iconClose) {
        iconOpen.style.display = open ? "none" : "block";
        iconClose.style.display = open ? "block" : "none";
      }
    };

    menuToggle.addEventListener("click", () => {
      setDrawerOpen(!drawer.classList.contains("is-open"));
    });

    drawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setDrawerOpen(false));
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && drawer.classList.contains("is-open")) {
        setDrawerOpen(false);
        menuToggle.focus();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 960 && drawer.classList.contains("is-open")) {
        setDrawerOpen(false);
      }
    });
  }

  /* ---------- Footer copyright year ---------- */
  document.querySelectorAll("[data-year]").forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });

  /* ---------- Spotlight hover effect on cards ---------- */
  if (!prefersReducedMotion) {
    document.addEventListener("pointermove", (e) => {
      const card = e.target.closest?.(".card");
      if (!card) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      card.style.setProperty("--my", `${e.clientY - rect.top}px`);
    });
  }

  /* ---------- Scroll Reveal Observer ---------- */
  const revealEls = document.querySelectorAll(".reveal");
  if (revealEls.length) {
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      revealEls.forEach((el) => el.classList.add("is-visible"));
    } else {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
      );
      revealEls.forEach((el) => observer.observe(el));
    }
  }

  /* ---------- Hydrate Featured Products on Home ---------- */
  const featuredContainer = document.querySelector("[data-featured-products]");
  if (featuredContainer && Array.isArray(window.VDNET_PRODUCTS)) {
    const featured = window.VDNET_PRODUCTS.filter((p) => p.featured).slice(0, 4);
    if (featured.length === 2) {
      featuredContainer.classList.remove("grid--4");
      featuredContainer.classList.add("grid--2");
    }
    if (featured.length === 1) {
      const p = featured[0];
      const isExternal = p.websiteUrl && /^https?:\/\//i.test(p.websiteUrl);
      featuredContainer.style.gridTemplateColumns = "1fr";
      featuredContainer.innerHTML = `
      <article class="card reveal" style="padding:clamp(1.75rem,3.5vw,2.5rem);">
        <div style="display:flex;flex-wrap:wrap;align-items:flex-start;justify-content:space-between;gap:2rem;">
          <div style="display:flex;flex-direction:column;gap:1.1rem;max-width:40rem;">
            <div style="display:flex;align-items:center;gap:1rem;flex-wrap:wrap;">
              <img class="product-card__logo" src="${escapeHtml(p.logo)}" alt="${escapeHtml(p.name)} logo" width="56" height="56" loading="lazy" decoding="async">
              <div>
                <div class="product-card__category">${escapeHtml(p.category)}</div>
                <h3 class="card__title" style="font-size:1.65rem;margin-top:0.15rem;">${escapeHtml(p.name)}</h3>
              </div>
              <span class="badge badge--dot badge--${escapeHtml(p.statusKey)}">${escapeHtml(p.status)}</span>
            </div>
            <p class="card__text" style="font-size:1rem;">${escapeHtml(p.description || p.shortDescription)}</p>
            <div class="chip-row" aria-label="Technology focus">
              ${(p.techFocus || []).map((t) => `<span class="chip">${escapeHtml(t)}</span>`).join("")}
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:0.75rem;margin-top:0.25rem;">
              ${
                p.websiteUrl
                  ? `<a class="btn btn--primary" href="${escapeHtml(p.websiteUrl)}"${
                      isExternal ? ' target="_blank" rel="noopener noreferrer"' : ""
                    }>${escapeHtml(p.websiteLabel || "Visit Website")} <svg class="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>`
                  : ""
              }
              <a class="btn btn--secondary" href="/products/#${encodeURIComponent(p.id)}">View Details</a>
            </div>
          </div>
          <div style="min-width:240px;flex:0 1 320px;padding:1.25rem;border-radius:var(--radius-md);border:1px solid var(--border-subtle);background:var(--bg-elevated);">
            <div class="modal__label" style="margin-bottom:0.75rem;">Key Highlights</div>
            <ul class="card__list">
              ${(p.features || []).slice(0, 4).map((f) => `<li>${escapeHtml(f)}</li>`).join("")}
            </ul>
          </div>
        </div>
      </article>`;
    } else {
      featuredContainer.innerHTML = featured
        .map(
          (p, idx) => `
      <article class="card reveal reveal-delay-${(idx % 4) + 1}">
        <div class="product-card__head">
          <img class="product-card__logo" src="${p.logo}" alt="${escapeHtml(p.name)} logo" width="52" height="52" loading="lazy" decoding="async">
          <span class="badge badge--dot badge--${escapeHtml(p.statusKey)}">${escapeHtml(p.status)}</span>
        </div>
        <div>
          <div class="product-card__category">${escapeHtml(p.category)}</div>
          <h3 class="card__title" style="margin-top:0.25rem;">${escapeHtml(p.name)}</h3>
        </div>
        <p class="card__text">${escapeHtml(p.shortDescription)}</p>
        <div class="product-card__actions">
          ${
            p.websiteUrl
              ? `<a class="btn btn--primary btn--sm" href="${escapeHtml(p.websiteUrl)}"${
                  /^https?:\/\//i.test(p.websiteUrl) ? ' target="_blank" rel="noopener noreferrer"' : ""
                }>${escapeHtml(p.websiteLabel || "Visit Website")}</a>`
              : ""
          }
          <a class="btn btn--ghost btn--sm" href="/products/#${encodeURIComponent(p.id)}">
            Details
            <svg class="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
          </a>
        </div>
      </article>`
        )
        .join("");
    }

    // Observe dynamically added reveals
    if ("IntersectionObserver" in window && !prefersReducedMotion) {
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.1 }
      );
      featuredContainer.querySelectorAll(".reveal").forEach((el) => obs.observe(el));
    } else {
      featuredContainer.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-visible"));
    }
  }

  /* ---------- Hydrate Announcements on Home ---------- */
  const announcementContainer = document.querySelector("[data-announcements]");
  if (announcementContainer && window.VDNET_CONFIG?.announcements) {
    announcementContainer.innerHTML = window.VDNET_CONFIG.announcements
      .map(
        (item) => `
      <a class="announcement-row" href="${escapeHtml(item.href)}">
        <span class="announcement-row__tag">${escapeHtml(item.tag)}</span>
        <div>
          <div class="announcement-row__title">${escapeHtml(item.title)}</div>
          <div class="announcement-row__desc">${escapeHtml(item.summary)}</div>
        </div>
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:var(--ink-muted);" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
      </a>`
      )
      .join("");
  }

  /* ---------- Lightweight Hero Network Canvas ---------- */
  const canvas = document.getElementById("hero-network");
  if (canvas && !prefersReducedMotion) {
    initHeroNetwork(canvas);
  }
});

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function initHeroNetwork(canvas) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let nodes = [];
  let rafId = 0;
  let isVisible = true;

  const getPalette = () => {
    const light = document.documentElement.getAttribute("data-theme") === "light";
    return light
      ? { dot: "rgba(37, 99, 235, 0.55)", line: "rgba(14, 116, 144, 0.14)" }
      : { dot: "rgba(56, 189, 248, 0.65)", line: "rgba(96, 165, 250, 0.16)" };
  };

  let palette = getPalette();
  window.addEventListener("vdnet:themechange", () => {
    palette = getPalette();
  });

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.max(1, Math.floor(width * dpr));
    canvas.height = Math.max(1, Math.floor(height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = Math.min(46, Math.max(18, Math.floor((width * height) / 28000)));
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.28,
      vy: (Math.random() - 0.5) * 0.28,
      r: 1.4 + Math.random() * 1.4
    }));
  }

  function step() {
    if (!isVisible) return;
    ctx.clearRect(0, 0, width, height);

    const maxDist = 148;
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      a.x += a.vx;
      a.y += a.vy;
      if (a.x < -10 || a.x > width + 10) a.vx *= -1;
      if (a.y < -10 || a.y > height + 10) a.vy *= -1;

      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const dist = Math.hypot(dx, dy);
        if (dist < maxDist) {
          ctx.globalAlpha = 1 - dist / maxDist;
          ctx.strokeStyle = palette.line;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }

    ctx.globalAlpha = 1;
    ctx.fillStyle = palette.dot;
    for (const n of nodes) {
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fill();
    }

    rafId = window.requestAnimationFrame(step);
  }

  resize();
  step();

  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 160);
  });

  document.addEventListener("visibilitychange", () => {
    isVisible = !document.hidden;
    if (isVisible) {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(step);
    } else {
      cancelAnimationFrame(rafId);
    }
  });
}
