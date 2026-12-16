/* Strony z dokumentami: na telefonie spis treści jest domyślnie zwinięty (bez JavaScriptu zostaje rozwinięty),
   menu języków zamyka się po kliknięciu obok albo klawiszem Escape. */
(function () {
  "use strict";
  var toc = document.querySelector("#toc details");
  if (toc && window.matchMedia && !window.matchMedia("(min-width: 64.01rem)").matches) toc.removeAttribute("open");
  if (toc) {
    toc.addEventListener("click", function (event) {
      if (event.target.closest("a") && !window.matchMedia("(min-width: 64.01rem)").matches) toc.removeAttribute("open");
    });
  }
  document.addEventListener("click", function (event) {
    document.querySelectorAll("details.lang-menu[open]").forEach(function (menu) {
      if (!menu.contains(event.target)) menu.open = false;
    });
  });
  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape") return;
    var open = document.querySelector("details.lang-menu[open]");
    if (open) {
      open.open = false;
      open.querySelector("summary").focus();
    }
  });
})();
