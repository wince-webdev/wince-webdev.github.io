"use strict";

// ── Page Témoignages : affichage des 5 derniers + formulaire ────────────
// Les témoignages codés viennent de data.js (defaultTestimonials).
// Ceux soumis via le formulaire sont stockés dans le localStorage du
// navigateur (portfolioTestimonials) et affichés dynamiquement.
(function () {
  const STORAGE_KEY = "portfolioTestimonials";
  const MAX_DISPLAY = 5;

  const listEl = document.querySelector("[data-testimonials-list]");
  const submitBtn = document.getElementById("tm-submit");
  const successEl = document.getElementById("tm-success");
  const errorEl = document.getElementById("tm-error");

  const labels = {
    fr: {
      empty: "Aucun témoignage pour le moment. Soyez le premier à en laisser un !",
      invalidEmail: "⚠️ L'e-mail saisie n'est pas valide. Veuillez le corriger ou le laisser vide.",
    },
    en: {
      empty: "No testimonials yet. Be the first to leave one!",
      invalidEmail: "⚠️ The email entered is not valid. Please fix it or leave it empty.",
    },
  };

  const lang = () => (document.documentElement.lang === "en" ? "en" : "fr");
  const t = (key) => labels[lang()][key] || labels.fr[key] || key;

  const escapeHtml = (value) =>
    String(value ?? "").replace(/[&<>"']/g, (ch) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch])
    );

  const stored = () => {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY));
      return Array.isArray(raw) ? raw : [];
    } catch (e) {
      return [];
    }
  };

  const saveStored = (items) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (e) {
      /* stockage plein ou indisponible : on ignore silencieusement */
    }
  };

  const seed = () =>
    Array.isArray(typeof defaultTestimonials !== "undefined" ? defaultTestimonials : null)
      ? defaultTestimonials
      : [];

  const allTestimonials = () => stored().concat(seed());

  const formatDate = (iso) => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleDateString(lang() === "en" ? "en-GB" : "fr-FR", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const initials = (firstname, lastname) => {
    const a = (firstname || "?").trim()[0] || "?";
    const b = (lastname || "").trim()[0] || "";
    return (a + b).toUpperCase();
  };

  const cardHtml = (item) => `
    <li class="tm-card">
      <div class="tm-card-head">
        <div class="tm-avatar" aria-hidden="true">${escapeHtml(initials(item.firstname, item.lastname))}</div>
        <div class="tm-meta">
          <p class="tm-name">${escapeHtml((item.firstname || "") + " " + (item.lastname || ""))}</p>
          <p class="tm-role">${escapeHtml(item.role || "")}</p>
          <p class="tm-date">${escapeHtml(formatDate(item.date))}</p>
        </div>
      </div>
      <ion-icon name="quote-outline" class="tm-quote" aria-hidden="true"></ion-icon>
      <p class="tm-text">${escapeHtml(item.text || "")}</p>
    </li>`;

  const render = () => {
    if (!listEl) return;
    const items = allTestimonials()
      .slice()
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, MAX_DISPLAY);

    listEl.innerHTML = items.length
      ? items.map(cardHtml).join("")
      : `<li class="tm-empty">${escapeHtml(t("empty"))}</li>`;
  };

  let originalErrorText = errorEl ? errorEl.textContent.trim() : "";

  const showMessages = ({ success = false, error = false, errorText = "" } = {}) => {
    if (successEl) successEl.style.display = success ? "block" : "none";
    if (errorEl) {
      errorEl.style.display = error ? "block" : "none";
      if (error) errorEl.textContent = errorText || originalErrorText;
    }
  };

  const handleSubmit = () => {
    const firstname = (document.getElementById("tm-firstname")?.value || "").trim();
    const lastname = (document.getElementById("tm-lastname")?.value || "").trim();
    const role = (document.getElementById("tm-role")?.value || "").trim();
    const email = (document.getElementById("tm-email")?.value || "").trim();
    const text = (document.getElementById("tm-text")?.value || "").trim();

    if (!firstname || !lastname || !role || !text) {
      showMessages({ error: true });
      return;
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showMessages({ error: true, errorText: t("invalidEmail") });
      return;
    }

    const items = stored();
    items.unshift({
      id: "tm-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7),
      firstname,
      lastname,
      role,
      email, // jamais affiché publiquement
      text,
      date: new Date().toISOString(),
    });
    saveStored(items);

    ["tm-firstname", "tm-lastname", "tm-role", "tm-email", "tm-text"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.value = "";
    });

    showMessages({ success: true });
    render();

    // Replacer la page sur la liste pour voir le nouveau témoignage
    if (listEl) listEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  if (submitBtn) submitBtn.addEventListener("click", handleSubmit);

  render();

  // Appelé par main.js à chaque changement de langue :
  // le texte générique d'erreur vient d'être réappliqué (data-i18n),
  // on le mémorise pour la langue courante puis on re-rend la liste.
  window.winceRenderTestimonials = () => {
    if (errorEl) originalErrorText = errorEl.textContent.trim() || originalErrorText;
    render();
  };
})();
