/**
 * VDNET Technologies — Theme Controller
 * Persists user preference in localStorage and respects OS color scheme.
 */
(function () {
  const STORAGE_KEY = "vdnet-theme";
  const root = document.documentElement;
  root.classList.add("js");

  function getPreferredTheme() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "light" || saved === "dark") return saved;
    } catch (_) {
      // Ignore storage errors (private browsing / restricted contexts)
    }
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches
      ? "light"
      : "dark";
  }

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute("content", theme === "light" ? "#f8fafc" : "#07080b");
    }
    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      const next = theme === "dark" ? "light" : "dark";
      btn.setAttribute("aria-label", `Switch to ${next} theme`);
      btn.setAttribute("title", `Switch to ${next} theme`);
    });
  }

  applyTheme(getPreferredTheme());

  document.addEventListener("DOMContentLoaded", () => {
    applyTheme(root.getAttribute("data-theme") || "dark");

    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const current = root.getAttribute("data-theme") === "light" ? "light" : "dark";
        const next = current === "dark" ? "light" : "dark";
        applyTheme(next);
        try {
          localStorage.setItem(STORAGE_KEY, next);
        } catch (_) {
          // Ignore storage errors
        }
        window.dispatchEvent(new CustomEvent("vdnet:themechange", { detail: { theme: next } }));
      });
    });

    if (window.matchMedia) {
      const mq = window.matchMedia("(prefers-color-scheme: light)");
      mq.addEventListener?.("change", (e) => {
        try {
          if (localStorage.getItem(STORAGE_KEY)) return;
        } catch (_) {
          return;
        }
        applyTheme(e.matches ? "light" : "dark");
      });
    }
  });
})();
