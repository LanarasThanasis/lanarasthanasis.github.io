/* site.js — Portfolio frontend logic
   - Connects to Cloudflare Worker for:
       • Visitor counter (/hit)
       • Contact form email sending (/contact)
   - Updates "Last updated"
   - Enables copy buttons for email/phone
*/

const WORKER_BASE = "https://tl-portfolio-worker.lanarasthanasis.workers.dev";
const CONTACT_EMAIL = "thanasis.d.lanaras@gmail.com"; // only used to render the mailto link defensively

// --- Last updated ---
function formatLastUpdated(ts) {
  try {
    const d = new Date(ts);
    return d.toLocaleString(undefined, {
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return ts;
  }
}
function setLastUpdated() {
  const el = document.getElementById("lastUpdated");
  if (el) el.textContent = formatLastUpdated(document.lastModified);
}

// --- Contact form -> Worker /contact ---
function handleContactForm() {
  const form = document.getElementById("contactForm");
  if (!form) return;

  const notice = document.getElementById("formNotice");
  const emailEl = document.getElementById("senderEmail");
  const topicEl = document.getElementById("messageTheme");
  const bodyEl = document.getElementById("messageBody");
  const honeypot = document.getElementById("hp_topic");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (notice) notice.textContent = "";

    // spam trap
    if (honeypot && honeypot.value.trim() !== "") {
      if (notice) notice.textContent = "Spam detected.";
      return;
    }

    const email = (emailEl?.value || "").trim();
    const topic = (topicEl?.value || "Message from portfolio").trim();
    const message = (bodyEl?.value || "").trim();

    const okEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!okEmail || !message) {
      if (notice) notice.textContent = "Please enter a valid email and a message.";
      return;
    }

    try {
      const r = await fetch(`${WORKER_BASE}/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, topic, message }),
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok || !data.ok) {
        if (notice) notice.textContent = "Couldn’t send right now. Try again later.";
        return;
      }
      if (notice) notice.textContent = "Message sent! ✅";
      form.reset();
    } catch (err) {
      console.error(err);
      if (notice) notice.textContent = "Network error. Please try again.";
    }
  });
}

// --- Copy-to-clipboard buttons ---
function enableCopyButtons() {
  const btns = document.querySelectorAll(".copy-btn");
  btns.forEach((btn) => {
    btn.addEventListener("click", async () => {
      const text = btn.getAttribute("data-copy") || "";
      try {
        await navigator.clipboard.writeText(text);
        const old = btn.textContent;
        btn.textContent = "Copied!";
        setTimeout(() => (btn.textContent = old), 1200);
      } catch {
        // Fallback if Clipboard API blocked
        const ta = document.createElement("textarea");
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); } catch {}
        document.body.removeChild(ta);
        const old = btn.textContent;
        btn.textContent = "Copied!";
        setTimeout(() => (btn.textContent = old), 1200);
      }
    });
  });
}

// --- Visitor counter -> Worker /hit ---
async function setVisitorCount() {
  const el = document.getElementById("visitorCount");
  if (!el) return;
  try {
    const r = await fetch(`${WORKER_BASE}/hit`, { method: "POST" });
    const data = await r.json();
    el.textContent = data.total ?? "—";
  } catch (err) {
    console.error(err);
    el.textContent = "—";
  }
}

// --- Init ---
document.addEventListener("DOMContentLoaded", () => {
  setLastUpdated();
  handleContactForm();
  enableCopyButtons();
  setVisitorCount();

  // Defensive: ensure visible email link matches CONTACT_EMAIL
  const emailLink = document.getElementById("contactEmail");
  if (emailLink && CONTACT_EMAIL) {
    emailLink.href = `mailto:${CONTACT_EMAIL}`;
    emailLink.textContent = CONTACT_EMAIL;
  }
});

