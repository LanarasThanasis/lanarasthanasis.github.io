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


/* === Begin: Theme-aware favicon & UI color swapper (appended by assistant) === */
(function() {
  // Map per theme
  const MAP = {
    '8bit': {
      pngDir: 'assets/favicons/8bit/8bit-png',
      ico: 'assets/favicons/8bit/8bit-favicon.ico',
      svg: 'assets/favicons/8bit/favicon-512-8bit.svg',
      color: '#1b1b1b'
    },
    'fallout': {
      pngDir: 'assets/favicons/fallout/fallout-png',
      ico: 'assets/favicons/fallout/fallout-favicon.ico',
      svg: 'assets/favicons/fallout/favicon-512-fallout.svg',
      color: '#0b1d14'
    },
    'mathematics': {
      pngDir: 'assets/favicons/mathematics/mathematics-png',
      ico: 'assets/favicons/mathematics/mathematics-favicon.ico',
      svg: 'assets/favicons/mathematics/favicon-512-mathematics.svg',
      color: '#0a0a0a'
    }
  };

  const PNG_NAMES = {
    16:  'favicon-16',
    32:  'favicon-32',
    64:  'favicon-64',
    128: 'favicon-128',
    256: 'favicon-256',
    512: 'favicon-512'
  };

  function updateFavicons(theme) {
    const conf = MAP[theme] || MAP['mathematics'];

    function setHref(id, href) {
      const el = document.getElementById(id);
      if (el) el.href = href;
    }

    // PNG sizes
    Object.keys(PNG_NAMES).forEach(sizeStr => {
      const size = Number(sizeStr);
      setHref(`icon-${size}`, `${conf.pngDir}/${PNG_NAMES[size]}-${theme}.png`);
    });

    // ICO/SVG
    setHref('icon-ico', conf.ico);
    setHref('icon-svg', conf.svg);

    // Apple touch icon -> use 512 PNG per theme (iOS scales)
    setHref('apple-touch-icon', `${conf.pngDir}/favicon-512-${theme}.png`);

    // Safari mask icon & theme-color
    const mask = document.getElementById('icon-mask');
    if (mask) {
      mask.setAttribute('href', conf.svg);
      mask.setAttribute('color', conf.color);
    }
    const metaTheme = document.getElementById('meta-theme-color');
    if (metaTheme) {
      metaTheme.setAttribute('content', conf.color);
    }
  }

  function getTheme() {
    const el = document.documentElement;
    return el.getAttribute('data-theme') || 'mathematics';
  }

  // Initial run after DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => updateFavicons(getTheme()));
  } else {
    updateFavicons(getTheme());
  }

  // Watch for changes to <html data-theme="...">
  const observer = new MutationObserver(mutations => {
    for (const m of mutations) {
      if (m.type === 'attributes' && m.attributeName === 'data-theme') {
        updateFavicons(getTheme());
      }
    }
  });
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  // Also expose a small API if needed elsewhere
  window.__updateFaviconsForTheme = updateFavicons;
})();
/* === End: Theme-aware favicon & UI color swapper === */
