/* theme-toggle.js
   - Cycles through the three allowed themes via button
   - Persists selection in localStorage
   - Switches favicon to match theme
   - Updates <meta name="theme-color"> from CSS var --bg
*/

const THEMES = ["mathematics", "fallout", "8bit"];

const FAVICONS = {
  mathematics: "./assets/favicons/favicon-512-mathematics.png",
  fallout:     "./assets/favicons/favicon-512-fallout.png",
  "8bit":      "./assets/favicons/favicon-512-8bit.png",
};

function setTheme(theme) {
  const html = document.documentElement;
  if (!THEMES.includes(theme)) theme = THEMES[0]; // default to mathematics
  html.setAttribute("data-theme", theme);
  localStorage.setItem("theme", theme);
  setFavicon(theme);
  setThemeColorFromComputed();
  updateButton(theme);
}

function nextTheme(current) {
  const i = THEMES.indexOf(current);
  return THEMES[(i + 1) % THEMES.length];
}

function updateButton(theme) {
  const btn = document.getElementById("themeBtn");
  if (btn) btn.textContent = `Theme: ${theme}`;
}

function setFavicon(theme) {
  const href = FAVICONS[theme] || FAVICONS["mathematics"];
  let link = document.querySelector("link[rel~='icon']");
  if (!link) {
    link = document.createElement("link");
    link.rel = "icon";
    document.head.appendChild(link);
  }
  link.href = href;
}

function setThemeColorFromComputed() {
  const meta = document.querySelector("meta[name='theme-color']") || (() => {
    const m = document.createElement("meta");
    m.setAttribute("name", "theme-color");
    document.head.appendChild(m);
    return m;
  })();
  const bg = getComputedStyle(document.documentElement).getPropertyValue("--bg").trim() || "#0f0f10";
  meta.setAttribute("content", bg);
}

// Initialize
(function init() {
  const saved = localStorage.getItem("theme");
  const initialAttr = document.documentElement.getAttribute("data-theme");
  const initial = saved && THEMES.includes(saved) ? saved : (THEMES.includes(initialAttr) ? initialAttr : THEMES[0]);
  setTheme(initial);

  const btn = document.getElementById("themeBtn");
  btn?.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme") || THEMES[0];
    setTheme(nextTheme(current));
  });
})();

