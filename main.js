"use strict";
(() => {
  const root = document.documentElement;
  const langButton = document.querySelector("#language-button");
  const themeButton = document.querySelector("#theme-button");
  const progress = document.querySelector(".reading-progress");
  const filters = Array.from(document.querySelectorAll(".filter"));
  const cards = Array.from(document.querySelectorAll(".lab-card"));
  const catalogCards = Array.from(document.querySelectorAll(".catalog-card"));
  const catalogFilters = Array.from(document.querySelectorAll(".catalog-filter"));
  const catalogInput = document.querySelector("#catalog-search");
  const catalogStatus = document.querySelector("#catalog-status");
  const catalogEmpty = document.querySelector("#catalog-empty");
  let catalogType = "all";
  function readPreference(key) {
    try { return localStorage.getItem(key); } catch (_) { return null; }
  }
  function savePreference(key, value) {
    try { localStorage.setItem(key, value); } catch (_) { /* Cookies and storage are optional. */ }
  }

  let lang = readPreference("dyrakarmylab-lang");
  if (lang !== "bg" && lang !== "en") {
    lang = /^bg(?:-|$)/i.test(navigator.language || "") ? "bg" : "en";
  }
  function updateLanguage() {
    root.lang = lang;
    for (const element of document.querySelectorAll("[data-bg][data-en]")) {
      // Only author-controlled text literals inside this static page are used.
      element.textContent = element.getAttribute("data-" + lang) || "";
    }
    langButton.textContent = lang === "bg" ? "EN" : "BG";
    langButton.setAttribute("aria-label", lang === "bg" ? "Switch to English" : "Превключване на български");
    savePreference("dyrakarmylab-lang", lang);
    if (catalogInput) {
      catalogInput.placeholder = catalogInput.getAttribute("data-" + lang + "-placeholder") || "";
      updateCatalog();
    }
    updateTheme();
  }
  langButton.addEventListener("click", () => {
    lang = lang === "bg" ? "en" : "bg";
    updateLanguage();
  });

  let theme = readPreference("dyrakarmylab-theme");
  if (theme !== "light" && theme !== "dark") {
    theme = window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
  }
  function updateTheme() {
    root.dataset.theme = theme;
    themeButton.textContent = theme === "dark" ? "☼" : "☾";
    themeButton.setAttribute("aria-label", theme === "dark" ? (lang === "bg" ? "Светла тема" : "Switch to light theme") : (lang === "bg" ? "Тъмна тема" : "Switch to dark theme"));
    document.querySelector('meta[name="theme-color"]').setAttribute("content", theme === "dark" ? "#0a101a" : "#f4f6ef");
    savePreference("dyrakarmylab-theme", theme);
  }
  themeButton.addEventListener("click", () => {
    theme = theme === "dark" ? "light" : "dark";
    updateTheme();
  });

  for (const filter of filters) {
    filter.addEventListener("click", () => {
      const current = filter.dataset.filter;
      for (const btn of filters) {
        const selected = btn === filter;
        btn.classList.toggle("active", selected);
        btn.setAttribute("aria-pressed", selected ? "true" : "false");
      }
      for (const card of cards) {
        card.hidden = current !== "all" && card.dataset.category !== current;
      }
    });
  }

  function normalize(value) {
    return String(value || "").normalize("NFKC").toLocaleLowerCase();
  }
  function updateCatalog() {
    if (!catalogInput || !catalogStatus || !catalogEmpty) return;
    const terms = normalize(catalogInput.value).trim().split(/\s+/).filter(Boolean);
    let shown = 0;
    for (const card of catalogCards) {
      const bilingual = Array.from(card.querySelectorAll("[data-bg][data-en]"))
        .map(el => el.dataset.bg + " " + el.dataset.en).join(" ");
      const haystack = normalize([card.textContent, bilingual, card.dataset.repository].join(" "));
      const match = (catalogType === "all" || card.dataset.kind === catalogType)
        && terms.every(term => haystack.includes(term));
      card.hidden = !match;
      if (match) shown += 1;
    }
    catalogStatus.textContent = lang === "bg"
      ? shown + " от " + catalogCards.length + " записа · проверено на 25.12.2026"
      : shown + " of " + catalogCards.length + " entries · checked 25 Dec 2026";
    catalogEmpty.hidden = shown !== 0;
  }
  if (catalogInput) {
    catalogInput.addEventListener("input", updateCatalog);
    for (const button of catalogFilters) {
      button.addEventListener("click", () => {
        catalogType = button.dataset.catalogFilter;
        for (const choice of catalogFilters) {
          const selected = choice === button;
          choice.classList.toggle("active", selected);
          choice.setAttribute("aria-pressed", selected ? "true" : "false");
        }
        updateCatalog();
      });
    }
  }

  let frameScheduled = false;
  function paintProgress() {
    const max = root.scrollHeight - window.innerHeight;
    progress.style.width = (max > 0 ? Math.max(0, Math.min(100, window.scrollY / max * 100)) : 0) + "%";
    frameScheduled = false;
  }
  window.addEventListener("scroll", () => {
    if (!frameScheduled) {
      frameScheduled = true;
      requestAnimationFrame(paintProgress);
    }
  }, {passive: true});
  window.addEventListener("resize", paintProgress);
  updateLanguage();
  updateTheme();
  paintProgress();
})();
