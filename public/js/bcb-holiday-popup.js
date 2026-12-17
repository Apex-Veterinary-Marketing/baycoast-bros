/* Christmas 2026 pop-up (new, not from the WordPress site).
   Shows on every visit to the homepage, and once per browser session on the other pages
   (never on the Christmas Lights page itself),
   and never after the end date in data-bcb-popup-end. Everything lives inside this IIFE,
   so its names can't collide with other inline scripts (the duplicate `const now` bug). */
(function () {
  var popup = document.getElementById("bcb-holiday-popup");
  if (!popup) return;

  var endAt = Date.parse(popup.getAttribute("data-bcb-popup-end") || "");
  var storageKey = "bcbHolidayPopup2026Dismissed";
  var onTargetPage = /\/christmas-light-installation-in-land-o-lakes-fl\/?$/.test(location.pathname);
  var onHome = /^\/(baycoast-bros\/?)?$/.test(location.pathname); // "/" (or the GitHub Pages base path)

  function seen() {
    try { return sessionStorage.getItem(storageKey) === "1"; } catch (e) { return false; }
  }
  function remember() {
    try { sessionStorage.setItem(storageKey, "1"); } catch (e) {}
  }

  if (!isFinite(endAt) || Date.now() >= endAt) { popup.remove(); return; }
  if (onTargetPage || (seen() && !onHome)) return;

  var lastFocus = null;
  function close() {
    popup.hidden = true;
    document.documentElement.classList.remove("bcb-holiday-popup-open");
    document.removeEventListener("keydown", onKey);
    remember();
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function onKey(e) {
    if (e.key === "Escape") close();
  }

  popup.addEventListener("click", function (e) {
    var t = e.target;
    if (t instanceof Element && t.closest("[data-bcb-popup-close]")) close();
    else if (t instanceof Element && t.closest(".bcb-holiday-popup__btn")) remember();
  });

  window.setTimeout(function () {
    lastFocus = document.activeElement;
    popup.hidden = false;
    document.documentElement.classList.add("bcb-holiday-popup-open");
    document.addEventListener("keydown", onKey);
    var btn = popup.querySelector(".bcb-holiday-popup__btn");
    if (btn) btn.focus({ preventScroll: true });
  }, 1200);
})();
