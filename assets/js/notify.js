/* notify.js: "Notify me" box on the under construction page.
   Signups go through the portfolio Worker's existing /contact endpoint, so each
   one arrives as an email in Thanasis's inbox. Nothing is stored on this site. */
(function () {
  const CONTACT_URL = "https://tl-portfolio-worker.lanarasthanasis.workers.dev/contact";

  const openBtn = document.getElementById("notifyOpen");
  const dialog = document.getElementById("notifyDialog");
  const form = document.getElementById("notifyForm");
  const email = document.getElementById("notifyEmail");
  const submit = document.getElementById("notifySubmit");
  const status = document.getElementById("notifyStatus");
  const close = document.getElementById("notifyClose");

  // The button is hidden in the HTML; browsers without <dialog> never see it.
  if (typeof dialog.showModal !== "function") return;
  openBtn.hidden = false;

  openBtn.addEventListener("click", () => dialog.showModal());
  close.addEventListener("click", () => dialog.close());

  // The form fills the dialog, so a press on the dialog itself is on the backdrop.
  dialog.addEventListener("mousedown", (e) => {
    if (e.target === dialog) dialog.close();
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (submit.disabled) return;
    submit.disabled = true;
    status.textContent = "Sending…";

    try {
      const res = await fetch(CONTACT_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.value.trim(),
          topic: "Launch notification signup",
          message: "Please email me when the site is live.",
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
    } finally {
      submit.disabled = false;
    }
  });
})();
