/* =========================================================
   A1 Action Safe & Lock
   File: js/includes.js
   Version: 1.0.0
   Date: 2026-12-08
   Purpose: Shared components and customer inquiry intent tracking.
   Change: GCM OS Work Item #73 / Investigation #126.
   Preserves existing partial loading, navigation and sale controls.
   ========================================================= */

// ===== CUSTOMER INQUIRY INTENT TRACKING (GA4) =====
// One delegated listener covers static links and dynamically loaded partials.
// Track link activation, not completed phone calls or sent emails.
// Do not send raw phone numbers, email addresses, or contact link text.
(() => {
  "use strict";
  const measurementId = "G-V5FTYT8J50";
  const phoneOptions = Object.freeze({
    "13217524444": "primary_office",
    "13212420020": "secondary_office",
    "17725640110": "vero_beach"
  });

  if (window.__a1InquiryTrackingV1) return;
  window.__a1InquiryTrackingV1 = true;

  document.addEventListener("click", (event) => {
    const target = event.target;
    const element = target && typeof target.closest === "function"
      ? target
      : target && target.parentElement;
    const link = element && typeof element.closest === "function"
      ? element.closest("a[href]")
      : null;
    if (!link || typeof window.gtag !== "function") return;

    const href = (link.getAttribute("href") || "").trim();
    let eventName;
    let contactOption;

    if (/^tel:/i.test(href)) {
      const digits = href.slice(4).split(/[;?]/)[0].replace(/\D/g, "");
      const normalized = digits.length === 10 ? "1" + digits : digits;
      contactOption = Object.hasOwn(phoneOptions, normalized)
        ? phoneOptions[normalized]
        : "other_phone";
      eventName = "office_calls";
    } else if (/^mailto:/i.test(href)) {
      contactOption = "email";
      eventName = "email_click";
    } else {
      return;
    }

    // Leave the existing Google tag, consent settings and link behavior intact.
    // A tracking failure must never prevent a customer from making contact.
    try {
      window.gtag("event", eventName, {
        send_to: measurementId,
        contact_option: contactOption,
        page_path: window.location.pathname
      });
    } catch (error) {
      console.warn("A1 inquiry tracking could not send event:", error);
    }
  }, true);
})();

// ===== GLOBAL SALE TOGGLE =====
const SALE_ACTIVE = true;

// ===== SALE BAR CLOSE FUNCTION (GLOBAL) =====
function closeSaleBar() {
  const bar = document.getElementById("saleTopbar");
  if (bar) {
    bar.style.transition = "opacity 0.3s ease";
    bar.style.opacity = "0";
    setTimeout(() => {
      bar.style.display = "none";
    }, 300);
  }
  localStorage.setItem("saleBarClosed", "true");
}

document.addEventListener("DOMContentLoaded", async () => {
  const includeElements = document.querySelectorAll("[data-include]");

  // ===== LOAD PARTIALS =====
  for (const el of includeElements) {
    const file = el.getAttribute("data-include");
    if (!file) continue;

    try {
      const response = await fetch(file);

      if (!response.ok) {
        throw new Error(`Failed to load ${file}: ${response.status}`);
      }

      const html = await response.text();
      el.innerHTML = html;
    } catch (error) {
      console.error(error);
      el.innerHTML = `<!-- Failed to load ${file} -->`;
    }
  }

  // ===== SALE BAR CONTROL =====
  const saleBar = document.getElementById("saleTopbar");

  if (saleBar) {
    if (!SALE_ACTIVE) {
      saleBar.style.display = "none";
    } else {
      if (localStorage.getItem("saleBarClosed") === "true") {
        saleBar.style.display = "none";
      }

      if (window.location.href.includes("spring-cleaning-sale")) {
        saleBar.style.display = "none";
      }

      // ===== SALE BAR SHRINK ON SCROLL =====
      window.addEventListener("scroll", () => {
        if (window.scrollY > 50) {
          saleBar.classList.add("shrink");
        } else {
          saleBar.classList.remove("shrink");
        }
      });
    }
  }

  /* ===== NAV DROPDOWN (CLICK SUPPORT) ===== */
  const dropdowns = document.querySelectorAll(".nav-dropdown");

  dropdowns.forEach((dropdown) => {
    const toggle = dropdown.querySelector(".nav-dropdown-toggle");
    if (!toggle) return;

    toggle.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();

      const isOpen = dropdown.classList.contains("open");

      dropdowns.forEach((d) => {
        d.classList.remove("open");
        const t = d.querySelector(".nav-dropdown-toggle");
        if (t) t.setAttribute("aria-expanded", "false");
      });

      if (!isOpen) {
        dropdown.classList.add("open");
        toggle.setAttribute("aria-expanded", "true");
      }
    });
  });

  /* ===== CLICK OUTSIDE CLOSE ===== */
  document.addEventListener("click", (event) => {
    dropdowns.forEach((dropdown) => {
      if (!dropdown.contains(event.target)) {
        dropdown.classList.remove("open");
        const toggle = dropdown.querySelector(".nav-dropdown-toggle");
        if (toggle) toggle.setAttribute("aria-expanded", "false");
      }
    });
  });

  /* ===== ESC KEY CLOSE ===== */
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      dropdowns.forEach((dropdown) => {
        dropdown.classList.remove("open");
        const toggle = dropdown.querySelector(".nav-dropdown-toggle");
        if (toggle) toggle.setAttribute("aria-expanded", "false");
      });
    }
  });
});
