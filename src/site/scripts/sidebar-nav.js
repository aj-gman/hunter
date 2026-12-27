// Site navigation: hover flyouts over the published folder tree.
//
// The markup is rendered by components/user/filetree/afterTitle/01-sidebar-nav.njk
// (the dg-filetree plugin's own extension point), the look lives in the .snav
// rules at the end of custom-style.scss. Site-owned on purpose: a plugin update
// replaces the plugin's templates, and this navigation must survive that.
//
// Desktop (wide screen): a row opens a panel beside it, a folder
// inside that panel opens the next column beside its own row, so a deep path
// never pushes the page down. Pointer, click and keyboard all work.
// Narrow screens (the filetree overlay): the same rows become an accordion.
(function () {
  "use strict";

  var nav = document.querySelector(".snav");
  if (!nav) return;
  nav.classList.add("snav-js");

  var OPEN_MS = 90; // hover intent before a panel opens
  var CLOSE_MS = 240; // grace period while the pointer crosses a gap
  // Wide enough for columns beside the sidebar. Hover itself is decided per
  // event by pointerType, so a touchscreen laptop or tablet keeps working:
  // a finger opens a group by tapping it, a mouse by hovering it.
  var flyout = window.matchMedia("(min-width: 1001px)");

  var openTimer = null;
  var closeTimer = null;

  function rowOf(node) {
    return node.querySelector(":scope > .snav-row");
  }
  function panelOf(node) {
    return node.querySelector(":scope > .snav-panel");
  }
  function isGroup(node) {
    return node.classList.contains("snav-group");
  }
  function groups() {
    return nav.querySelectorAll(".snav-node.is-open");
  }

  // The open chain from the outermost section down to `node`.
  function chainOf(node) {
    var chain = [];
    var current = node;
    while (current) {
      if (current.classList && current.classList.contains("snav-group")) chain.unshift(current);
      current = current.parentElement && current.parentElement.closest(".snav-node.snav-group");
    }
    return chain;
  }

  // Keep a column beside its row and inside the window. When the deepest column
  // would run off the right edge, the whole open chain slides left together so
  // the gaps between columns survive; the chain never slides over the sidebar.
  function place(node) {
    var panel = panelOf(node);
    if (!panel) return;
    var margin = 10;
    var chain = chainOf(node);

    chain.forEach(function (n) {
      var p = panelOf(n);
      if (!p) return;
      p.style.marginLeft = "";
      p.style.marginTop = "";
      p.style.left = "";
      p.style.right = "";
    });

    var rect = panel.getBoundingClientRect();
    var over = rect.right - (window.innerWidth - margin);
    if (over > 0) {
      // Slide the outermost column (its children travel with it) but never back
      // over the sidebar itself.
      var topPanel = panelOf(chain[0]);
      var navRight = nav.getBoundingClientRect().right;
      var slack = topPanel
        ? Math.max(0, topPanel.getBoundingClientRect().left - navRight - 4)
        : 0;
      var shift = Math.min(over, slack);
      if (shift > 0 && topPanel) {
        topPanel.style.marginLeft = -shift + "px";
        rect = panel.getBoundingClientRect();
      }
      // A chain too deep for the window: the last column takes what is left and
      // sits on top of its parent rather than off the screen.
      var still = rect.right - (window.innerWidth - margin);
      if (still > 0) panel.style.marginLeft = -still + "px";
      rect = panel.getBoundingClientRect();
    }

    var below = rect.bottom - (window.innerHeight - margin);
    if (below > 0) panel.style.marginTop = -below + "px";
  }

  function open(node) {
    if (!isGroup(node)) return;
    closeOthers(node);
    if (node.classList.contains("is-open")) {
      place(node);
      return;
    }
    node.classList.add("is-open");
    var row = rowOf(node);
    if (row) row.setAttribute("aria-expanded", "true");
    place(node);
  }

  function close(node) {
    if (!node.classList.contains("is-open")) return;
    node.classList.remove("is-open");
    var row = rowOf(node);
    if (row) row.setAttribute("aria-expanded", "false");
    var panel = panelOf(node);
    if (panel) {
      panel.style.marginLeft = "";
      panel.style.marginTop = "";
      panel.style.left = "";
      panel.style.right = "";
    }
    // Children of a closed column are no longer reachable: close them too.
    node.querySelectorAll(".snav-node.is-open").forEach(function (child) {
      close(child);
    });
  }

  // Keep the columns that lead to `node` (its ancestors) and close the rest.
  function closeOthers(node) {
    groups().forEach(function (other) {
      if (other !== node && !other.contains(node)) close(other);
    });
  }

  function closeAll() {
    groups().forEach(close);
  }

  function clearTimers() {
    if (openTimer) window.clearTimeout(openTimer);
    if (closeTimer) window.clearTimeout(closeTimer);
    openTimer = closeTimer = null;
  }

  function scheduleOpen(node) {
    clearTimers();
    openTimer = window.setTimeout(function () {
      open(node);
    }, OPEN_MS);
  }

  function scheduleClose() {
    if (openTimer) window.clearTimeout(openTimer);
    if (closeTimer) window.clearTimeout(closeTimer);
    closeTimer = window.setTimeout(closeAll, CLOSE_MS);
  }

  // Counts: how many pages sit under a folder, shown beside its name.
  nav.querySelectorAll(".snav-group").forEach(function (node) {
    var count = panelOf(node).querySelectorAll(".snav-leaf").length;
    var badge = rowOf(node).querySelector(".snav-count");
    if (badge) badge.textContent = count || "";
  });

  // Mark the section and page the reader is on.
  (function markCurrent() {
    var here = location.pathname.replace(/\/+$/, "") || "/";
    nav.querySelectorAll("a.snav-row[href]").forEach(function (link) {
      var path;
      try {
        path = new URL(link.getAttribute("href"), location.href).pathname;
      } catch (e) {
        return;
      }
      if ((path.replace(/\/+$/, "") || "/") !== here) return;
      link.parentElement.classList.add("is-current");
      var parent = link.closest(".snav-node.snav-group");
      while (parent) {
        parent.classList.add("has-current");
        parent = parent.parentElement.closest(".snav-node.snav-group");
      }
    });
  })();

  // --- Pointer -----------------------------------------------------------
  nav.addEventListener("pointerover", function (event) {
    if (event.pointerType && event.pointerType !== "mouse") return;
    if (!flyout.matches) return;
    var node = event.target.closest(".snav-node");
    if (!node || !nav.contains(node)) return;
    if (isGroup(node)) {
      if (node.classList.contains("is-open")) clearTimers();
      else scheduleOpen(node);
    } else {
      // Over a page: keep the branch it belongs to, drop the rest.
      clearTimers();
      closeOthers(node);
    }
  });

  nav.addEventListener("pointerleave", function () {
    if (!flyout.matches) return;
    scheduleClose();
  });

  // --- Click (mouse, touch, keyboard activation) --------------------------
  nav.addEventListener("click", function (event) {
    var row = event.target.closest(".snav-row");
    if (!row || !nav.contains(row)) return;
    var node = row.closest(".snav-node");
    if (!isGroup(node)) return; // page rows are plain links
    event.preventDefault();
    clearTimers();
    if (node.classList.contains("is-open")) {
      close(node);
    } else {
      open(node);
      // Tapping a group inside the mobile accordion closes its siblings.
      if (!flyout.matches) closeOthers(node);
    }
  });

  // --- Keyboard ----------------------------------------------------------
  function rowsOf(panel) {
    return Array.prototype.filter.call(
      panel.querySelectorAll(".snav-row"),
      function (row) {
        // Only rows in this column: not inside a nested panel.
        return row.parentElement.closest(".snav-panel") === panel;
      }
    );
  }

  function focusRow(node) {
    var row = rowOf(node);
    if (row) row.focus();
  }

  nav.addEventListener("focusin", function (event) {
    var node = event.target.closest(".snav-node");
    if (!node) return;
    if (isGroup(node)) open(node);
    else closeOthers(node);
  });

  nav.addEventListener("focusout", function (event) {
    var node = event.target.closest(".snav-node");
    if (!node) return;
    var next = event.relatedTarget;
    if (next && node.contains(next)) return;
    // Leaving a column closes it, unless focus went somewhere else in the nav.
    window.setTimeout(function () {
      if (!nav.contains(document.activeElement)) closeAll();
      else if (isGroup(node) && !node.contains(document.activeElement)) close(node);
    }, 0);
  });

  nav.addEventListener("keydown", function (event) {
    var row = event.target.closest(".snav-row");
    if (!row) return;
    var node = row.closest(".snav-node");
    var panel = node.parentElement.closest(".snav-panel");
    var key = event.key;

    if (key === "Escape") {
      var section = node.closest(".snav-bar > .snav-node") || node;
      closeAll();
      focusRow(section);
      event.preventDefault();
      return;
    }

    if (key === "ArrowRight" || key === "ArrowDown") {
      if (isGroup(node) && (key === "ArrowRight" || !node.classList.contains("is-open"))) {
        open(node);
        var first = rowsOf(panelOf(node))[0];
        if (first) {
          first.focus();
          event.preventDefault();
        }
        return;
      }
    }

    if (key === "ArrowLeft") {
      if (panel) {
        close(node.closest(".snav-node.snav-group"));
        focusRow(node.closest(".snav-node.snav-group"));
        event.preventDefault();
      }
      return;
    }

    if (key === "ArrowUp" || key === "ArrowDown") {
      var list = rowsOf(panel || nav);
      var index = list.indexOf(row);
      var target = list[index + (key === "ArrowDown" ? 1 : -1)];
      if (target) {
        target.focus();
        event.preventDefault();
      }
    }
  });

  // A panel sized to the window stays put when the page is resized or the
  // sidebar is toggled; recompute, or drop the flyouts when they stop applying.
  var reflow = null;
  window.addEventListener("resize", function () {
    if (reflow) window.clearTimeout(reflow);
    reflow = window.setTimeout(function () {
      if (!flyout.matches) closeAll();
      else groups().forEach(place);
    }, 120);
  });

  flyout.addEventListener("change", function () {
    closeAll();
  });
})();
