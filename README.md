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

## 📂 Structure

github_page_files/
├── assets
│ ├── css
│ │ ├── base.css
│ │ ├── theme-8bit.css
│ │ ├── theme-fallout.css
│ │ ├── theme-hacker.css
│ │ ├── theme-mathematics.css
│ │ └── theme-professional.css
│ ├── favicons
│ │ ├── favicon-512-8bit.png
│ │ ├── favicon-512-fallout.png
│ │ ├── favicon-512-hacker.png
│ │ ├── favicon-512-mathematics.png
│ │ └── favicon-512-professional.png
│ └── js
│   ├── site.js
│   └── theme-toggle.js
├── index.html
└── .gitignore
