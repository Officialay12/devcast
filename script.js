/* Preloader */
(function () {
  const bar = document.getElementById("pre-bar");
  const pct = document.getElementById("pre-pct");
  const lines = document.querySelectorAll(".pre-line");
  const pre = document.getElementById("preloader");
  let progress = 0;
  const steps = [30, 65, 100];
  let stepIndex = 0;
  function tick() {
    const target = steps[stepIndex] || 100;
    progress += 2 + Math.random() * 4;
    if (progress >= target) {
      progress = target;
      if (lines[stepIndex]) lines[stepIndex].classList.add("done");
      stepIndex++;
    }
    bar.style.width = progress + "%";
    pct.textContent = Math.floor(progress) + "%";
    if (progress < 100) {
      setTimeout(tick, 40);
    } else {
      setTimeout(() => {
        pre.classList.add("hidden");
        document.body.classList.remove("loading");
      }, 250);
    }
  }
  tick();
})();

/* Mobile nav */
const burger = document.getElementById("burger");
const mobileNav = document.getElementById("mobile-nav");
burger.addEventListener("click", () => mobileNav.classList.toggle("open"));
mobileNav
  .querySelectorAll("a")
  .forEach((a) =>
    a.addEventListener("click", () => mobileNav.classList.remove("open")),
  );

/* Typing effect */
const phrase = "streaming for people who ship code, not just watch it";
const el = document.getElementById("typed");
let i = 0;
function type() {
  if (i <= phrase.length) {
    el.textContent = phrase.slice(0, i);
    i++;
    setTimeout(type, 45);
  } else {
    setTimeout(() => {
      i = 0;
      type();
    }, 2200);
  }
}
type();

/* Waitlist */
const FORMSPREE_ENDPOINT = "https://formspree.io/f/mqerjwpa";

async function joinWaitlist(email) {
  const res = await fetch(FORMSPREE_ENDPOINT, {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify({ email: email }),
  });
  if (!res.ok) throw new Error("Submission failed");
}

function wireForm(formId, emailId, noteId) {
  const form = document.getElementById(formId);
  if (!form) return;
  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    const email = document.getElementById(emailId).value;
    const btn = form.querySelector("button");
    const original = btn.textContent;
    btn.textContent = "Sending...";
    btn.disabled = true;
    try {
      await joinWaitlist(email);
      const note = noteId ? document.getElementById(noteId) : null;
      const success = document.getElementById("wl-success");
      if (note) note.style.display = "none";
      if (success) {
        success.style.display = "block";
      }
      btn.textContent = "You're in";
      document.getElementById(emailId).value = "";
    } catch (err) {
      btn.textContent = "Try again";
    } finally {
      setTimeout(() => {
        btn.textContent = original;
        btn.disabled = false;
      }, 2200);
    }
  });
}
wireForm("wl-form", "wl-email", "wl-note");
wireForm("wl-form-2", "wl-email-2", null);

/* Scroll reveal */
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("in");
    });
  },
  { threshold: 0.15 },
);
document.querySelectorAll("section").forEach((s) => observer.observe(s));
