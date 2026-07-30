// ===== script.js =====

// ===== TYPING ANIMATION =====
const phrase = "streaming for people who ship code, not just watch it";
const el = document.getElementById("typed");
let i = 0;
let typingTimeout;

function type() {
  if (i <= phrase.length) {
    el.textContent = phrase.slice(0, i);
    i++;
    typingTimeout = setTimeout(type, 45);
  } else {
    typingTimeout = setTimeout(() => {
      i = 0;
      type();
    }, 2200);
  }
}

// Start typing animation when DOM is ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", type);
} else {
  type();
}

// ===== FORMSUBMIT HANDLING =====
const FORMSPREE_ENDPOINT = "https://formspree.io/f/mqerjwpa";

async function joinWaitlist(email) {
  try {
    const res = await fetch(FORMSPREE_ENDPOINT, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email: email.trim() }),
    });

    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.error || "Submission failed");
    }

    return await res.json();
  } catch (error) {
    console.error("Waitlist submission error:", error);
    throw error;
  }
}

function wireForm(formId, emailId, noteId) {
  const form = document.getElementById(formId);
  if (!form) {
    console.warn(`Form with ID "${formId}" not found`);
    return;
  }

  form.addEventListener("submit", async function (e) {
    e.preventDefault();

    const emailInput = document.getElementById(emailId);
    const email = emailInput.value.trim();

    if (!email) {
      emailInput.focus();
      return;
    }

    const btn = form.querySelector("button.cta");
    const originalText = btn.textContent;
    const note = noteId ? document.getElementById(noteId) : null;
    const success = document.getElementById("wl-success");

    // Disable button and show loading state
    btn.textContent = "Sending...";
    btn.disabled = true;

    try {
      await joinWaitlist(email);

      // Hide note if exists
      if (note) note.style.display = "none";

      // Show success message
      if (success) {
        success.style.display = "block";
        // Auto-hide success after 5 seconds
        setTimeout(() => {
          success.style.display = "none";
        }, 5000);
      }

      btn.textContent = "✓ You're in";
      emailInput.value = "";

      // Reset button after delay
      setTimeout(() => {
        btn.textContent = originalText;
        btn.disabled = false;
      }, 2500);
    } catch (err) {
      console.error("Form submission error:", err);
      btn.textContent = "❌ Try again";

      // Show error message
      const errorMsg = document.createElement("p");
      errorMsg.style.color = "#FF6B6B";
      errorMsg.style.fontSize = "13px";
      errorMsg.style.marginTop = "8px";
      errorMsg.textContent = "Something went wrong. Please try again.";

      // Remove any existing error message
      const existingError = form.parentElement.querySelector(".error-msg");
      if (existingError) existingError.remove();

      errorMsg.className = "error-msg";
      form.parentElement.appendChild(errorMsg);

      // Reset button after delay
      setTimeout(() => {
        btn.textContent = originalText;
        btn.disabled = false;
        if (errorMsg.parentElement) {
          errorMsg.remove();
        }
      }, 3000);
    }
  });
}

// Initialize forms
wireForm("wl-form", "wl-email", "wl-note");
wireForm("wl-form-2", "wl-email-2", null);

// ===== SECTION FADE-IN WITH INTERSECTION OBSERVER =====
const observerOptions = {
  threshold: 0.1,
  rootMargin: "0px 0px -50px 0px",
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("in");
      // Optionally unobserve after animation
      // observer.unobserve(entry.target);
    }
  });
}, observerOptions);

// Observe all sections except hero (already visible)
document.querySelectorAll("section:not(.hero)").forEach((section) => {
  observer.observe(section);
});

// ===== PRELOADER =====
function hidePreloader() {
  const preloader = document.getElementById("preloader");
  if (preloader) {
    preloader.classList.add("hide");
    // Remove from DOM after transition
    setTimeout(() => {
      if (preloader.parentElement) {
        preloader.style.display = "none";
      }
    }, 1200);
  }
}

// Hide preloader when page is fully loaded
// But wait at least 4 seconds for dramatic effect
let preloaderHidden = false;

function attemptHidePreloader() {
  if (preloaderHidden) return;

  // Check if enough time has passed
  const loadTime = performance.now();
  const minDisplayTime = 4000; // Minimum 4 seconds display time

  if (loadTime >= minDisplayTime) {
    preloaderHidden = true;
    hidePreloader();
  } else {
    // Wait a bit longer
    const remaining = minDisplayTime - loadTime;
    setTimeout(() => {
      preloaderHidden = true;
      hidePreloader();
    }, remaining);
  }
}

// Start timing when script loads
const startTime = performance.now();

// Handle load event
if (document.readyState === "complete") {
  // Page already loaded, but wait minimum time
  setTimeout(
    attemptHidePreloader,
    Math.max(0, 4000 - (performance.now() - startTime)),
  );
} else {
  window.addEventListener("load", attemptHidePreloader);
}

// Fallback: hide preloader after 6 seconds maximum
// (in case something goes wrong with the load event)
const preloaderTimeout = setTimeout(() => {
  if (!preloaderHidden) {
    preloaderHidden = true;
    hidePreloader();
  }
}, 6000);

// Clear timeout if load event fires first
window.addEventListener("load", () => {
  clearTimeout(preloaderTimeout);
});

// ===== SMOOTH SCROLL FOR NAV LINKS =====
document.querySelectorAll('nav a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener("click", function (e) {
    const targetId = this.getAttribute("href");
    if (targetId === "#") return;

    const targetElement = document.querySelector(targetId);
    if (targetElement) {
      e.preventDefault();
      const headerHeight = document.querySelector("header").offsetHeight;
      const targetPosition =
        targetElement.getBoundingClientRect().top +
        window.pageYOffset -
        headerHeight -
        20;

      window.scrollTo({
        top: targetPosition,
        behavior: "smooth",
      });
    }
  });
});

// ===== KEYBOARD SHORTCUT: Escape to close any open details =====
document.addEventListener("keydown", function (e) {
  if (e.key === "Escape") {
    document.querySelectorAll("details[open]").forEach((detail) => {
      detail.removeAttribute("open");
    });
  }
});

// ===== HANDLE VISIBILITY CHANGE FOR TYPING ANIMATION =====
document.addEventListener("visibilitychange", function () {
  if (document.hidden) {
    // Page is hidden, pause typing animation
    if (typingTimeout) {
      clearTimeout(typingTimeout);
    }
  } else {
    // Page is visible again, resume typing animation if needed
    if (!el.textContent || el.textContent.length === 0) {
      type();
    }
  }
});

console.log("🚀 Devcast — streaming built for developers");
console.log("📧 Join the waitlist at devcast.dev");
console.log("🐛 Found a bug? Let us know!");
