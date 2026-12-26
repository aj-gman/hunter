// Rome map: search over the city's rioni and quartieri, loaded after rome-overlays.js.
// Typing filters the list as you go: names that start with what you typed come first, then the ones that
// only contain it, and the typed letters are bold in every result. Picking a result fits the map to that
// neighbourhood and draws its border: a white line over the green stroke, with a soft glow in a slightly
// shifted colour so the stroke looks like it is slowly spreading out.
// Data: Roma Capitale, geoportale (WFS DIPAU:nuova_geografia_urbana_localita), the city's current urban
// geography of 22 rioni and 332 quartieri. Simplified to ~6 m so the file stays small; fetched on first use.
(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else if (root) { root.RomeNeighbourhoods = api; api.init(root); }
})(typeof window === "undefined" ? null : window, function () {
  "use strict";

  // Folded letters, so "Cinecitta'" and "Sant'Eustachio" match with or without the accent and the apostrophe.
  var ACCENTS = {
    "à": "a", "á": "a", "â": "a", "ä": "a", "ã": "a", "å": "a",
    "è": "e", "é": "e", "ê": "e", "ë": "e",
    "ì": "i", "í": "i", "î": "i", "ï": "i",
    "ò": "o", "ó": "o", "ô": "o", "ö": "o", "õ": "o",
    "ù": "u", "ú": "u", "û": "u", "ü": "u",
    "ç": "c", "ñ": "n", "ý": "y", "ÿ": "y"
  };

  function fold(ch) { return ACCENTS[ch] || ch; }

  // Search key: lowercase, accents folded, punctuation and spaces dropped. "at" maps each kept character
  // back to where it sits in the real name, which is what lets the bold land on the right letters.
  function prepare(text) {
    var key = "", at = [], low = String(text == null ? "" : text).toLowerCase();
    for (var i = 0; i < low.length; i++) {
      var c = fold(low.charAt(i));
      if (c >= "a" && c <= "z") { key += c; at.push(i); }
      else if (c >= "0" && c <= "9") { key += c; at.push(i); }
    }
    return { key: key, at: at };
  }

  // Ranked matches: names starting with the query first, then names that only contain it. Within each
  // group the list is alphabetical. Returns every match plus the total, so the panel can say how many
  // more there are than it shows.
  function match(items, query, limit) {
    var q = prepare(query).key;
    if (!q) return { list: [], total: 0 };
    var starts = [], inside = [];
    for (var i = 0; i < items.length; i++) {
      var pos = items[i].key.indexOf(q);
      if (pos < 0) continue;
      (pos === 0 ? starts : inside).push({ item: items[i], pos: pos });
    }
    var byName = function (a, b) { return a.item.name.localeCompare(b.item.name, "it", { sensitivity: "base" }); };
    starts.sort(byName);
    inside.sort(byName);
    var all = starts.concat(inside);
    return { list: limit ? all.slice(0, limit) : all, total: all.length };
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  // The name with the typed fragment in bold, as HTML.
  function boldMatch(item, query) {
    var q = prepare(query).key, pos = item.key.indexOf(q);
    if (pos < 0 || !q) return escapeHtml(item.name);
    var from = item.at[pos], to = item.at[pos + q.length - 1] + 1;
    return escapeHtml(item.name.slice(0, from)) + "<strong>" + escapeHtml(item.name.slice(from, to)) + "</strong>" +
      escapeHtml(item.name.slice(to));
  }

  // The selected neighbourhood's border: a soft glow in a slightly shifted colour underneath, then the
  // green stroke, then a white line on top of it. Two glow strokes of different widths read as a stroke
  // that is spreading out and fading rather than a flat outline.
  var STROKE = "#3F5A53";     // his colour-picker value: Red 63, Green 90, Blue 83
  var GLOW = "#5E9C87";       // same green shifted towards teal and lightened, so the halo reads as it spreads
  var MAX_RESULTS = 12;

  function init(win) {
    var map = win.ROME_LEAFLET_MAP, L = win.L;
    if (!map || typeof L === "undefined") return null;
    // The search is a reading aid; the editor's own bar owns the top of the screen.
    if (/[?&]edit=1(&|$)/.test(win.location.search)) return null;
    var doc = win.document;
    var script = doc.currentScript;
    var base = (script && script.src ? script.src.replace(/rome-neighbourhoods\.js.*$/, "") : "/scripts/") + "data/";

    var items = null, loading = null;
    function load() {
      if (items) return Promise.resolve(items);
      if (loading) return loading;
      loading = win.fetch(base + "rioni-quartieri.json").then(function (r) {
        if (!r.ok) throw new Error("rioni-quartieri.json");
        return r.json();
      }).then(function (list) {
        items = list.map(function (d) {
          var p = prepare(d.n);
          return {
            name: d.n, type: d.t === "r" ? "Rione" : "Quartiere", code: d.c,
            bbox: d.b, rings: d.rings, key: p.key, at: p.at
          };
        });
        return items;
      }).catch(function () { loading = null; return null; });
      return loading;
    }

    if (!map.getPane("nb-glow")) {
      var gp = map.createPane("nb-glow");
      gp.style.zIndex = 417;
      gp.style.filter = "blur(10px)";
    }
    if (!map.getPane("nb-line")) map.createPane("nb-line").style.zIndex = 420;
    var highlight = L.layerGroup().addTo(map);

    function clearHighlight() {
      highlight.clearLayers();
      if (clearBtn) clearBtn.hidden = true;
    }

    function drawHighlight(item) {
      highlight.clearLayers();
      item.rings.forEach(function (ring) {
        L.polygon(ring, { pane: "nb-glow", color: GLOW, weight: 34, opacity: 0.2, fill: false, interactive: false }).addTo(highlight);
        L.polygon(ring, { pane: "nb-glow", color: GLOW, weight: 20, opacity: 0.34, fill: false, interactive: false }).addTo(highlight);
        L.polygon(ring, { pane: "nb-line", color: STROKE, weight: 12, opacity: 1, fill: false, interactive: false }).addTo(highlight);
        L.polygon(ring, { pane: "nb-line", color: "#ffffff", weight: 2.4, opacity: 1, fill: false, interactive: false }).addTo(highlight);
      });
      clearBtn.hidden = false;
    }

    function fit(item) {
      var b = item.bbox;
      map.flyToBounds(L.latLngBounds([b[0], b[1]], [b[2], b[3]]), { padding: [28, 28], maxZoom: 17, duration: 0.8 });
    }

    var box = L.DomUtil.create("div", "nb-search");
    var input = doc.createElement("input");
    input.type = "search";
    input.placeholder = "Search rioni and quartieri";
    input.setAttribute("aria-label", "Search rioni and quartieri");
    input.setAttribute("autocomplete", "off");
    input.setAttribute("spellcheck", "false");
    box.appendChild(input);
    var clearBtn = doc.createElement("button");
    clearBtn.type = "button";
    clearBtn.className = "nb-clear";
    clearBtn.title = "Clear the highlighted neighbourhood";
    clearBtn.setAttribute("aria-label", "Clear the highlighted neighbourhood");
    clearBtn.textContent = "\u00d7";
    clearBtn.hidden = true;
    box.appendChild(clearBtn);
    var list = doc.createElement("ul");
    list.className = "nb-list";
    list.setAttribute("role", "listbox");
    list.setAttribute("aria-label", "Rioni and quartieri");
    list.hidden = true;
    box.appendChild(list);

    L.DomEvent.disableClickPropagation(box);
    L.DomEvent.disableScrollPropagation(box);
    var Ctl = L.Control.extend({ options: { position: "topleft" }, onAdd: function () { return box; } });
    new Ctl().addTo(map);

    var shown = [], active = -1;

    function close() { list.hidden = true; list.innerHTML = ""; shown = []; active = -1; }

    function pick(item) {
      input.value = item.name;
      close();
      drawHighlight(item);
      fit(item);
    }

    function render() {
      var q = input.value;
      if (!prepare(q).key) { close(); return; }
      load().then(function (data) {
        if (!data) { close(); return; }
        if (input.value !== q) return;              // a newer keystroke already moved on
        var r = match(data, q, MAX_RESULTS);
        list.innerHTML = "";
        shown = r.list;
        active = -1;
        if (!r.total) {
          var none = doc.createElement("li");
          none.className = "nb-empty";
          none.textContent = "No rione or quartiere matches that.";
          list.appendChild(none);
        } else {
          r.list.forEach(function (hit) {
            var li = doc.createElement("li");
            var b = doc.createElement("button");
            b.type = "button";
            b.className = "nb-item";
            b.setAttribute("role", "option");
            var name = doc.createElement("span");
            name.className = "nb-name";
            name.innerHTML = boldMatch(hit.item, q);   // both sides escaped in boldMatch
            var type = doc.createElement("span");
            type.className = "nb-type";
            type.textContent = hit.item.type;
            b.appendChild(name);
            b.appendChild(type);
            b.addEventListener("mousedown", function (e) { e.preventDefault(); });  // keep focus in the input
            b.addEventListener("click", function () { pick(hit.item); });
            li.appendChild(b);
            list.appendChild(li);
          });
          if (r.total > r.list.length) {
            var more = doc.createElement("li");
            more.className = "nb-more";
            more.textContent = (r.total - r.list.length) + " more, keep typing";
            list.appendChild(more);
          }
        }
        list.hidden = false;
      });
    }

    function move(step) {
      var opts = list.querySelectorAll(".nb-item");
      if (!opts.length) return;
      active = (active + step + opts.length) % opts.length;
      for (var i = 0; i < opts.length; i++) opts[i].classList.toggle("active", i === active);
      opts[active].scrollIntoView({ block: "nearest" });
    }

    input.addEventListener("input", render);
    input.addEventListener("focus", function () { load(); });
    input.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") { e.preventDefault(); if (list.hidden) render(); else move(1); }
      else if (e.key === "ArrowUp") { e.preventDefault(); move(-1); }
      else if (e.key === "Enter") {
        if (!list.hidden && shown.length) { e.preventDefault(); pick(shown[active >= 0 ? active : 0].item); }
      } else if (e.key === "Escape") {
        if (!list.hidden) { e.preventDefault(); close(); }
        else { input.value = ""; clearHighlight(); }
      }
    });
    clearBtn.addEventListener("click", function () { clearHighlight(); input.focus(); });
    doc.addEventListener("mousedown", function (e) { if (!box.contains(e.target)) close(); });

    return { control: box, clear: clearHighlight };
  }

  return { prepare: prepare, match: match, boldMatch: boldMatch, escapeHtml: escapeHtml, init: init };
});
