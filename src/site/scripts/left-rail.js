// The left column, after the navigation moved to the top bar.
//
// Site-owned, like the navigation. With the tree in a bar across the top, the
// left column keeps the site title, the search, the two shortcuts and the
// note's page index; this moves those into a rail of their own and puts them
// back where they came from on narrow screens, where the column is the
// plugin's slide-in overlay again.
(function () {
  "use strict";

  var wide = window.matchMedia("(min-width: 1001px)");
  var rail = null;
  var moved = [];

  function take(el, into, cls) {
    if (!el || !into || !el.parentElement) return null;
    moved.push({ el: el, home: el.parentElement, after: el.nextElementSibling });
    if (cls) el.classList.add(cls);
    into.appendChild(el);
    return el;
  }


  // Where the captures live: beside this script, not at the domain root, so the
  // /hunter/ prefix survives.
  function railBase() {
    var self = document.currentScript ||
      document.querySelector('script[src*="left-rail.js"]');
    if (self && self.src) {
      try { return new URL("../img/rail/", self.src).href; } catch (e) {}
    }
    return "/hunter/img/rail/";
  }

  function metaContent(name) {
    var meta = document.querySelector('meta[name="' + name + '"]');
    return meta ? (meta.getAttribute("content") || "").trim() : "";
  }

  // Both cards are a capture of the page they open, filled edge to edge, with
  // the label over it: the sheet's version under its label, the map's last
  // updated date under its own. A capture with no matching version shows as a
  // missing image, which is the reminder that it has gone stale.
  function decorate(link) {
    var href = link.getAttribute("href") || "";
    var base = railBase();
    var isSheet = /\/sheet\/?$/.test(href);
    var isMap = /\/map\/?$/.test(href);
    if (!isSheet && !isMap) return;

    var text = document.createElement("span");
    text.className = "rail-text";
    while (link.firstChild) text.appendChild(link.firstChild);
    link.appendChild(text);

    var second = isSheet ? metaContent("sheet-version") : metaContent("map-updated");
    if (second) {
      var tag = document.createElement("span");
      tag.className = "rail-version";
      tag.textContent = second;
      text.appendChild(tag);
    }

    var thumb = document.createElement("span");
    thumb.className = "rail-thumb";
    thumb.setAttribute("aria-hidden", "true");
    thumb.style.backgroundImage = 'url("' + base +
      (isSheet ? "sheet-thumb-" + second + ".webp" : "map-thumb.webp") + '")';
    link.appendChild(thumb);
  }

  // Back to the plain link when the rail goes away.
  function undecorate(link) {
    Array.prototype.forEach.call(
      link.querySelectorAll(".rail-thumb, .rail-version"),
      function (extra) { extra.remove(); }
    );
    var text = link.querySelector(".rail-text");
    if (!text) return;
    while (text.firstChild) link.insertBefore(text.firstChild, text);
    text.remove();
  }

  function build() {
    if (!wide.matches) { restore(); return; }
    if (rail && document.contains(rail)) return;

    var tools = document.querySelector(".dg-nav-tools-content");
    if (!tools) return;

    var heading = tools.querySelector("h1");
    var brand = heading ? heading.closest("a") || heading.parentElement : null;
    var search = tools.querySelector(".search-button");
    var links = Array.prototype.slice.call(tools.querySelectorAll(".sheet-nav-link"));
    var toc = document.querySelector("#page-panel .sidebar-container .toc");
    // A note with no headings has an empty index: no index block, no divider.
    if (toc && !toc.querySelector('.toc-container a[href^="#"]')) toc = null;

    rail = document.createElement("aside");
    rail.id = "left-rail";
    rail.setAttribute("aria-label", "Wiki");
    document.body.appendChild(rail);

    take(brand, rail, "rail-brand");
    take(search, rail);
    links.forEach(function (link) {
      take(link, rail);
      decorate(link);
    });
    if (toc) {
      var box = document.createElement("div");
      box.className = "rail-toc";
      rail.appendChild(box);
      take(toc, box);
    }

    document.documentElement.classList.add("rail-on");
  }

  function restore() {
    if (rail && moved.length) {
      // Reverse order, so each element goes back in front of the sibling it
      // was taken from.
      for (var i = moved.length - 1; i >= 0; i--) {
        var item = moved[i];
        if (item.el.classList && item.el.classList.contains("sheet-nav-link")) {
          undecorate(item.el);
        }
        if (item.after && item.after.parentElement === item.home) {
          item.home.insertBefore(item.el, item.after);
        } else {
          item.home.appendChild(item.el);
        }
        item.el.classList.remove("rail-brand");
      }
    }
    moved = [];
    if (rail) {
      rail.remove();
      rail = null;
    }
    document.documentElement.classList.remove("rail-on");
  }

  // The sidebar's tools panel is filled by the plugin after this script runs,
  // so wait for it instead of building once and giving up.
  function boot() {
    var tries = 0;
    (function wait() {
      // The file tree is fetched and built after this script runs, so the
      // sidebar and its tools panel can both arrive late.
      if (!document.querySelector(".filetree-sidebar") ||
          !document.querySelector(".dg-nav-tools-content")) {
        if (++tries > 200) return;
        window.setTimeout(wait, 100);
        return;
      }
      build();
      if (wide.addEventListener) wide.addEventListener("change", build);
      else if (wide.addListener) wide.addListener(build);
    })();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
