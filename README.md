# Thanasis Lanaras — Portfolio

**Live site:** [https://lanarasthanasis.github.io](https://lanarasthanasis.github.io)

This is my personal portfolio, built to showcase my work and experiments as I move from mathematics into software development.  
It runs on **GitHub Pages** with a **Cloudflare Worker backend** for dynamic features.

---

## ✨ Features

- Multiple themes (Professional, Fallout, 8-bit, Hacker, Mathematics)
- Dynamic favicon switching per theme
- Auto-updating “Last updated” footer
- Contact section with email/phone + one-click copy buttons
- Contact form powered by a Cloudflare Worker + Resend (emails delivered directly to my inbox)
- Visitor counter stored in Cloudflare KV

---

## 🛠 Tech Stack

**Frontend**
- HTML + vanilla CSS/JS
- `assets/css/base.css` → layout & shared variables
- `assets/css/theme-*.css` → per-theme overrides
- `assets/js/theme-toggle.js` → theme cycling + favicon switching
- `assets/js/site.js` → contact form, visitor counter, footer

**Backend**
- Cloudflare Worker (`tl-portfolio-worker`)
  - `/hit` → increments visitor counter
  - `/contact` → validates + sends messages through [Resend](https://resend.com)
- Cloudflare KV for persistent storage and basic rate limiting

---

## 📂 Project Structure

```text
github_page_files/
├── assets
│   ├── css
│   │   ├── base.css (4726 bytes)
│   │   ├── theme-8bit.css (744 bytes)
│   │   ├── theme-fallout.css (834 bytes)
│   │   ├── theme-hacker.css (711 bytes)
│   │   ├── theme-mathematics.css (912 bytes)
│   │   └── theme-professional.css (755 bytes)
│   ├── favicons
│   │   ├── favicon-512-8bit.png (879533 bytes)
│   │   ├── favicon-512-fallout.png (1586817 bytes)
│   │   ├── favicon-512-hacker.png (1453695 bytes)
│   │   ├── favicon-512-mathematics.png (1363886 bytes)
│   │   └── favicon-512-professional.png (1124531 bytes)
│   └── js
│       ├── site.js (4257 bytes)
│       └── theme-toggle.js (2240 bytes)
└── index.html (5683 bytes)
