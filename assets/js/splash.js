/* splash.js: theme switcher for the "under construction" page.
   Loaded in <head> without defer so the saved theme applies before first paint.
   Shares the "theme" localStorage key with theme-toggle.js, so a visitor's
   choice carries over when the full portfolio returns. */
(function () {
  const THEMES = ["mathematics", "fallout", "8bit"];
  const root = document.documentElement;

  // Storage access throws when a browser blocks site data.
  function savedTheme() {
    try { return localStorage.getItem("theme"); } catch { return null; }
  }
  function saveTheme(theme) {
    try { localStorage.setItem("theme", theme); } catch { /* not remembered */ }
  }

  function updatePage(theme) {
    document.querySelectorAll("[data-set-theme]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.setTheme === theme));
    });
    const dir = `assets/favicons/${theme}/${theme}-png/favicon`;
    document.getElementById("icon").href = `${dir}-32-${theme}.png`;
    document.getElementById("apple-touch-icon").href = `${dir}-256-${theme}.png`;
    document.getElementById("meta-theme-color").content =
      getComputedStyle(root).getPropertyValue("--bg").trim();
  }

  const saved = savedTheme();
  if (THEMES.includes(saved)) root.dataset.theme = saved;

  document.addEventListener("DOMContentLoaded", () => {
    updatePage(root.dataset.theme);
    const switcher = document.getElementById("themeSwitcher");
    switcher.hidden = false; // hidden in the HTML because it needs JavaScript
    switcher.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-set-theme]");
      if (!btn) return;
      root.dataset.theme = btn.dataset.setTheme;
      saveTheme(btn.dataset.setTheme);
      updatePage(btn.dataset.setTheme);
    });
  });
})();
