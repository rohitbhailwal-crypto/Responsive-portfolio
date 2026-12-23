/* =====================================================================
   Rohit Singh Bhailwal — Indie Studio Interactions
   Pure Vanilla JS | Tilt Stage | Magnetic Links | Accordion | Validation
   ===================================================================== */

"use strict";

document.addEventListener("DOMContentLoaded", () => {
  document.documentElement.classList.add("js-ready");

  initThemeSwitch();
  initMobileNav();
  initActiveNav();
  initShowcaseStage();
  initMagneticElements();
  initCapabilitiesAccordion();
  initEmailCopyToast();
  initContactForm();
  initScrollReveal();
  initFooterYear();
});

/* -------------------------------------------
   1. Obsidian Dark ↔ Warm Paper Light Toggle
   ------------------------------------------- */
function initThemeSwitch() {
  const btn = document.getElementById("theme-toggle");
  const label = document.getElementById("theme-label");
  const meta = document.getElementById("theme-color-meta");
  if (!btn) return;

  const syncUI = (theme) => {
    const isLight = theme === "light";
    if (label) label.textContent = isLight ? "DARK" : "LIGHT";
    btn.setAttribute(
      "aria-label",
      isLight ? "Switch to obsidian dark mode" : "Switch to warm paper light mode"
    );
    if (meta) {
      meta.setAttribute("content", isLight ? "#f4f1ea" : "#09090b");
    }
  };

  syncUI(document.documentElement.getAttribute("data-theme") || "dark");

  btn.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme") || "dark";
    const next = current === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    syncUI(next);

    try {
      localStorage.setItem("studio-theme", next);
    } catch (err) {
      // Ignore storage errors
    }
  });
}

/* -------------------------------------------
   2. Mobile Navigation Drawer
   ------------------------------------------- */
function initMobileNav() {
  const toggle = document.getElementById("menu-toggle");
  const nav = document.getElementById("primary-nav");
  if (!toggle || !nav) return;

  const setOpen = (open) => {
    nav.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute(
      "aria-label",
      open ? "Close navigation menu" : "Open navigation menu"
    );
  };

  toggle.addEventListener("click", () => {
    setOpen(!nav.classList.contains("open"));
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setOpen(false));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nav.classList.contains("open")) {
      setOpen(false);
      toggle.focus();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth >= 768 && nav.classList.contains("open")) {
      setOpen(false);
    }
  });
}

/* -------------------------------------------
   3. Active Nav Highlight on Scroll
   ------------------------------------------- */
function initActiveNav() {
  const sections = document.querySelectorAll("main section[id]");
  const links = document.querySelectorAll(".nav-item");
  if (!sections.length || !links.length || !("IntersectionObserver" in window)) {
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.getAttribute("id");
        links.forEach((link) => {
          link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
        });
      });
    },
    { rootMargin: "-40% 0px -50% 0px", threshold: 0 }
  );

  sections.forEach((sec) => observer.observe(sec));
}

/* -------------------------------------------
   4. Interactive Showcase Stage (Tilt + Plate Switch)
   ------------------------------------------- */
function initShowcaseStage() {
  const wrapper = document.getElementById("stage-wrapper");
  const card = document.getElementById("stage-card");
  const plates = document.querySelectorAll(".stage-plate");
  const triggers = document.querySelectorAll(".switch-item");
  if (!card || !plates.length || !triggers.length) return;

  // Switch active plate on hover, focus, or click
  const activatePlate = (index) => {
    plates.forEach((plate) => {
      plate.classList.toggle(
        "is-active",
        plate.getAttribute("data-plate") === String(index)
      );
    });
    triggers.forEach((btn) => {
      const active = btn.getAttribute("data-stage") === String(index);
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });
  };

  triggers.forEach((btn) => {
    const idx = btn.getAttribute("data-stage");
    btn.addEventListener("mouseenter", () => activatePlate(idx));
    btn.addEventListener("focus", () => activatePlate(idx));
    btn.addEventListener("click", () => activatePlate(idx));
  });

  // Subtle 3D tilt parallax + grid spotlight
  const prefersReduced =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer =
    window.matchMedia && window.matchMedia("(pointer: fine)").matches;

  if (!wrapper || prefersReduced || !finePointer) return;

  wrapper.addEventListener("pointermove", (event) => {
    const rect = card.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;

    const rotateY = (px - 0.5) * 10;
    const rotateX = (0.5 - py) * 8;

    card.style.transform = `rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
    card.style.setProperty("--sx", `${(px * 100).toFixed(1)}%`);
    card.style.setProperty("--sy", `${(py * 100).toFixed(1)}%`);
  });

  wrapper.addEventListener("pointerleave", () => {
    card.style.transform = "rotateX(0deg) rotateY(0deg)";
  });
}

/* -------------------------------------------
   5. Subtle Magnetic Micro-Motion on Action Links
   ------------------------------------------- */
function initMagneticElements() {
  const prefersReduced =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer =
    window.matchMedia && window.matchMedia("(pointer: fine)").matches;

  if (prefersReduced || !finePointer) return;

  document.querySelectorAll(".magnetic").forEach((el) => {
    el.addEventListener("pointermove", (event) => {
      const rect = el.getBoundingClientRect();
      const dx = (event.clientX - rect.left - rect.width / 2) * 0.16;
      const dy = (event.clientY - rect.top - rect.height / 2) * 0.2;
      el.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
    });

    el.addEventListener("pointerleave", () => {
      el.style.transform = "translate(0px, 0px)";
    });
  });
}

/* -------------------------------------------
   6. Numbered Capabilities Accordion
   ------------------------------------------- */
function initCapabilitiesAccordion() {
  const items = document.querySelectorAll(".ledger-item");
  if (!items.length) return;

  items.forEach((item) => {
    const trigger = item.querySelector(".ledger-trigger");
    const panel = item.querySelector(".ledger-panel");
    if (!trigger || !panel) return;

    trigger.addEventListener("click", () => {
      const isOpen = item.classList.contains("is-open");

      // Close sibling rows for clean studio rhythm
      items.forEach((other) => {
        other.classList.remove("is-open");
        const otherBtn = other.querySelector(".ledger-trigger");
        const otherPanel = other.querySelector(".ledger-panel");
        if (otherBtn) otherBtn.setAttribute("aria-expanded", "false");
        if (otherPanel) otherPanel.hidden = true;
      });

      if (!isOpen) {
        item.classList.add("is-open");
        trigger.setAttribute("aria-expanded", "true");
        panel.hidden = false;
      }
    });
  });
}

/* -------------------------------------------
   7. One-Click Email Copy + Toast Feedback
   ------------------------------------------- */
function initEmailCopyToast() {
  const triggers = document.querySelectorAll(".copy-email-trigger");
  const toast = document.getElementById("toast");
  if (!triggers.length) return;

  let toastTimer = null;

  const showToast = (message) => {
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 2400);
  };

  triggers.forEach((btn) => {
    btn.addEventListener("click", async () => {
      const email = btn.getAttribute("data-email") || "rohitbhailwal@gmail.com";
      let copied = false;

      if (navigator.clipboard && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(email);
          copied = true;
        } catch (err) {
          copied = false;
        }
      }

      if (!copied) {
        const helper = document.createElement("textarea");
        helper.value = email;
        helper.setAttribute("readonly", "");
        helper.style.position = "fixed";
        helper.style.opacity = "0";
        document.body.appendChild(helper);
        helper.select();
        try {
          copied = document.execCommand("copy");
        } catch (err) {
          copied = false;
        }
        document.body.removeChild(helper);
      }

      showToast(copied ? `COPIED — ${email}` : email);
    });
  });
}

/* -------------------------------------------
   8. Client-Side Contact Form Validation
   ------------------------------------------- */
function initContactForm() {
  const form = document.getElementById("contact-form");
  const banner = document.getElementById("form-banner");
  if (!form || !banner) return;

  const fields = {
    name: {
      input: document.getElementById("name"),
      error: document.getElementById("name-error"),
      validate: (v) => (!v ? "Enter your name." : v.length < 2 ? "Minimum 2 characters." : ""),
    },
    email: {
      input: document.getElementById("email"),
      error: document.getElementById("email-error"),
      validate: (v) => {
        if (!v) return "Enter your email.";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return "Enter a valid email address.";
        return "";
      },
    },
    message: {
      input: document.getElementById("message"),
      error: document.getElementById("message-error"),
      validate: (v) => (!v ? "Write a brief message." : v.length < 10 ? "Minimum 10 characters." : ""),
    },
  };

  const setErr = (field, msg) => {
    field.error.textContent = msg;
    if (msg) {
      field.input.setAttribute("aria-invalid", "true");
    } else {
      field.input.removeAttribute("aria-invalid");
    }
  };

  const resetBanner = () => {
    banner.hidden = true;
    banner.className = "form-banner";
    banner.textContent = "";
  };

  Object.values(fields).forEach((field) => {
    field.input.addEventListener("input", () => {
      if (field.input.getAttribute("aria-invalid") === "true") {
        setErr(field, field.validate(field.input.value.trim()));
      }
      resetBanner();
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    resetBanner();

    let firstBad = null;
    let ok = true;

    Object.values(fields).forEach((field) => {
      const msg = field.validate(field.input.value.trim());
      setErr(field, msg);
      if (msg) {
        ok = false;
        if (!firstBad) firstBad = field.input;
      }
    });

    if (!ok) {
      banner.hidden = false;
      banner.className = "form-banner error";
      banner.textContent = "Please fix the highlighted fields.";
      if (firstBad) firstBad.focus();
      return;
    }

    const name = fields.name.input.value.trim();
    const email = fields.email.input.value.trim();
    const message = fields.message.input.value.trim();

    const mailto =
      "mailto:rohitbhailwal@gmail.com" +
      `?subject=${encodeURIComponent(`Portfolio Inquiry from ${name}`)}` +
      `&body=${encodeURIComponent(`Hi Rohit,\n\n${message}\n\n— ${name}\nReply to: ${email}`)}`;

    banner.hidden = false;
    banner.className = "form-banner success";

    const p = document.createElement("p");
    p.textContent = "Validated. Open your pre-filled draft in your email client:";

    const a = document.createElement("a");
    a.href = mailto;
    a.textContent = "Open Email Draft →";

    banner.appendChild(p);
    banner.appendChild(a);
    form.reset();
  });
}

/* -------------------------------------------
   9. IntersectionObserver Scroll Reveals
   ------------------------------------------- */
function initScrollReveal() {
  const els = document.querySelectorAll(".reveal");
  if (!els.length) return;

  const prefersReduced =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (prefersReduced || !("IntersectionObserver" in window)) {
    els.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );

  els.forEach((el) => observer.observe(el));
}

/* -------------------------------------------
   10. Footer Year
   ------------------------------------------- */
function initFooterYear() {
  const el = document.getElementById("current-year");
  if (el) el.textContent = String(new Date().getFullYear());
}
