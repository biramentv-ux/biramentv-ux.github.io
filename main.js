"use strict";
(() => {
  const root = document.documentElement;
  const langButton = document.querySelector("#language-button");
  const themeButton = document.querySelector("#theme-button");
  const progress = document.querySelector(".reading-progress");
  const filters = Array.from(document.querySelectorAll(".filter"));
  const cards = Array.from(document.querySelectorAll(".lab-card"));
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
    document.querySelector('meta[name="theme-color"]').setAttribute("content", theme === "dark" ? "#0c0f16" : "#f7f4ec");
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
