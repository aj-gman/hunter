// Sidebar reflow and Reading mode, owned by the site rather than by the
// sidebar-controls plugin: a plugin update replaces that plugin's templates,
// which is how the toggle reflow fix and the Reading mode button were lost on
// 14 Dec 2026. Everything here reads the plugin's classes but never patches it.
(function () {
  "use strict";

  var root = document.documentElement;
  // The panel fade is 0.35s; give it a little slack before re-measuring.
  var SETTLE_MS = 450;

  function settle() {
    window.dispatchEvent(new Event("resize"));
  }

  // While a toggle animates, mark the page so the content width eases (see
  // custom-style.scss) instead of jumping, then re-measure once it has settled.
  var glideTimer = null;
  function glide() {
    root.classList.add("sc-glide");
    if (glideTimer) window.clearTimeout(glideTimer);
    glideTimer = window.setTimeout(function () {
      root.classList.remove("sc-glide");
      settle();
    }, SETTLE_MS);
    settle();
  }

  // resizable-panes only re-measures the content width on window resize, so
  // without this the note stays one toggle behind and a reopened sidebar is
  // drawn over the text.
  document.addEventListener("click", function (event) {
    if (!event.target.closest || !event.target.closest(".sc-toggle")) return;
    glide();
  });

  // Reading mode: a button at the top centre of note pages that closes both
  // sidebars. Spacebar (ignored while typing) or scrolling back to the top
  // exits. It uses its own class, so the reader's remembered sidebar state is
  // neither read nor written.
  if (!document.querySelector(".sc-toggle")) return;
  if (document.getElementById("evidence-board")) return;
  var content = document.querySelector("main.content");
  if (!content || content.classList.contains("canvas-page")) return;

  var button = document.createElement("button");
  button.type = "button";
  button.className = "sc-reading";
  button.setAttribute("aria-pressed", "false");
  button.setAttribute("data-note", "Reading mode closes both sidebars. To exit reading mode, press Spacebar or scroll back up to the top of the page");
  button.textContent = "Reading mode";
  document.body.appendChild(button);

  var active = false;
  var scrolled = false;
  var enterTimer = null;

  function atTop() {
    return (window.scrollY || document.documentElement.scrollTop) < 40;
  }

  function update() {
    button.classList.toggle("sc-reading-show", !active && atTop());
    button.setAttribute("aria-pressed", String(active));
  }

  function enter() {
    if (active) return;
    active = true;
    scrolled = false;
    root.classList.add("rm-active");
    root.classList.remove("rm-settled");
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    update();
    // Fade the panels out first, then take them out of the layout and let the
    // note glide into the space.
    if (enterTimer) window.clearTimeout(enterTimer);
    enterTimer = window.setTimeout(function () {
      if (!active) return;
      root.classList.add("rm-settled");
      glide();
    }, SETTLE_MS);
  }

  function exit() {
    if (!active) return;
    active = false;
    if (enterTimer) window.clearTimeout(enterTimer);
    root.classList.remove("rm-active", "rm-settled");
    // Straight back, with no glide: the sidebar returns in the same frame, so
    // nothing is ever drawn over the text.
    settle();
    update();
  }

  button.addEventListener("click", enter);

  window.addEventListener("scroll", function () {
    var y = window.scrollY || document.documentElement.scrollTop;
    if (active) {
      if (y > 80) scrolled = true;
      else if (scrolled && y <= 2) exit();
    }
    update();
  }, { passive: true });

  document.addEventListener("keydown", function (event) {
    if (!active) return;
    if (event.key !== " " && event.code !== "Space") return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    var target = event.target;
    if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
    event.preventDefault();
    exit();
  });

  update();
})();
