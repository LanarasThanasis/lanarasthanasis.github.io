/* notify.js: "Notify me" box on the under construction page.
   Signups go through the portfolio Worker's /contact endpoint, so each one
   arrives as an email in Thanasis's inbox. Nothing is stored on this site.
   Cloudflare Turnstile checks for bots. Most visitors never see it. */
(function () {
  const CONTACT_URL = "https://tl-portfolio-worker.lanarasthanasis.workers.dev/contact";
  const TURNSTILE_URL = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
  // Public by design. This is Cloudflare's always-pass TEST key: replace before going live.
  const TURNSTILE_SITE_KEY = "1x00000000000000000000AA";

  const openBtn = document.getElementById("notifyOpen");
  const dialog = document.getElementById("notifyDialog");
  const form = document.getElementById("notifyForm");
  const email = document.getElementById("notifyEmail");
  const check = document.getElementById("notifyCheck");
  const submit = document.getElementById("notifySubmit");
  const status = document.getElementById("notifyStatus");
  const close = document.getElementById("notifyClose");

  let scriptLoad = null; // promise while api.js is loading or loaded
  let widgetId = null;
  let token = "";
  let needsTick = false; // Turnstile is showing its checkbox
  let failed = false; // the last check ended in an error
  let waiting = null; // { resolve, reject } while a submit waits for a token

  // The button is hidden in the HTML; browsers without <dialog> never see it.
  if (typeof dialog.showModal !== "function") return;
  openBtn.hidden = false;

  function loadTurnstile() {
    scriptLoad ??= new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = TURNSTILE_URL;
      script.onload = resolve;
      script.onerror = () => {
        script.remove();
        scriptLoad = null; // lets the next attempt try again
        reject(new Error("Turnstile did not load"));
      };
      document.head.append(script);
    });
    return scriptLoad;
  }

  function onCheckError(code) {
    console.error("Turnstile error", code);
    token = "";
    needsTick = false;
    failed = true;
    waiting?.reject(new Error("Turnstile failed"));
    return true; // tells Turnstile the error is handled
  }

  async function startCheck() {
    await loadTurnstile();
    if (widgetId !== null) return;
    widgetId = window.turnstile.render(check, {
      sitekey: TURNSTILE_SITE_KEY,
      theme: "dark",
      size: check.parentElement.clientWidth < 300 ? "compact" : "flexible",
      appearance: "interaction-only",
      callback: (newToken) => {
        token = newToken;
        failed = false;
        if (needsTick) status.textContent = "";
        needsTick = false;
        waiting?.resolve();
      },
      "expired-callback": () => { token = ""; },
      "before-interactive-callback": () => {
        needsTick = true;
        check.classList.add("is-shown");
        status.textContent = "Please tick the box to show you’re human.";
      },
      "error-callback": onCheckError,
      "unsupported-callback": onCheckError,
    });
  }

  async function getToken() {
    await startCheck();
    if (failed) {
      failed = false;
      window.turnstile.reset(widgetId);
    }
    if (!token) {
      await new Promise((resolve, reject) => { waiting = { resolve, reject }; })
        .finally(() => { waiting = null; });
    }
    return token;
  }

  openBtn.addEventListener("click", () => {
    dialog.showModal();
    startCheck().catch(console.error); // a failure is reported on submit
  });
  close.addEventListener("click", () => dialog.close());

  // The form fills the dialog, so a press on the dialog itself is on the backdrop.
  dialog.addEventListener("mousedown", (e) => {
    if (e.target === dialog) dialog.close();
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (submit.disabled) return;
    submit.disabled = true;

    let turnstileToken;
    try {
      if (!token && !needsTick) status.textContent = "Checking you’re not a bot…";
      turnstileToken = await getToken();
    } catch (err) {
      console.error(err);
      status.textContent = "The bot check didn’t work. An ad blocker may be stopping it. Please try again.";
      submit.disabled = false;
      return;
    }

    status.textContent = "Sending…";
    try {
      const res = await fetch(CONTACT_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.value.trim(),
          topic: "Launch notification signup",
          message: "Please email me when the site is live.",
          turnstileToken,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(`Signup failed (${res.status})`);
      form.classList.add("is-done");
      status.textContent = "You’re on the list. I’ll email you when the site is live.";
      close.textContent = "Close";
      close.focus();
    } catch (err) {
      console.error(err);
      status.textContent = "That didn’t go through. Please try again in a moment.";
      // Each token works once, so get a fresh one for the next try.
      token = "";
      window.turnstile.reset(widgetId);
    } finally {
      submit.disabled = false;
    }
  });
})();
