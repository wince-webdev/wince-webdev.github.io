"use strict";

// ── Utilitaire toggle ──────────────────────────────────────────────────
const elementToggleFunc = (elem) => elem.classList.toggle("active");

// ── Sidebar mobile ─────────────────────────────────────────────────────
const sidebar    = document.querySelector("[data-sidebar]");
const sidebarBtn = document.querySelector("[data-sidebar-btn]");
sidebarBtn.addEventListener("click", () => elementToggleFunc(sidebar));

// ── Formulaire contact - validation bouton ─────────────────────────────
const form       = document.querySelector("[data-form]");
const formInputs = document.querySelectorAll("[data-form-input]");
const formBtn    = document.querySelector("[data-form-btn]");

if (form && formBtn) {
  const refreshFormButton = () => {
    formBtn.disabled = [...formInputs].some((input) => !input.checkValidity());
  };

  formInputs.forEach((input) => {
    input.addEventListener("input", refreshFormButton);
  });

  refreshFormButton();
}

// ── Navbar fixe : hauteur dynamique (--navbar-h) ───────────────────────
// La navbar reste fixée en haut ; on mesure sa hauteur réelle (elle peut
// changer selon la langue, le redimensionnement ou le wrap des liens)
// pour que le contenu ne passe jamais dessous.
(function () {
  const navbarEl = document.querySelector(".navbar");
  if (!navbarEl) return;

  const syncNavbarHeight = () => {
    document.body.style.setProperty("--navbar-h", navbarEl.offsetHeight + "px");
  };

  syncNavbarHeight();
  window.addEventListener("load", syncNavbarHeight);
  window.addEventListener("resize", syncNavbarHeight);

  if ("ResizeObserver" in window) {
    new ResizeObserver(syncNavbarHeight).observe(navbarEl);
  }
})();

// ── Navigation entre pages ─────────────────────────────────────────────
const navigationLinks = document.querySelectorAll("[data-nav-link]");
const pages           = document.querySelectorAll("[data-page]");

navigationLinks.forEach((link, linkIndex) => {
  link.addEventListener("click", function () {
    const clickedKey = this.dataset.navKey;

    pages.forEach((page, pageIndex) => {
      const isMatch = clickedKey
        ? page.dataset.pageKey === clickedKey
        : page.dataset.page.toLowerCase().trim() === this.innerText.toLowerCase().trim();

      page.classList.toggle("active", isMatch);
      navigationLinks[pageIndex]?.classList.toggle("active", isMatch);
    });

    window.scrollTo(0, 0);
  });
});

// ── Année dynamique footer ─────────────────────────────────────────────
const year = new Date().getFullYear();
document.querySelectorAll(".footer-year").forEach((el) => (el.textContent = year));
const fyEl = document.getElementById("footer-year");
if (fyEl) fyEl.textContent = year;

// ── Message de confirmation après envoi (si ?sent=1 dans l'URL) ────────
if (window.location.search.includes("sent=1")) {
  const flash = document.createElement("div");
  flash.className = "form-flash-success";
  flash.innerHTML = `<ion-icon name="checkmark-circle-outline"></ion-icon> Message envoyé avec succès ! Je vous répondrai très bientôt.`;
  const contactArticle = document.querySelector("[data-page='contact']");
  if (contactArticle) {
    contactArticle.querySelector("header").after(flash);
    contactArticle.classList.add("active");
    // Mettre à jour le lien nav actif
    navigationLinks.forEach((l) => {
      l.classList.toggle("active", l.innerText.toLowerCase() === "contact");
    });
    pages.forEach((p) => {
      p.classList.toggle("active", p.dataset.page === "contact");
    });
  }
}

// ── Bascule thème clair / sombre ──────────────────────────────────────
(function () {
  const root = document.documentElement;
  const saved = localStorage.getItem("portfolioTheme");
  if (saved === "light" || saved === "dark") root.setAttribute("data-theme", saved);

  document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      root.setAttribute("data-theme", next);
      localStorage.setItem("portfolioTheme", next);
    });
  });
})();
