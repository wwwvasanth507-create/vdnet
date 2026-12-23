/**
 * VDNET Technologies — Product Directory Controller
 * Live category filter, search query, URL hash deep-linking & accessible modal.
 */
document.addEventListener("DOMContentLoaded", () => {
  const grid = document.querySelector("[data-products-grid]");
  const filterWrap = document.querySelector("[data-category-filters]");
  const searchInput = document.querySelector("[data-product-search]");
  const countEl = document.querySelector("[data-product-count]");
  const backdrop = document.querySelector("[data-product-modal]");

  if (!grid || !Array.isArray(window.VDNET_PRODUCTS)) return;

  const products = window.VDNET_PRODUCTS;
  const categories = ["All", ...new Set(products.map((p) => p.category))];
  let activeCategory = "All";
  let searchQuery = "";
  let lastFocused = null;

  const escape = (str) =>
    String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  /* Render category pills */
  if (filterWrap) {
    filterWrap.innerHTML = categories
      .map(
        (cat) => `
      <button type="button" class="filter-pill${cat === activeCategory ? " is-active" : ""}" data-category="${escape(cat)}" aria-pressed="${cat === activeCategory}">
        ${escape(cat)}
      </button>`
      )
      .join("");

    filterWrap.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-category]");
      if (!btn) return;
      activeCategory = btn.dataset.category;
      filterWrap.querySelectorAll(".filter-pill").forEach((pill) => {
        const active = pill.dataset.category === activeCategory;
        pill.classList.toggle("is-active", active);
        pill.setAttribute("aria-pressed", String(active));
      });
      render();
    });
  }

  /* Search input */
  if (searchInput) {
    searchInput.addEventListener("input", () => {
      searchQuery = searchInput.value.trim().toLowerCase();
      render();
    });
  }

  function getFiltered() {
    return products.filter((p) => {
      const catMatch = activeCategory === "All" || p.category === activeCategory;
      if (!catMatch) return false;
      if (!searchQuery) return true;
      const haystack = [
        p.name,
        p.category,
        p.status,
        p.shortDescription,
        p.description,
        ...(p.features || []),
        ...(p.techFocus || [])
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(searchQuery);
    });
  }

  function render() {
    const items = getFiltered();
    if (countEl) {
      countEl.textContent = `${items.length} ${items.length === 1 ? "product" : "products"} shown`;
    }
    grid.classList.toggle("grid--2", items.length === 2);
    grid.classList.toggle("grid--3", items.length !== 2);
    grid.style.gridTemplateColumns = items.length === 1 ? "minmax(0, 680px)" : "";

    if (!items.length) {
      grid.innerHTML = `
        <div class="empty-state">
          <h3 class="card__title">No matching products found</h3>
          <p class="card__text">Try clearing your search or selecting another category filter.</p>
          <button type="button" class="btn btn--secondary btn--sm" data-reset-filters>Reset filters</button>
        </div>`;
      return;
    }

    grid.innerHTML = items
      .map((p) => {
        const isExternal = p.websiteUrl && /^https?:\/\//i.test(p.websiteUrl);
        const linkHtml = p.websiteUrl
          ? `<a class="btn btn--secondary btn--sm" href="${escape(p.websiteUrl)}"${
              isExternal ? ' target="_blank" rel="noopener noreferrer"' : ""
            }>${escape(p.websiteLabel || "Visit Website")}</a>`
          : `<span class="form-hint" style="font-family:var(--font-mono);font-size:0.72rem;">${escape(
              p.websiteLabel || "Coming Soon"
            )}</span>`;

        return `
        <article class="card card--media card-tilt" id="${escape(p.id)}">
          ${
            p.coverImage
              ? `<div class="card__media-wrap"><img class="card__media-img" src="${escape(p.coverImage)}" alt="${escape(p.name)} showcase" loading="lazy" decoding="async"></div>`
              : ""
          }
          <div class="card__media-body">
            <div class="product-card__head">
              <img class="product-card__logo" src="${escape(p.logo)}" alt="${escape(p.name)} logo" width="52" height="52" loading="lazy" decoding="async">
              <span class="badge badge--dot badge--${escape(p.statusKey)}">${escape(p.status)}</span>
            </div>
            <div>
              <div class="product-card__category">${escape(p.category)}</div>
              <h2 class="card__title" style="margin-top:0.25rem;">${escape(p.name)}</h2>
            </div>
            <p class="card__text">${escape(p.shortDescription)}</p>
            <ul class="card__list">
              ${(p.features || [])
                .slice(0, 3)
                .map((f) => `<li>${escape(f)}</li>`)
                .join("")}
            </ul>
            <div class="chip-row" aria-label="Technology focus">
              ${(p.techFocus || []).map((t) => `<span class="chip">${escape(t)}</span>`).join("")}
            </div>
            <div class="product-card__actions">
              <button type="button" class="btn btn--primary btn--sm" data-open-product="${escape(p.id)}">
                View Details
              </button>
              ${linkHtml}
            </div>
          </div>
        </article>`;
      })
      .join("");
  }

  /* Grid button delegation */
  grid.addEventListener("click", (e) => {
    const resetBtn = e.target.closest("[data-reset-filters]");
    if (resetBtn) {
      activeCategory = "All";
      searchQuery = "";
      if (searchInput) searchInput.value = "";
      if (filterWrap) {
        filterWrap.querySelectorAll(".filter-pill").forEach((pill) => {
          const active = pill.dataset.category === "All";
          pill.classList.toggle("is-active", active);
          pill.setAttribute("aria-pressed", String(active));
        });
      }
      render();
      return;
    }

    const openBtn = e.target.closest("[data-open-product]");
    if (openBtn) {
      const product = products.find((p) => p.id === openBtn.dataset.openProduct);
      if (product) openModal(product, openBtn);
    }
  });

  /* Accessible Product Detail Modal */
  function openModal(product, trigger) {
    if (!backdrop) return;
    lastFocused = trigger || document.activeElement;

    const modalBody = backdrop.querySelector("[data-modal-content]");
    if (modalBody) {
      const isExternal = product.websiteUrl && /^https?:\/\//i.test(product.websiteUrl);
      const cta = product.websiteUrl
        ? `<a class="btn btn--primary" href="${escape(product.websiteUrl)}"${
            isExternal ? ' target="_blank" rel="noopener noreferrer"' : ""
          }>${escape(product.websiteLabel || "Visit Product Website")}</a>`
        : `<button type="button" class="btn btn--secondary" disabled>${escape(
            product.websiteLabel || "Product Website Pending"
          )}</button>`;

      modalBody.innerHTML = `
        ${
          product.coverImage
            ? `<img class="modal__cover" src="${escape(product.coverImage)}" alt="${escape(product.name)} showcase" loading="lazy">`
            : ""
        }
        <div class="modal__header">
          <img class="modal__logo" src="${escape(product.logo)}" alt="${escape(product.name)} logo" width="64" height="64">
          <div>
            <div style="display:flex;align-items:center;gap:0.55rem;flex-wrap:wrap;margin-bottom:0.35rem;">
              <span class="product-card__category">${escape(product.category)}</span>
              <span class="badge badge--dot badge--${escape(product.statusKey)}">${escape(product.status)}</span>
            </div>
            <h2 id="product-modal-title" style="font-size:1.75rem;">${escape(product.name)}</h2>
          </div>
        </div>
        <p class="lead" style="font-size:1rem;">${escape(product.description)}</p>
        <div class="modal__section">
          <div class="modal__label">Capabilities</div>
          <ul class="card__list">
            ${(product.features || []).map((f) => `<li>${escape(f)}</li>`).join("")}
          </ul>
        </div>
        <div class="modal__section">
          <div class="modal__label">Technology Focus</div>
          <div class="chip-row">
            ${(product.techFocus || []).map((t) => `<span class="chip">${escape(t)}</span>`).join("")}
          </div>
        </div>
        <div class="modal__footer">
          ${cta}
          <a class="btn btn--secondary" href="/contact/?subject=${encodeURIComponent(product.name + " Inquiry")}">
            Ask About ${escape(product.name)}
          </a>
        </div>`;
    }

    backdrop.classList.add("is-open");
    backdrop.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    const closeBtn = backdrop.querySelector("[data-modal-close]");
    closeBtn?.focus();
    history.replaceState(null, "", `#${product.id}`);
  }

  function closeModal() {
    if (!backdrop) return;
    backdrop.classList.remove("is-open");
    backdrop.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus();
    }
    if (window.location.hash) {
      history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  }

  if (backdrop) {
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop || e.target.closest("[data-modal-close]")) {
        closeModal();
      }
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && backdrop.classList.contains("is-open")) {
        closeModal();
      }
    });
  }

  render();

  /* Auto-open product modal when linked via URL hash (e.g. /products/#vkshop) */
  if (window.location.hash) {
    const targetId = decodeURIComponent(window.location.hash.slice(1));
    const found = products.find((p) => p.id === targetId);
    if (found) {
      setTimeout(() => openModal(found, document.getElementById(targetId)), 120);
    }
  }
});
