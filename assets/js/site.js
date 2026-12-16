/* LearnCode — wybór języka strony (PL, EN, DE, IT, FR).
   Polski tekst jest w HTML, pozostałe języki w słowniku window.LC_I18N (plik assets/js/i18n/<strona>.js).
   Język: parametr ?lang=…, a bez niego — język przeglądarki (inne niż 5 obsługiwanych → angielski).
   Nic nie jest zapisywane w przeglądarce (bez cookies i localStorage). */
(function () {
  "use strict";
  var LANGS = ["pl", "en", "de", "it", "fr"];
  var dict = window.LC_I18N || {};
  var root = document.documentElement;
  var originals = new Map();
  var originalAttrs = new Map();
  var originalHrefs = new Map();
  var metaDescription = document.querySelector('meta[name="description"]');
  var originalTitle = document.title;
  var originalDescription = metaDescription ? metaDescription.getAttribute("content") : "";
  var current = "pl";

  function fromQuery() {
    var match = /[?&]lang=([a-z]{2})(?:&|$)/.exec(location.search);
    return match && LANGS.indexOf(match[1]) >= 0 ? match[1] : null;
  }

  function fromBrowser() {
    var prefs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ""];
    for (var i = 0; i < prefs.length; i++) {
      var code = String(prefs[i] || "").slice(0, 2).toLowerCase();
      if (LANGS.indexOf(code) >= 0) return code;
    }
    return "en";
  }

  function text(key, lang) {
    var table = dict[lang];
    return lang !== "pl" && table && Object.prototype.hasOwnProperty.call(table, key) ? table[key] : null;
  }

  function apply(lang) {
    current = lang;
    root.setAttribute("lang", lang);
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      if (!originals.has(el)) originals.set(el, el.innerHTML);
      var value = text(el.getAttribute("data-i18n"), lang);
      el.innerHTML = value !== null ? value : originals.get(el);
    });
    document.querySelectorAll("[data-i18n-attr]").forEach(function (el) {
      el.getAttribute("data-i18n-attr").split(";").forEach(function (pair) {
        var parts = pair.split(":");
        var attr = parts[0].trim();
        var id = el.getAttribute("data-i18n-attr") + "|" + attr;
        if (!originalAttrs.has(el)) originalAttrs.set(el, {});
        var saved = originalAttrs.get(el);
        if (!(id in saved)) saved[id] = el.getAttribute(attr);
        var value = text(parts[1].trim(), lang);
        el.setAttribute(attr, value !== null ? value : saved[id]);
      });
    });
    document.querySelectorAll("[data-href-lang]").forEach(function (el) {
      if (!originalHrefs.has(el)) originalHrefs.set(el, el.getAttribute("href"));
      el.setAttribute("href", lang === "pl" ? originalHrefs.get(el)
        : el.getAttribute("data-href-lang").replace("{lang}", lang));
    });
    var title = text("meta.title", lang);
    document.title = title !== null ? title : originalTitle;
    if (metaDescription) {
      var description = text("meta.description", lang);
      metaDescription.setAttribute("content", description !== null ? description : originalDescription);
    }
    document.querySelectorAll("[data-lang-current]").forEach(function (el) { el.textContent = lang.toUpperCase(); });
    document.querySelectorAll("[data-lang]").forEach(function (link) {
      if (link.getAttribute("data-lang") === lang) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
    document.dispatchEvent(new CustomEvent("lc:lang", { detail: { lang: lang } }));
  }

  function closeMenus(except) {
    document.querySelectorAll("details.lang-menu[open]").forEach(function (menu) {
      if (menu !== except) menu.open = false;
    });
  }

  document.querySelectorAll("[data-lang]").forEach(function (link) {
    link.addEventListener("click", function (event) {
      event.preventDefault();
      var lang = link.getAttribute("data-lang");
      apply(lang);
      try {
        var url = new URL(location.href);
        url.searchParams.set("lang", lang);
        history.replaceState(null, "", url.pathname + url.search + url.hash);
      } catch (ignore) { /* stare przeglądarki: język zmienia się bez zmiany adresu */ }
      var menu = link.closest("details");
      if (menu) {
        menu.open = false;
        menu.querySelector("summary").focus();
      }
    });
  });
  document.addEventListener("click", function (event) {
    closeMenus(event.target.closest ? event.target.closest("details.lang-menu") : null);
  });
  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape") return;
    var open = document.querySelector("details.lang-menu[open]");
    if (open) {
      open.open = false;
      open.querySelector("summary").focus();
    }
  });

  window.LC = {
    langs: LANGS,
    get lang() { return current; },
    t: function (key, fallback) { var value = text(key, current); return value !== null ? value : fallback; }
  };
  apply(fromQuery() || fromBrowser());
})();
