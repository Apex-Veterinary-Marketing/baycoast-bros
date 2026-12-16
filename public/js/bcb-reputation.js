/* How'd We Do? page (new, not from the WordPress site): thumbs up -> review links, thumbs down -> feedback form. */
(function () {
  var root = document.querySelector("[data-bcb-rep]");
  if (!root) return;
  function show(stage) {
    root.querySelectorAll("[data-bcb-rep-stage]").forEach(function (el) {
      el.hidden = el.getAttribute("data-bcb-rep-stage") !== stage;
    });
    var heading = root.querySelector('[data-bcb-rep-stage="' + stage + '"] h2');
    if (heading) { heading.setAttribute("tabindex", "-1"); heading.focus({ preventScroll: true }); }
  }
  root.addEventListener("click", function (e) {
    var btn = e.target instanceof Element ? e.target.closest("[data-bcb-rep-go]") : null;
    if (btn) show(btn.getAttribute("data-bcb-rep-go"));
  });
})();
