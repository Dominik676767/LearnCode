/* Strona główna: edytor z przykładami kodu z aplikacji (assets/js/samples.js).
   „Sprawdź kod” pokazuje wynik przykładowego programu — nic nie jest wysyłane ani uruchamiane na serwerze. */
(function () {
  "use strict";
  var DATA = window.LC_SAMPLES;
  var tablist = document.querySelector(".editor-tabs");
  var code = document.getElementById("editor-code");
  var output = document.getElementById("console");
  var run = document.getElementById("run");
  if (!DATA || !tablist || !code || !output || !run) return;

  // Zakładka Pythona pokazuje kod z ekranu powitalnego aplikacji (jego wynik to hasło z nagłówka strony).
  var ORDER = ["welcome", "javascript", "typescript", "java", "c", "cpp", "csharp", "go", "rust", "ruby", "php", "html_css"];
  var ALIAS = { python: "welcome" };
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var state = { key: "welcome", timer: null };

  var KEYWORDS = {
    welcome: "def class return if elif else for while in import from as with try except finally lambda None True False and or not pass",
    javascript: "const let var function return if else for while of in new class import from export async await typeof",
    typescript: "const let var function return if else for while of in new class import from export async await typeof string number boolean interface type",
    java: "public private protected class static void int new return import package final",
    c: "int void return char float double struct const unsigned",
    cpp: "int void return char float double struct class const using namespace auto",
    csharp: "using class static void public private string int new return namespace var",
    go: "package import func var const return if for range type struct",
    rust: "fn let mut pub use struct impl return if for in match",
    ruby: "def end class if else do while return",
    php: "echo function return if else foreach as"
  };

  function sample(key, lang) {
    var table = DATA[lang] || DATA.pl;
    return table.samples[key] || DATA.pl.samples[key];
  }
  function ui(lang) { return (DATA[lang] || DATA.pl).ui; }
  function lang() { return window.LC ? window.LC.lang : "pl"; }

  function escape(text) {
    return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function span(cls, text) { return '<span class="' + cls + '">' + escape(text) + "</span>"; }

  function highlightLine(line, key) {
    if (key === "html_css") {
      var tags = /(<\/?)([a-zA-Z][a-zA-Z0-9]*)|\s([a-zA-Z-]+)=("[^"]*")/g;
      var out = "";
      var from = 0;
      var found;
      while ((found = tags.exec(line))) {
        out += escape(line.slice(from, found.index));
        out += found[2] ? escape(found[1]) + span("t-tag", found[2])
          : " " + span("t-attr", found[3]) + "=" + span("t-str", found[4]);
        from = found.index + found[0].length;
      }
      return out + escape(line.slice(from));
    }
    var keywords = (KEYWORDS[key] || "").split(" ");
    var hashComment = key === "welcome" || key === "ruby";
    var pattern = /(\/\/.*$|#.*$|<\?php|[fF]?"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`|\b\d+(?:\.\d+)?\b|[A-Za-z_][A-Za-z0-9_]*!?)/g;
    var html = "";
    var last = 0;
    var match;
    while ((match = pattern.exec(line))) {
      var token = match[0];
      html += escape(line.slice(last, match.index));
      last = match.index + token.length;
      var next = line.slice(last).trimStart().charAt(0);
      if (token.indexOf("//") === 0 || (token.charAt(0) === "#" && hashComment)) html += span("t-com", token);
      else if (token.charAt(0) === "#") html += span("t-pre", token);          // #include w C i C++
      else if (token === "<?php") html += span("t-pre", token);
      else if (/^[fF]?["'`]/.test(token)) html += span("t-str", token);
      else if (/^\d/.test(token)) html += span("t-num", token);
      else if (keywords.indexOf(token) >= 0) html += span("t-kw", token);
      else if (token.slice(-1) === "!" || next === "(") html += span("t-fn", token);
      else html += escape(token);
    }
    return html + escape(line.slice(last));
  }

  function renderCode() {
    var item = sample(state.key, lang());
    code.innerHTML = "<code>" + item.code.split("\n").map(function (line) {
      return '<span class="ln"></span>' + highlightLine(line, state.key);
    }).join("\n") + "</code>";
    code.setAttribute("aria-labelledby", "tab-" + state.key);
  }

  function line(text, cls) {
    var p = document.createElement("p");
    p.className = cls;
    p.textContent = text;
    output.appendChild(p);
  }

  function resetConsole() {
    clearTimeout(state.timer);
    run.removeAttribute("aria-busy");
    output.textContent = "";
    line(ui(lang()).placeholder, "c-muted");
    var labels = ui(lang());
    document.querySelectorAll("[data-ui]").forEach(function (el) {
      var key = el.getAttribute("data-ui");
      if (key === "run") el.textContent = state.key === "html_css" ? labels.preview : labels.run;
      else if (labels[key]) el.textContent = labels[key];
    });
  }

  function execute() {
    if (run.getAttribute("aria-busy") === "true") return;
    var labels = ui(lang());
    var item = sample(state.key, lang());
    output.textContent = "";
    if (state.key === "html_css") {
      var pane = document.createElement("div");
      pane.className = "preview-pane";
      var title = document.createElement("h4");
      title.textContent = item.preview.h1;
      var lead = document.createElement("p");
      lead.textContent = item.preview.lead;
      pane.appendChild(title);
      pane.appendChild(lead);
      output.appendChild(pane);
      return;
    }
    run.setAttribute("aria-busy", "true");
    line(labels.safe, "c-muted");
    state.timer = setTimeout(function () {
      output.textContent = "";
      line(item.output, "c-out");
      line(labels.exit + " 0", "c-muted");
      run.removeAttribute("aria-busy");
    }, reduceMotion ? 0 : 700);
  }

  function select(key, focus) {
    key = ALIAS[key] || key;
    if (ORDER.indexOf(key) < 0) return;
    state.key = key;
    tablist.querySelectorAll("[role=tab]").forEach(function (tab) {
      var active = tab.getAttribute("data-key") === key;
      tab.setAttribute("aria-selected", active ? "true" : "false");
      tab.tabIndex = active ? 0 : -1;
      if (active) {
        // Przewija tylko pasek zakładek (nie całą stronę), żeby wybrana zakładka była widoczna.
        var t = tab.getBoundingClientRect();
        var bar = tablist.getBoundingClientRect();
        if (t.left < bar.left) tablist.scrollLeft -= bar.left - t.left + 8;
        else if (t.right > bar.right - 32) tablist.scrollLeft += t.right - bar.right + 40;
        if (focus) tab.focus({ preventScroll: true });
      }
    });
    renderCode();
    resetConsole();
  }

  function buildTabs() {
    tablist.textContent = "";
    ORDER.forEach(function (key) {
      var item = sample(key, "pl");
      var tab = document.createElement("button");
      tab.type = "button";
      tab.className = "editor-tab";
      tab.id = "tab-" + key;
      tab.setAttribute("role", "tab");
      tab.setAttribute("aria-controls", "editor-code");
      tab.setAttribute("data-key", key);
      tab.title = item.name;
      tab.textContent = item.file;
      tab.addEventListener("click", function () { select(key, false); });
      tablist.appendChild(tab);
    });
    tablist.addEventListener("keydown", function (event) {
      var index = ORDER.indexOf(state.key);
      var moves = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: ORDER.length - 1 };
      if (!(event.key in moves)) return;
      event.preventDefault();
      select(ORDER[(moves[event.key] + ORDER.length) % ORDER.length], true);
    });
  }

  buildTabs();
  run.hidden = false;
  run.addEventListener("click", execute);
  select("welcome", false);
  document.addEventListener("lc:lang", function () { renderCode(); resetConsole(); });

  // Lista plików w sekcji „12 języków”: wybrany plik otwiera się w edytorze.
  document.querySelectorAll("[data-sample]").forEach(function (link) {
    link.addEventListener("click", function (event) {
      event.preventDefault();
      select(link.getAttribute("data-sample"), false);
      document.getElementById("edytor").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
      var tab = document.getElementById("tab-" + state.key);
      if (tab) tab.focus({ preventScroll: true });
    });
  });
})();
