// Rome map. Published data lives in src/site/_data/romePins.json:
//   { "pins": [ {name, lat, lng, note?, link?, icon?, glyph?, color?, size?} ],
//     "areas": [ {name, color, points:[[lat,lng],...], note?, link?}                                    <- freeform polygon
//              | {name, color, shape:"circle"|"square"|"triangle", center:[lat,lng], radius, rot?, note?, link?} ] }
// link must start with / or http(s):// (site-relative links need the /hunter/ prefix).
// icon: dot (default), star, skull, cross, eye, flag, house, warning, question, castle, crown, ghost, sword, drop, book.
// color: red, green, gold, blue, purple, grey.
// Local editor: open /hunter/map/?edit=1. Edits stay in this browser (localStorage) until
// exported; replace romePins.json with the exported file to publish.
(function () {
  var map = L.map("map", { center: [41.9028, 12.4964], zoom: 13, minZoom: 9, maxZoom: 18 });
  window.ROME_LEAFLET_MAP = map;
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: '<a href="https://www.openstreetmap.org/fixthemap">Report a map issue</a> | &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 18
  }).addTo(map);

  // Pin icons: Lucide (https://lucide.dev), ISC License, Copyright (c) 2026 Lucide Icons and Contributors.
  // Permission to use, copy, modify, and/or distribute this software for any purpose with or without fee is hereby
  // granted, provided that the above copyright notice and this permission notice appear in all copies.
  // THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH REGARD TO THIS SOFTWARE INCLUDING ALL
  // IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
  // INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN
  // AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR
  // PERFORMANCE OF THIS SOFTWARE.
  // Key -> inner SVG markup (24x24 viewBox). Presets only; "dot" has no glyph.
  var ICONS = {
    dot: "",
    star: "<path d=\"M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z\" />",
    skull: "<path d=\"m12.5 17-.5-1-.5 1h1z\" /> <path d=\"M15 22a1 1 0 0 0 1-1v-1a2 2 0 0 0 1.56-3.25 8 8 0 1 0-11.12 0A2 2 0 0 0 8 20v1a1 1 0 0 0 1 1z\" /> <circle cx=\"15\" cy=\"12\" r=\"1\" /> <circle cx=\"9\" cy=\"12\" r=\"1\" />",
    cross: "<path d=\"M4 9a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h4a1 1 0 0 1 1 1v4a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2v-4a1 1 0 0 1 1-1h4a2 2 0 0 0 2-2v-2a2 2 0 0 0-2-2h-4a1 1 0 0 1-1-1V4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4a1 1 0 0 1-1 1z\" />",
    eye: "<path d=\"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0\" /> <circle cx=\"12\" cy=\"12\" r=\"3\" />",
    flag: "<path d=\"M4 22V4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 7.333 2q2 0 3.067-.8A1 1 0 0 1 20 4v10a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.528\" />",
    house: "<path d=\"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8\" /> <path d=\"M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\" />",
    warning: "<path d=\"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3\" /> <path d=\"M12 9v4\" /> <path d=\"M12 17h.01\" />",
    question: "<circle cx=\"12\" cy=\"12\" r=\"10\" /> <path d=\"M9 9.5a3 2.5 0 016 0c0 2-2 2-3 3.5\" /> <path d=\"M12 17h.01\" />",
    castle: "<path d=\"M10 5V3\" /> <path d=\"M14 5V3\" /> <path d=\"M15 21v-3a3 3 0 0 0-6 0v3\" /> <path d=\"M18 3v8\" /> <path d=\"M18 5H6\" /> <path d=\"M22 11H2\" /> <path d=\"M22 9v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9\" /> <path d=\"M6 3v8\" />",
    crown: "<path d=\"M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294z\" /> <path d=\"M5 21h14\" />",
    ghost: "<path d=\"M15 10v1\" /> <path d=\"M7.528 20.472a1.6 1.6 0 012.277 0l1.057 1.056a1.6 1.6 0 002.276 0l1.057-1.056a1.6 1.6 0 012.277 0l1.114 1.114a1.4 1.4 0 002.414-1V10a8 8 0 00-16 0v10.586a1.4 1.4 0 002.414 1z\" /> <path d=\"M9 10v1\" />",
    sword: "<path d=\"m11 19-6-6\" /> <path d=\"m5 21-2-2\" /> <path d=\"m8 16-4 4\" /> <path d=\"M9.5 17.5 20.414 6.586A2 2 0 0021 5.172V3h-2.172a2 2 0 00-1.414.586L6.5 14.5\" />",
    drop: "<path d=\"M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z\" />",
    book: "<path d=\"M12 5v16\" /> <path d=\"M20.001 19A2 2 0 0022 17V5a2 2 0 00-1.999-2L16 3.002A5 5 0 0012 5a5 5 0 00-4-2H4a2 2 0 00-2 2v12a2 2 0 001.999 2H8a5 5 0 014 2 5 5 0 014-2z\" />"
  };
  var COLORS = { red: "#b04a4a", green: "#4A6B62", gold: "#c9a227", blue: "#4a6fa5", purple: "#7a5aa6", grey: "#8a8a8a" };
  function has(o, k) { return typeof k === "string" && Object.prototype.hasOwnProperty.call(o, k); }
  var ALLOWED = { path: ["d"], circle: ["cx", "cy", "r"], rect: ["x", "y", "width", "height", "rx", "ry"], line: ["x1", "y1", "x2", "y2"], polyline: ["points"], polygon: ["points"], ellipse: ["cx", "cy", "rx", "ry"] };
  // Only plain Lucide shapes are accepted from JSON glyphs (no scripts, styles or other attributes).
  function cleanGlyph(str) {
    if (typeof str !== "string" || !str || str.length > 6000) return "";
    var doc;
    try { doc = new DOMParser().parseFromString('<svg xmlns="http://www.w3.org/2000/svg">' + str + "</svg>", "image/svg+xml"); } catch (e) { return ""; }
    var root = doc.documentElement;
    if (!root || root.nodeName !== "svg" || doc.getElementsByTagName("parsererror").length) return "";
    var out = "";
    for (var i = 0; i < root.childNodes.length; i++) {
      var n = root.childNodes[i];
      if (n.nodeType === 3 && !n.nodeValue.trim()) continue;
      if (n.nodeType !== 1 || !has(ALLOWED, n.nodeName) || n.childNodes.length) return "";
      var attrs = "";
      for (var k = 0; k < n.attributes.length; k++) {
        var at = n.attributes[k];
        if (ALLOWED[n.nodeName].indexOf(at.name) < 0 || !/^[0-9a-zA-Z .,\-+eE]*$/.test(at.value)) return "";
        attrs += " " + at.name + '="' + at.value + '"';
      }
      out += "<" + n.nodeName + attrs + "/>";
    }
    return out;
  }
  function colorHex(c, fallback) {
    if (has(COLORS, c)) return COLORS[c];
    if (typeof c === "string" && /^#[0-9a-fA-F]{6}$/.test(c)) return c.toLowerCase();
    return fallback || COLORS.green;
  }
  function cleanColor(c) { return has(COLORS, c) ? c : (typeof c === "string" && /^#[0-9a-fA-F]{6}$/.test(c) ? c.toLowerCase() : "green"); }
  function sizeOf(p) { var n = p && p.size; return (typeof n === "number" && isFinite(n) && n >= 1 && n <= 20 && Math.floor(n) === n) ? n : 10; }
  function glyphFor(p) {
    var key = p && p.icon;
    if (has(ICONS, key)) return ICONS[key];
    if (window.LUCIDE_ICONS && has(window.LUCIDE_ICONS, key)) return window.LUCIDE_ICONS[key];
    return cleanGlyph(p && p.glyph);
  }
  function iconFor(p) {
    var g = glyphFor(p), sc = sizeOf(p) / 10;
    var box = Math.round(26 * sc * 10) / 10, gl = Math.round(16 * sc * 10) / 10, bw = Math.max(1, Math.round(2 * sc * 10) / 10);
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="' + gl + '" height="' + gl + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + g + "</svg>";
    var html = '<div class="rome-pin" style="width:' + box + "px;height:" + box + "px;border-width:" + bw + "px;background:" + colorHex(p && p.color) + '">' + (g ? svg : "") + "</div>";
    return L.divIcon({ className: "rome-pin-holder", html: html, iconSize: [box, box], iconAnchor: [box / 2, box / 2], popupAnchor: [0, -box / 2] });
  }
  function el(tag, text, attrs) {
    var e = document.createElement(tag);
    if (text) e.textContent = text;
    for (var k in (attrs || {})) e.setAttribute(k, attrs[k]);
    return e;
  }
  function safeLink(l) { return typeof l === "string" && /^(\/|https?:\/\/)/.test(l); }
  function viewPopup(p) {
    var d = el("div");
    d.appendChild(el("strong", p.name));
    if (p.note) d.appendChild(el("p", p.note));
    if (safeLink(p.link)) d.appendChild(el("a", "Open note", { href: p.link }));
    return d;
  }
  // Regular shapes: stored as a centre plus a radius in metres (rotation in degrees for the square and the
  // triangle), and turned into the same ring of points the freeform areas use, so everything downstream - drawing,
  // the overlap hatching, the popup and the export - treats a circle, square or triangle exactly like a polygon.
  var SHAPES = { circle: 64, square: 4, triangle: 3 };
  var SHAPE_OFFSET = { circle: 0, square: Math.PI / 4, triangle: -Math.PI / 2 };  // rot 0 = upright square, point-up triangle
  function offsetLatLng(c, meters, ang) {
    return [c[0] + (meters * Math.cos(ang)) / 111320, c[1] + (meters * Math.sin(ang)) / (111320 * Math.cos(c[0] * Math.PI / 180))];
  }
  function shapePts(a) {
    var n = has(SHAPES, a.shape) ? SHAPES[a.shape] : 0;
    if (!n || !Array.isArray(a.center) || !(a.radius > 0)) return a.points || [];
    var out = [], rot = SHAPE_OFFSET[a.shape] + ((a.rot || 0) * Math.PI) / 180;
    for (var i = 0; i < n; i++) out.push(offsetLatLng(a.center, a.radius, rot + (i * 2 * Math.PI) / n));
    return out;
  }
  // Per-area opacity, 5-100%. A missing value means 1, so older areas and hand-written data keep their old look.
  function areaOpacity(a) {
    var o = a && a.opacity != null ? parseFloat(a.opacity) : 1;
    return isFinite(o) ? Math.min(1, Math.max(0.05, o)) : 1;
  }
  function areaStyle(a) {
    var c = colorHex(a.color);
    return { color: c, weight: 2, fillColor: c, fillOpacity: 0.25 * areaOpacity(a) };
  }

  // ---- mafia territories: one colour marks the whole set ----
  // 'ndragheta, 'o Pazzo, Magliana, Gambacurta and Casamonica all use this exact colour, so the map can show or hide
  // them as one group. The stored areas are never touched: only what gets drawn changes.
  var MAFIA_COLOR = "#871417";
  var MAFIA_KEY = "hunter-rome-mafia-visible";
  var mafiaVisible = true;
  try { if (localStorage.getItem(MAFIA_KEY) === "0") mafiaVisible = false; } catch (e) {}
  function isMafiaArea(a) { return colorHex(a && a.color) === MAFIA_COLOR; }
  function hasMafiaAreas(list) { return (list || []).some(isMafiaArea); }
  function setMafiaVisible(v) {
    mafiaVisible = !!v;
    try { localStorage.setItem(MAFIA_KEY, mafiaVisible ? "1" : "0"); } catch (e) {}
  }

  // ---- published areas: soft muddy patches ----
  // The stored points stay the exact polygon, but the published map does not draw the outline at all. Each area is
  // drawn as three blurred copies of its own shape (wide glow, body, uneven inner blobs), so the edge fades into a
  // stain instead of ending on a line.
  var AREA_PANES = [["area-halo", 352, 40], ["area-mid", 353, 14], ["area-core", 354, 5], ["area-hatch", 355, 0.8]];
  function areaPanes() {
    AREA_PANES.forEach(function (p) {
      if (map.getPane(p[0])) return;
      var pane = map.createPane(p[0]);
      pane.style.zIndex = p[1];
      pane.style.filter = "blur(" + p[2] + "px)";
    });
  }
  // The same polygon with a small deterministic wobble on every vertex: overlapping copies then cross each other
  // instead of sitting as rings inside one another, which is what makes the fill look uneven like mud.
  function blob(pts, amp, seed) {
    var la = 0, ln = 0, i;
    for (i = 0; i < pts.length; i++) { la += pts[i][0]; ln += pts[i][1]; }
    la /= pts.length; ln /= pts.length;
    return pts.map(function (p, n) {
      var j = 1 + Math.sin((n + 1) * 12.9898 + seed) * amp;
      return [la + (p[0] - la) * j, ln + (p[1] - ln) * j];
    });
  }
  function softArea(a, i) {
    var c = colorHex(a.color), pts = shapePts(a), k = areaOpacity(a);
    function o(pane, op) { return { pane: pane, stroke: false, fillColor: c, fillOpacity: op * k, interactive: false }; }
    L.polygon(pts, o("area-halo", 0.15)).addTo(areaLayer);
    L.polygon(pts, o("area-mid", 0.19)).addTo(areaLayer);
    L.polygon(blob(pts, 0.07, i * 3 + 1), o("area-mid", 0.12)).addTo(areaLayer);
    L.polygon(blob(pts, 0.04, i * 5 + 4), o("area-core", 0.11)).addTo(areaLayer);
    return L.polygon(pts, { pane: "area-core", stroke: false, fillColor: c, fillOpacity: 0.22 * k })
      .addTo(areaLayer).bindPopup(viewPopup(a)).bindTooltip(a.name, { sticky: true });
  }

  // ---- where two areas overlap ----
  // The shared part takes the earlier area's colour as its background with the later area's colour hatched over it.
  // Nothing is recomputed from the data: each layer is the earlier area's own polygon clipped by the later one with
  // an SVG clip path, so concave shapes work and two areas that only touch along an edge (no shared area) draw
  // nothing at all.
  var SVGNS = "http://www.w3.org/2000/svg";
  function svgEl(name, attrs) {
    var e = document.createElementNS(SVGNS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  }
  function bbox(pts) {
    var b = [90, 180, -90, -180];
    pts.forEach(function (p) { b[0] = Math.min(b[0], p[0]); b[1] = Math.min(b[1], p[1]); b[2] = Math.max(b[2], p[0]); b[3] = Math.max(b[3], p[1]); });
    return b;
  }
  function bboxHit(a, b) { return a[0] <= b[2] && b[0] <= a[2] && a[1] <= b[3] && b[1] <= a[3]; }
  // The hatching is rebuilt whenever the visible set changes, so its patterns and clip paths are removed with it
  // instead of piling up in the pane's <defs>: a leftover duplicate id would win over the new one and draw nothing.
  var clips = [], overlapNodes = [];
  function clearOverlaps() {
    overlapNodes.forEach(function (n) { if (n.parentNode) n.parentNode.removeChild(n); });
    overlapNodes = [];
    clips = [];
  }
  function syncOverlaps() {
    clips.forEach(function (c) {
      var srcPath = c.src._path, d = srcPath ? srcPath.getAttribute("d") : "";
      if (d && c.path.getAttribute("d") !== d) c.path.setAttribute("d", d);
    });
  }
  map.on("zoomend moveend viewreset", function () { requestAnimationFrame(syncOverlaps); });

  function drawOverlaps(areas) {
    areas = areas || published.areas;
    var n = 0;
    for (var i = 0; i < areas.length; i++) {
      for (var j = i + 1; j < areas.length; j++) {
        var A = areas[i], B = areas[j], pa = shapePts(A), pb = shapePts(B);
        if (!bboxHit(bbox(pa), bbox(pb))) continue;
        var id = "a" + i + "-" + j;
        // invisible copy of the later area in the hatch pane: its path is the clip shape for both layers
        var src = L.polygon(pb, { pane: "area-hatch", stroke: false, fill: false, interactive: false }).addTo(areaLayer);
        var bg = L.polygon(pa, { pane: "area-hatch", stroke: false, fillColor: colorHex(A.color), fillOpacity: 0.45 * areaOpacity(A), interactive: false }).addTo(areaLayer);
        var hatch = L.polygon(pa, { pane: "area-hatch", stroke: false, fillColor: "url(#hatch-" + id + ")", fillOpacity: 0.8 * areaOpacity(B), interactive: false }).addTo(areaLayer);
        var svg = map.getPane("area-hatch").querySelector("svg");
        if (!svg) { areaLayer.removeLayer(src); areaLayer.removeLayer(bg); areaLayer.removeLayer(hatch); continue; }
        var defs = svg.querySelector("defs");
        if (!defs) { defs = svgEl("defs", {}); svg.insertBefore(defs, svg.firstChild); }
        var pat = svgEl("pattern", { id: "hatch-" + id, width: 7, height: 7, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)" });
        pat.appendChild(svgEl("line", { x1: 0, y1: 0, x2: 0, y2: 7, stroke: colorHex(B.color), "stroke-width": 2.2, opacity: 0.95 }));
        defs.appendChild(pat); overlapNodes.push(pat);
        var clip = svgEl("clipPath", { id: "clip-" + id, clipPathUnits: "userSpaceOnUse" });
        var clipPath = svgEl("path", { d: "" });
        clip.appendChild(clipPath);
        defs.appendChild(clip); overlapNodes.push(clip);
        [bg, hatch].forEach(function (ly) { if (ly._path) ly._path.setAttribute("clip-path", "url(#clip-" + id + ")"); });
        clips.push({ src: src, path: clipPath });
        n++;
      }
    }
    if (!n) return;
    syncOverlaps();
  }

  var raw = window.ROME_PINS;
  var published = Array.isArray(raw) ? { pins: raw, areas: [] } : (raw || {});
  published = { pins: published.pins || [], areas: published.areas || [] };
  var editing = /[?&]edit=1(&|$)/.test(location.search);
  var KEY = "hunter-rome-pins-draft";
  var areaLayer = L.layerGroup().addTo(map);
  var pinLayer = L.layerGroup().addTo(map);

  // Everything visible is redrawn from the current flag, so hiding the mafia territories also drops the hatching
  // where one of them overlapped a story area, and showing them again puts both back.
  function visibleAreas() {
    return published.areas.filter(function (a) { return mafiaVisible || !isMafiaArea(a); });
  }
  function renderPublishedAreas() {
    areaLayer.clearLayers();
    clearOverlaps();
    published.areas.forEach(function (a, i) { if (mafiaVisible || !isMafiaArea(a)) softArea(a, i); });
    drawOverlaps(visibleAreas());
  }
  // Top-right box, matching the public-transport control below it. The choice is remembered in this browser.
  function areaControl() {
    var Ctl = L.Control.extend({
      options: { position: "topright" },
      onAdd: function () {
        var box = L.DomUtil.create("div", "area-ctl");
        L.DomEvent.disableClickPropagation(box);
        L.DomEvent.disableScrollPropagation(box);
        var t = document.createElement("strong"); t.textContent = "Areas"; box.appendChild(t);
        var l = document.createElement("label"), c = document.createElement("input");
        c.type = "checkbox"; c.checked = mafiaVisible; c.id = "area-mafia-toggle";
        l.appendChild(c);
        var sw = document.createElement("span"); sw.className = "sw"; sw.style.borderColor = MAFIA_COLOR; l.appendChild(sw);
        l.appendChild(document.createTextNode("Mafia territories"));
        c.addEventListener("change", function () { setMafiaVisible(c.checked); renderPublishedAreas(); });
        box.appendChild(l);
        return box;
      }
    });
    new Ctl().addTo(map);
  }

  if (!editing) {
    areaPanes();
    renderPublishedAreas();
    if (hasMafiaAreas(published.areas)) areaControl();
    var focusName = null;
    try { var pm = /[?&]pin=([^&]*)/.exec(location.search); if (pm) focusName = decodeURIComponent(pm[1].replace(/\+/g, " ")); } catch (e) { focusName = null; }
    var focusMarker = null;
    published.pins.forEach(function (p) {
      var mk = L.marker([p.lat, p.lng], { icon: iconFor(p), title: p.name }).addTo(pinLayer).bindPopup(viewPopup(p));
      if (focusName !== null && !focusMarker && p.name === focusName) focusMarker = mk;
    });
    // ?pin=<exact name>: fly to that pin and open its popup. An unknown name leaves the map as it is.
    if (focusMarker) { map.setView(focusMarker.getLatLng(), Math.max(map.getZoom(), 16)); focusMarker.openPopup(); }
    return;
  }

  // ---- local editor ----
  // The full Lucide set is loaded only here, for the icon search.
  (function () {
    var me = document.querySelector('script[src$="rome-map.js"]');
    if (!me) return;
    var sc = document.createElement("script");
    sc.src = me.getAttribute("src").replace(/rome-map\.js.*$/, "lucide-icons.js");
    sc.onload = function () { if (typeof render === "function") render(); };
    document.head.appendChild(sc);
  })();
  var data, dirty = false;
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  try {
    var s = localStorage.getItem(KEY);
    if (s) { var d0 = JSON.parse(s); if (d0 && Array.isArray(d0.pins) && Array.isArray(d0.areas)) { data = d0; dirty = true; } }
  } catch (e) {}
  if (!data) data = clone(published);

  var handleLayer = L.layerGroup().addTo(map);
  var bar = el("div", "", { id: "edit-bar" });
  var status = el("span");
  var bAdd = el("button", "Add pin", { type: "button" });
  var bArea = el("button", "Add area", { type: "button" });
  var bFin = el("button", "Finish area", { type: "button" });
  var shapeBtns = [["circle", "Add circle"], ["square", "Add square"], ["triangle", "Add triangle"]].map(function (b) {
    return { shape: b[0], label: b[1], btn: el("button", b[1], { type: "button" }) };
  });
  var bExp = el("button", "Export (file only)", { type: "button" });
  var bImp = el("button", "Import JSON", { type: "button" });
  var bRes = el("button", "Discard local draft", { type: "button" });
  var bMafia = el("input", "", { type: "checkbox", title: "Show the mafia territory areas" });
  bMafia.checked = mafiaVisible;
  var lblMafia = el("label", "Mafia territories", { class: "edit-toggle" });
  lblMafia.insertBefore(bMafia, lblMafia.firstChild);
  bMafia.onchange = function () { setMafiaVisible(bMafia.checked); render(); };
  var file = el("input", "", { type: "file", accept: ".json,application/json" });
  file.style.display = "none"; bFin.style.display = "none";
  var help = el("div", "Edits stay in this browser only. To publish: export, then send the file to Instinct; it is committed only after explicit approval.", { class: "edit-help" });
  [status, bAdd, bArea, bFin].concat(shapeBtns.map(function (b) { return b.btn; })).concat([lblMafia, bExp, bImp, bRes, file, help]).forEach(function (x) { bar.appendChild(x); });
  document.body.appendChild(bar);

  // The edit bar is fixed over the top of the map, so a popup opened near the top edge used to slide under it.
  // These options give every editor popup room for the bar, a width that follows the screen, and a height cap so a
  // tall form scrolls instead of running off the bottom. Published popups are untouched.
  function popupOpts() {
    var top = (bar.offsetHeight || 64) + 26;
    var maxW = Math.max(240, Math.min(420, window.innerWidth - 48));
    return {
      className: "edit-popup",
      closeOnClick: false,
      maxWidth: maxW,
      minWidth: Math.min(320, maxW),
      maxHeight: Math.max(220, window.innerHeight - top - 70),
      autoPanPaddingTopLeft: L.point(20, top),
      autoPanPaddingBottomRight: L.point(20, 20)
    };
  }
  function refreshPopupOpts() {
    var o = popupOpts();
    map.eachLayer(function (l) {
      var p = l.getPopup && l.getPopup();
      if (!p || !p.options || p.options.className !== "edit-popup") return;
      p.options.maxWidth = o.maxWidth; p.options.minWidth = o.minWidth; p.options.maxHeight = o.maxHeight;
      p.options.autoPanPaddingTopLeft = o.autoPanPaddingTopLeft;
      p.options.autoPanPaddingBottomRight = o.autoPanPaddingBottomRight;
    });
  }
  window.addEventListener("resize", refreshPopupOpts);

  function save() {
    dirty = true;
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {}
    render();
  }
  function setStatus() {
    status.textContent = "EDIT MODE | " + data.pins.length + " pin" + (data.pins.length === 1 ? "" : "s") + ", " +
      data.areas.length + " area" + (data.areas.length === 1 ? "" : "s") + (dirty ? " | local draft, NOT published" : " | matches published");
  }
  function select(map_, cur) {
    var sel = el("select");
    Object.keys(map_).forEach(function (k) { var o = el("option", k, { value: k }); if (cur === k) o.selected = true; sel.appendChild(o); });
    return sel;
  }
  function form(item, kind, remove, pg) {
    var f = el("form", "", { class: "pin-form" });
    var n = el("input", "", { placeholder: "Name", value: item.name || "" });
    var t = el("textarea", "", { placeholder: "Note" }); t.value = item.note || "";
    var l = el("input", "", { placeholder: "Link (/hunter/... or https://...)", value: item.link || "" });
    var ok = el("button", "Save", { type: "submit" });
    var del = el("button", "Delete", { type: "button" });
    [n, t, l].forEach(function (x) { f.appendChild(x); });
    var iconName = item.icon || "dot", sel, q, sz, rad, rot, opq, opv;
    if (kind === "area" && has(SHAPES, item.shape)) {
      rad = el("input", "", { type: "number", min: "10", max: "20000", step: "10", value: String(item.radius || 250), title: "Radius in metres, centre to edge" });
      f.appendChild(el("label", "Radius (m) ")); f.lastChild.appendChild(rad);
      if (item.shape !== "circle") {
        rot = el("input", "", { type: "number", min: "0", max: "359", step: "1", value: String(item.rot || 0), title: "Rotation in degrees" });
        f.appendChild(el("label", "Rotation (degrees) ")); f.lastChild.appendChild(rot);
      }
    }
    if (kind === "pin") {
      q = el("input", "", { type: "search", placeholder: "Search icons by name (Lucide)" });
      sel = el("select", "", { size: "6" });
      var all = function () {
        var m = {}; Object.keys(ICONS).forEach(function (k) { m[k] = 1; });
        if (window.LUCIDE_ICONS) Object.keys(window.LUCIDE_ICONS).forEach(function (k) { m[k] = 1; });
        return Object.keys(m);
      };
      var fill = function () {
        var term = q.value.trim().toLowerCase(), shown = 0;
        sel.textContent = "";
        all().forEach(function (k) {
          if (shown >= 120 || (term && k.indexOf(term) < 0)) { if (k !== iconName) return; }
          var o = el("option", k, { value: k }); if (k === iconName) o.selected = true;
          sel.appendChild(o); shown++;
        });
      };
      q.oninput = fill; sel.onchange = function () { iconName = sel.value; };
      fill();
      if (!window.LUCIDE_ICONS) { var w = setInterval(function () { if (window.LUCIDE_ICONS) { clearInterval(w); fill(); } }, 300); setTimeout(function () { clearInterval(w); }, 15000); }
      f.appendChild(q); f.appendChild(sel);
    }
    var cp = el("input", "", { type: "color", value: colorHex(item.color) });
    var sw = el("span", "", { class: "swatches" });
    Object.keys(COLORS).forEach(function (k) {
      var b = el("button", "", { type: "button", title: k, class: "swatch" }); b.style.background = COLORS[k];
      b.onclick = function () { cp.value = COLORS[k]; }; sw.appendChild(b);
    });
    f.appendChild(el("label", "Color ")); f.lastChild.appendChild(cp); f.appendChild(sw);
    if (kind === "area") {
      opq = el("input", "", { type: "range", min: "5", max: "100", step: "5", value: String(Math.round(areaOpacity(item) * 100)), title: "How strongly this area shows: 5-100%" });
      opv = el("span", "", { class: "opacity-value" }); opv.textContent = opq.value + "%";
      f.appendChild(el("label", "Opacity ")); f.lastChild.appendChild(opq); f.lastChild.appendChild(opv);
      opq.oninput = function () { opv.textContent = opq.value + "%"; if (pg) pg.setStyle({ fillOpacity: 0.25 * (parseInt(opq.value, 10) / 100) }); };
    }
    if (kind === "pin") {
      sz = el("input", "", { type: "number", min: "1", max: "20", step: "1", value: String(sizeOf(item)), title: "Size 1-20 (10 = default)" });
      f.appendChild(el("label", "Size (1-20, 10 = default) ")); f.lastChild.appendChild(sz);
    }
    [ok, del].forEach(function (x) { f.appendChild(x); });
    f.onsubmit = function (ev) {
      ev.preventDefault();
      if (l.value.trim() && !safeLink(l.value.trim())) { alert("Link must start with / or http(s)://"); return; }
      item.name = n.value.trim() || "Untitled";
      item.note = t.value.trim(); item.link = l.value.trim();
      if (!item.note) delete item.note;
      if (!item.link) delete item.link;
      var hex = cp.value.toLowerCase(), nm = null;
      Object.keys(COLORS).forEach(function (k) { if (COLORS[k].toLowerCase() === hex) nm = k; });
      if (kind === "pin") {
        item.icon = iconName; if (!item.icon || item.icon === "dot") delete item.icon;
        if (item.icon && !has(ICONS, item.icon) && window.LUCIDE_ICONS && has(window.LUCIDE_ICONS, item.icon)) item.glyph = window.LUCIDE_ICONS[item.icon]; else delete item.glyph;
        if (nm === "green") delete item.color; else item.color = nm || hex;
        var z = parseInt(sz.value, 10);
        if (z >= 1 && z <= 20 && z !== 10) item.size = z; else delete item.size;
      } else item.color = nm || hex;
      if (kind === "area" && has(SHAPES, item.shape)) {
        var rv = parseFloat(rad.value);
        if (!(rv >= 10 && rv <= 20000)) { alert("Radius must be between 10 and 20000 metres."); return; }
        item.radius = Math.round(rv);
        if (rot) {
          var dv = parseFloat(rot.value), d = isFinite(dv) ? ((Math.round(dv) % 360) + 360) % 360 : 0;
          if (d) item.rot = d; else delete item.rot;
        }
      }
      if (kind === "area" && opq) {
        var ov = parseInt(opq.value, 10);
        if (isFinite(ov) && ov >= 5 && ov < 100) item.opacity = ov / 100; else delete item.opacity;
      }
      map.closePopup(); save();
    };
    del.onclick = function () { if (confirm("Delete this " + kind + " from the local draft?")) { remove(); map.closePopup(); save(); } };
    setTimeout(function () { n.focus(); n.select(); }, 0);
    return f;
  }

  var polys = [];
  function render() {
    areaLayer.clearLayers(); pinLayer.clearLayers(); handleLayer.clearLayers(); polys = [];
    data.areas.forEach(function (a, i) {
      if (!mafiaVisible && isMafiaArea(a)) { polys[i] = null; return; }
      var pg = L.polygon(shapePts(a), areaStyle(a)).addTo(areaLayer);
      pg.bindPopup(function () { return form(a, "area", function () { data.areas.splice(i, 1); }, pg); }, popupOpts());
      pg.bindTooltip(a.name, { sticky: true });
      pg.on("popupopen", function () { showHandles(i); });
      pg.on("popupclose", function () { handleLayer.clearLayers(); });
      polys[i] = pg;
    });
    data.pins.forEach(function (p, i) {
      var m = L.marker([p.lat, p.lng], { icon: iconFor(p), title: p.name, draggable: true }).addTo(pinLayer);
      m.bindPopup(function () { return form(p, "pin", function () { data.pins.splice(i, 1); }); }, popupOpts());
      m.on("dragend", function () { var c = m.getLatLng(); p.lat = +c.lat.toFixed(6); p.lng = +c.lng.toFixed(6); save(); });
    });
    setStatus();
  }
  function reopen(i) { if (polys[i]) polys[i].openPopup(polys[i].getBounds().getCenter()); }

  // vertex handles: drag to move, double-click to delete (min 3), click a midpoint to add a vertex
  function showHandles(i) {
    handleLayer.clearLayers();
    var a = data.areas[i], pts = a.points, vi = L.divIcon({ className: "vertex", iconSize: [22, 22], iconAnchor: [11, 11] });
    var mi = L.divIcon({ className: "vertex mid", iconSize: [16, 16], iconAnchor: [8, 8] });
    if (has(SHAPES, a.shape)) {
      // centre handle moves the shape, the small handle on its edge sets the radius; size and rotation also in the popup
      var cm = L.marker(a.center, { icon: vi, draggable: true, zIndexOffset: 1000, title: "Drag to move" }).addTo(handleLayer);
      cm.on("drag", function () { a.center = [cm.getLatLng().lat, cm.getLatLng().lng]; polys[i].setLatLngs(shapePts(a)); });
      cm.on("dragend", function () { a.center = [+cm.getLatLng().lat.toFixed(6), +cm.getLatLng().lng.toFixed(6)]; save(); reopen(i); });
      var em = L.marker(offsetLatLng(a.center, a.radius, SHAPE_OFFSET[a.shape] + ((a.rot || 0) * Math.PI) / 180), { icon: mi, draggable: true, zIndexOffset: 900, title: "Drag to resize" }).addTo(handleLayer);
      em.on("drag", function () { a.radius = Math.max(10, Math.round(map.distance(a.center, em.getLatLng()))); polys[i].setLatLngs(shapePts(a)); });
      em.on("dragend", function () { a.radius = Math.max(10, Math.round(map.distance(a.center, em.getLatLng()))); save(); reopen(i); });
      return;
    }
    pts.forEach(function (pt, j) {
      var m = L.marker(pt, { icon: vi, draggable: true, zIndexOffset: 1000 }).addTo(handleLayer);
      m.on("drag", function () { pts[j] = [m.getLatLng().lat, m.getLatLng().lng]; polys[i].setLatLngs(pts); });
      m.on("dragend", function () { pts[j] = [+m.getLatLng().lat.toFixed(6), +m.getLatLng().lng.toFixed(6)]; save(); reopen(i); });
      m.on("dblclick", function (e) { L.DomEvent.stop(e); if (pts.length > 3) { pts.splice(j, 1); save(); reopen(i); } });
      var nx = pts[(j + 1) % pts.length];
      var mid = [(pt[0] + nx[0]) / 2, (pt[1] + nx[1]) / 2];
      L.marker(mid, { icon: mi, zIndexOffset: 900 }).addTo(handleLayer).on("click", function (e) {
        L.DomEvent.stop(e); pts.splice(j + 1, 0, [+mid[0].toFixed(6), +mid[1].toFixed(6)]); save(); reopen(i);
      });
    });
  }

  // add pin / add area modes
  var mode = null, drawPts = [], drawLine = null;
  function setMode(m) {
    mode = m;
    bAdd.classList.toggle("on", m === "pin"); bAdd.textContent = m === "pin" ? "Click map to place pin" : "Add pin";
    bArea.classList.toggle("on", m === "area"); bArea.textContent = m === "area" ? "Cancel area" : "Add area";
    bFin.style.display = m === "area" ? "" : "none";
    shapeBtns.forEach(function (b) {
      b.btn.classList.toggle("on", m === b.shape);
      b.btn.textContent = m === b.shape ? "Click map to place " + b.shape : b.label;
    });
    if (m !== "area") { drawPts = []; if (drawLine) { map.removeLayer(drawLine); drawLine = null; } }
  }
  bAdd.onclick = function () { setMode(mode === "pin" ? null : "pin"); };
  bArea.onclick = function () { setMode(mode === "area" ? null : "area"); };
  shapeBtns.forEach(function (b) { b.btn.onclick = function () { setMode(mode === b.shape ? null : b.shape); }; });
  bFin.onclick = function () {
    if (drawPts.length < 3) { alert("An area needs at least 3 points. Click the map to place them."); return; }
    data.areas.push({ name: "New area", color: "green", points: drawPts.slice() });
    setMode(null); save(); reopen(data.areas.length - 1);
  };
  map.on("click", function (e) {
    if (mode === "pin") {
      data.pins.push({ name: "New pin", lat: +e.latlng.lat.toFixed(6), lng: +e.latlng.lng.toFixed(6) });
      setMode(null); save(); pinLayer.getLayers()[data.pins.length - 1].openPopup();
    } else if (has(SHAPES, mode)) {
      data.areas.push({ name: "New " + mode, color: "green", shape: mode, center: [+e.latlng.lat.toFixed(6), +e.latlng.lng.toFixed(6)], radius: 250 });
      setMode(null); save(); reopen(data.areas.length - 1);
    } else if (mode === "area") {
      drawPts.push([+e.latlng.lat.toFixed(6), +e.latlng.lng.toFixed(6)]);
      if (drawLine) map.removeLayer(drawLine);
      drawLine = L.polygon(drawPts, { color: "#e8e0d0", weight: 2, dashArray: "5 5", fillOpacity: 0.1, interactive: false }).addTo(map);
    }
  });

  bExp.onclick = function () {
    var blob = new Blob([JSON.stringify(data, null, 2) + "\n"], { type: "application/json" });
    var a = el("a", "", { href: URL.createObjectURL(blob), download: "romePins.json" });
    document.body.appendChild(a); a.click(); a.remove();
    alert("Exported romePins.json to your downloads. This does NOT publish anything. The live map changes only after the file is sent for publishing and approved.");
  };
  bImp.onclick = function () { file.click(); };

  function num(v, lim) { return typeof v === "number" && isFinite(v) && Math.abs(v) <= lim; }
  function cleanOpacity(a) {
    var o = parseFloat(a.opacity);
    return isFinite(o) && o >= 0.05 && o < 1 ? Math.round(o * 100) / 100 : null;
  }
  function cleanText(it, o) {
    if (typeof it.note === "string" && it.note) o.note = it.note.slice(0, 2000);
    if (safeLink(it.link)) o.link = it.link;
    return o;
  }
  function cleanPins(list) {
    if (!Array.isArray(list) || list.length > 500) throw 0;
    return list.map(function (p) {
      if (!p || typeof p.name !== "string" || !num(p.lat, 90) || !num(p.lng, 180)) throw 0;
      var o = cleanText(p, { name: p.name.slice(0, 200), lat: p.lat, lng: p.lng });
      if (has(ICONS, p.icon)) { if (p.icon !== "dot") o.icon = p.icon; }
      else if (typeof p.icon === "string" && /^[a-z0-9-]{1,60}$/.test(p.icon)) {
        var gg = cleanGlyph(p.glyph) || (window.LUCIDE_ICONS && has(window.LUCIDE_ICONS, p.icon) ? window.LUCIDE_ICONS[p.icon] : "");
        if (gg) { o.icon = p.icon; o.glyph = gg; }
      }
      if (typeof p.color === "string" && cleanColor(p.color) !== "green") o.color = cleanColor(p.color);
      if (sizeOf(p) !== 10) o.size = sizeOf(p);
      return o;
    });
  }
  function cleanAreas(list) {
    if (!Array.isArray(list) || list.length > 200) throw 0;
    return list.map(function (a) {
      if (!a || typeof a.name !== "string") throw 0;
      if (has(SHAPES, a.shape)) {
        if (!Array.isArray(a.center) || !num(a.center[0], 90) || !num(a.center[1], 180) || !num(a.radius, 100000) || !(a.radius > 0)) throw 0;
        var so = cleanText(a, { name: a.name.slice(0, 200), color: cleanColor(a.color), shape: a.shape, center: [a.center[0], a.center[1]], radius: a.radius });
        if (typeof a.rot === "number" && isFinite(a.rot) && ((Math.round(a.rot) % 360) + 360) % 360) so.rot = ((Math.round(a.rot) % 360) + 360) % 360;
        var sop = cleanOpacity(a); if (sop != null) so.opacity = sop;
        return so;
      }
      if (!Array.isArray(a.points) || a.points.length < 3 || a.points.length > 500) throw 0;
      var pts = a.points.map(function (q) {
        if (!Array.isArray(q) || !num(q[0], 90) || !num(q[1], 180)) throw 0;
        return [q[0], q[1]];
      });
      var fo = cleanText(a, { name: a.name.slice(0, 200), color: cleanColor(a.color), points: pts });
      var fop = cleanOpacity(a); if (fop != null) fo.opacity = fop;
      return fo;
    });
  }
  file.onchange = function () {
    var r = new FileReader();
    r.onload = function () {
      try {
        var d = JSON.parse(r.result), next;
        if (Array.isArray(d)) next = { pins: cleanPins(d), areas: data.areas };   // old pins-only file keeps current areas
        else if (d && typeof d === "object") next = { pins: cleanPins(d.pins || []), areas: cleanAreas(d.areas || []) };
        else throw 0;
        data = next; save();
      } catch (e) { alert("Not a valid map file (needs pins with name/lat/lng and areas with name and 3+ points)."); }
    };
    if (file.files[0]) r.readAsText(file.files[0]);
    file.value = "";
  };
  bRes.onclick = function () {
    if (!confirm("Discard the local draft and go back to the published map?")) return;
    try { localStorage.removeItem(KEY); } catch (e) {}
    data = clone(published); dirty = false; setMode(null); render();
  };
  render();
})();


