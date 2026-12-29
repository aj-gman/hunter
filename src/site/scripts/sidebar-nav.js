// Site navigation: hover flyouts over the published folder tree.
//
// The site's own code, loaded from pageheader.njk like the reading mode and the
// sidebar reflow, so a dg-filetree plugin or template update cannot take it
// away. It builds the navigation from the same tree HTML the sidebar already
// fetches (/filetree.html), so folders, order and links stay exactly as
// published: no section list, no fixed order, no fixed depth.
//
// Desktop (wide screen): a row opens a column beside it, a folder inside that
// column opens the next column beside its own row, so a deep path never pushes
// the page down. Pointer, click and keyboard all work. Narrow screens (the
// filetree overlay): the same rows become an accordion.
(function () {
  "use strict";

  var sidebar = null;
  var host = null;
  var nav = null;

  // The plugin nests the tree inside the sidebar's tools content, so the folder
  // is not always a direct child, and it fills that content after this script
  // runs. Look for it at any depth, and wait for it when it is not there yet.
  function findHost() {
    sidebar = document.querySelector(".filetree-sidebar");
    host = sidebar && sidebar.querySelector(".folder");
    return !!host;
  }

  var OPEN_MS = 90; // hover intent before a panel opens
  var CLOSE_MS = 240; // grace period while the pointer crosses a gap
  // Wide enough for columns beside the sidebar. Hover itself is decided per
  // event by pointerType, so a touchscreen laptop or tablet keeps working:
  // a finger opens a group by tapping it, a mouse by hovering it.
  var flyout = window.matchMedia("(min-width: 1001px)");
  // Same breakpoint: at this width the navigation is a bar across the top of
  // the page and its panels hang below it.
  var bar = flyout;

  var openTimer = null;
  var closeTimer = null;
  // A panel the pointer just opened, so the click that follows a hover does
  // not immediately close it again.
  var hoverOpened = { node: null, at: 0 };
  // Escape closes everything and puts focus back on the section row; that
  // focus must not open the section again.
  var suppressFocusOpen = false;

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

  // In the top bar the first panel hangs below its section (CSS), and every
  // panel after it opens beside its parent row (CSS). This only keeps the open
  // chain inside the window: slide it left when the deepest panel would run off
  // the right edge, and lift it when it would run off the bottom.
  function placeBar(node) {
    var chain = chainOf(node);
    var margin = 10;
    chain.forEach(function (n) {
      var p = panelOf(n);
      if (!p) return;
      p.style.marginLeft = "";
      p.style.marginTop = "";
    });
    var first = panelOf(chain[0]);
    var deepest = panelOf(chain[chain.length - 1]);
    if (!first || !deepest) return;

    var rect = deepest.getBoundingClientRect();
    var over = rect.right - (window.innerWidth - margin);
    if (over > 0) {
      // Slide the section's panel (its children travel with it) but never off
      // the left edge.
      var slack = Math.max(0, first.getBoundingClientRect().left - margin);
      var shift = Math.min(over, slack);
      if (shift > 0) first.style.marginLeft = -shift + "px";
      var still = deepest.getBoundingClientRect().right - (window.innerWidth - margin);
      if (still > 0) deepest.style.marginLeft = -still + "px";
    }

    var below = deepest.getBoundingClientRect().bottom - (window.innerHeight - margin);
    if (below > 0) deepest.style.marginTop = -below + "px";
    var firstBelow = first.getBoundingClientRect().bottom - (window.innerHeight - margin);
    if (firstBelow > 0) first.style.marginTop = -firstBelow + "px";
  }

  function open(node, viaHover) {
    if (!isGroup(node)) return;
    closeOthers(node);
    if (node.classList.contains("is-open")) {
      if (bar.matches) placeBar(node);
      else if (flyout.matches) place(node);
      return;
    }
    node.classList.add("is-open");
    hoverOpened = viaHover ? { node: node, at: Date.now() } : { node: null, at: 0 };
    var row = rowOf(node);
    if (row) row.setAttribute("aria-expanded", "true");
    // Only the wide layout places a column beside its row. The narrow
    // accordion is in the flow, so there is nothing to place there.
    if (bar.matches) placeBar(node);
    else if (flyout.matches) place(node);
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
      open(node, true);
    }, OPEN_MS);
  }

  function scheduleClose() {
    if (openTimer) window.clearTimeout(openTimer);
    if (closeTimer) window.clearTimeout(closeTimer);
    closeTimer = window.setTimeout(closeAll, CLOSE_MS);
  }


  // --- Build the nav from the published tree ----------------------------
  // The sidebar already fetches /filetree.html; the same file is used here so
  // the navigation is exactly the published folders, in the published order.
  function parseTree(html) {
    var box = document.createElement("div");
    box.innerHTML = html;
    function items(container) {
      var out = [];
      Array.prototype.forEach.call(container.children, function (child) {
        if (child.tagName !== "DIV") return;
        if (child.classList.contains("folder")) {
          var nameEl = child.querySelector(".foldername");
          var kids = [];
          Array.prototype.forEach.call(child.children, function (sub) {
            if (sub.tagName === "DIV") kids = kids.concat(items(sub));
          });
          if (nameEl && nameEl.textContent.trim()) {
            out.push({ folder: true, name: nameEl.textContent.trim(), children: kids });
          } else {
            out = out.concat(kids);
          }
          return;
        }
        var link = child.classList.contains("notelink") ? child.querySelector("a.filename") : null;
        if (link) {
          out.push({ folder: false, name: link.textContent.trim(), href: link.getAttribute("href") });
          return;
        }
        out = out.concat(items(child));
      });
      return out;
    }
    return items(box);
  }

  function esc(text) {
    return String(text).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  function renderNode(node, depth) {
    if (node.folder) {
      var kids = node.children.map(function (k) { return renderNode(k, depth + 1); }).join("");
      if (!kids) return "";
      var name = esc(node.name);
      return '<li class="snav-node snav-group">' +
        '<button type="button" class="snav-row" aria-expanded="false">' +
        '<span class="snav-label">' + name + '</span>' +
        '<span class="snav-count" aria-hidden="true"></span>' +
        '<i class="snav-chev" data-lucide="chevron-right"></i>' +
        '</button>' +
        '<div class="snav-panel" role="group" aria-label="' + name + '">' +
        '<ul class="snav-col">' + kids + '</ul>' +
        '</div></li>';
    }
    return '<li class="snav-node snav-leaf">' +
      '<a class="snav-row" href="' + esc(node.href || "#") + '">' +
      '<span class="snav-label">' + esc(node.name) + '</span></a></li>';
  }

  // Narrow screens: the menu covers the whole width, so the backdrop and the
  // navbar's menu button are both underneath it. The menu closes itself.
  function addCloseButton() {
    if (!sidebar || sidebar.querySelector(".snav-close")) return;
    var close = document.createElement("button");
    close.type = "button";
    close.className = "snav-close";
    close.setAttribute("aria-label", "Close the menu");
    close.innerHTML = '<span>Menu</span>' +
      '<span class="snav-close-x" aria-hidden="true">&times;</span>';
    close.addEventListener("click", function () {
      // The backdrop carries the plugin's own close handler; the menu button
      // does the same job when there is no backdrop.
      var overlay = document.querySelector(".fullpage-overlay");
      if (overlay) { overlay.click(); return; }
      var menu = document.querySelector(".navbar-inner > span");
      if (menu) menu.click();
    });
    // The plugin wraps the sidebar's children in its own scroll column, and it
    // may do that before or after this runs. Inserting the row as that column's
    // first child keeps it at the top of the menu either way; appending it to
    // the sidebar put it under the whole tree whenever the wrapper came later.
    var box = sidebar.querySelector(".dg-nav-tools-content");
    if (box) box.insertBefore(close, box.firstChild);
    else sidebar.insertBefore(close, sidebar.firstChild);
  }

  // Narrow screens: the tree is an accordion, so the menu opens with the branch
  // that holds the page you are on already open, and the rest closed. On wide
  // screens the columns open on hover, and this does nothing.
  function revealCurrent() {
    if (flyout.matches) return;
    nav.querySelectorAll(".snav-node.has-current").forEach(function (node) {
      node.classList.add("is-open");
      var row = rowOf(node);
      if (row) row.setAttribute("aria-expanded", "true");
    });
  }

  function build(html) {
    var tree = parseTree(html);
    if (!tree.length) return false;
    var markup = '<nav class="snav snav-js" id="site-nav" aria-label="Wiki"><ul class="snav-bar">' +
      tree.map(function (node) { return renderNode(node, 0); }).join("") +
      '</ul></nav>';
    host.insertAdjacentHTML("beforebegin", markup);
    nav = sidebar.querySelector("#site-nav");
    if (!nav) return false;
    sidebar.classList.add("snav-ready");
    addCloseButton();
    try { wire(); } catch (err) { window.__snavErr = (err && err.message) || String(err); }
    if (window.lucide) {
      try { window.lucide.createIcons({ attrs: { class: ["svg-icon"] } }); } catch (e) {}
    }
    return true;
  }

  function start() {
    // The plugin fills this same element from the same file; read it if it has
    // already arrived, otherwise fetch it. One request either way.
    var injected = host.innerHTML && host.querySelector(".foldername");
    if (injected) {
      if (build(host.innerHTML)) return;
    }
    // The tree lives beside the styles and scripts, not at the domain root:
    // resolve it from this script's own URL so the /hunter/ prefix survives.
    var self = document.currentScript ||
      document.querySelector('script[src*="sidebar-nav.js"]');
    var treeUrl = "/filetree.html";
    if (self && self.src) {
      try { treeUrl = new URL("../filetree.html", self.src).href; } catch (e) {}
    }
    fetch(treeUrl)
      .then(function (res) { return res.ok ? res.text() : ""; })
      .then(function (html) { if (html) build(html); })
      .catch(function (err) { console.error("snav build:", err && err.message); });
  }

  function boot() {
    if (findHost()) { start(); return; }
    var tries = 0;
    var waiter = setInterval(function () {
      if (findHost()) { clearInterval(waiter); start(); }
      else if (++tries > 120) clearInterval(waiter);
    }, 100);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }

  function wire() {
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
        // The pointer opened it a moment ago: a click there keeps it open.
        if (hoverOpened.node === node && Date.now() - hoverOpened.at < 600) {
          hoverOpened = { node: null, at: 0 };
          return;
        }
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
      if (isGroup(node) && !suppressFocusOpen) open(node);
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
        suppressFocusOpen = true;
        closeAll();
        focusRow(section);
        window.setTimeout(function () { suppressFocusOpen = false; }, 0);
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
        else groups().forEach(bar.matches ? placeBar : place);
      }, 120);
    });

    flyout.addEventListener("change", function () {
      closeAll();
      revealCurrent();
    });

    // Counts: how many pages sit under a folder, shown beside its name.
    nav.querySelectorAll(".snav-group").forEach(function (node) {
      var count = panelOf(node).querySelectorAll(".snav-leaf").length;
      var badge = rowOf(node).querySelector(".snav-count");
      if (badge) badge.textContent = count || "";
    });

    try {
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
    } catch (e) {}
    // After the current page is marked, so the narrow accordion opens its branch.
    try { revealCurrent(); } catch (e) {}
  }
})();
