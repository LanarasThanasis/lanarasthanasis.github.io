document.addEventListener("DOMContentLoaded", () => {
  const html = document.documentElement;
  const toggle = document.getElementById("navToggle");
  const menu = document.getElementById("primary-menu");

  if (!toggle || !menu) return;

  function openMenu() {
    toggle.setAttribute("aria-expanded", "true");
    html.setAttribute("data-nav-open", "true");
  }

  function closeMenu() {
    toggle.setAttribute("aria-expanded", "false");
    html.removeAttribute("data-nav-open");
  }

  toggle.addEventListener("click", () => {
    const isOpen = toggle.getAttribute("aria-expanded") === "true";
    isOpen ? closeMenu() : openMenu();
  });

  // Close when clicking a link (mobile only)
  menu.addEventListener("click", (e) => {
    if (e.target.tagName === "A" && window.matchMedia("(max-width: 899px)").matches) {
      closeMenu();
    }
  });
});

