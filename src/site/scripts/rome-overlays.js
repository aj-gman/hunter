// Rome map overlays, loaded after rome-map.js (which exposes the Leaflet map as window.ROME_LEAFLET_MAP).
//  1. Municipio borders and centred name labels: part of the base map, always on (no toggle).
//     Double-click a label to open that Municipio's Wikipedia page in a new tab.
//     Data: OpenStreetMap contributors (ODbL), admin_level 10 "Municipio Roma I-XV".
//  2. Public transport lines (Metro / Tram / Bus checkboxes). Data: Roma Servizi per la Mobilita
//     static GTFS (current service feed only), https://romamobilita.it/sistemi-e-tecnologie/open-data/
(function () {
  var map = window.ROME_LEAFLET_MAP;
  if (!map || typeof L === "undefined") return;
  var cs = document.currentScript;
  var base = (cs && cs.src ? cs.src.replace(/rome-overlays\.js.*$/, "") : "/scripts/") + "data/";

  var css = document.createElement("style");
  css.textContent =
    "#map{background:#15181a}" +
    ".leaflet-bar a,.leaflet-bar a:hover{background:#23282b;color:#e8e8e8;border-color:#3a4145}" +
    ".leaflet-control-attribution{background:rgba(21,24,26,.8)!important;color:#aab}.leaflet-control-attribution a{color:#9db8cf}" +
    ".municipio-label{background:none;border:0;white-space:nowrap;text-align:center;font:600 13px/1 system-ui,sans-serif;" +
    "color:#e9e3f5;text-shadow:0 0 3px #000,0 0 3px #000,0 0 6px #000;cursor:pointer;user-select:none}" +
    ".municipio-label span{display:inline-block;transform:translate(-50%,-50%)}" +
    ".transit-ctl{background:rgba(28,32,35,.94);padding:8px 10px;border-radius:4px;border:1px solid #3a4145;box-shadow:0 1px 5px rgba(0,0,0,.6);font:13px/1.5 system-ui,sans-serif;color:#e8e8e8}" +
    ".transit-ctl strong{display:block;margin-bottom:2px}.transit-ctl label{display:block;cursor:pointer}" +
    ".transit-ctl .sw{display:inline-block;width:18px;height:0;border-top:3px solid;vertical-align:middle;margin:0 6px 0 4px}" +
    "@media(max-width:600px){.map-nav{bottom:46px!important}}" +
    ".transit-ctl small{display:block;color:#9aa4aa;margin-top:4px;max-width:180px}";
  document.head.appendChild(css);

  function getJSON(name) {
    return fetch(base + name).then(function (r) { if (!r.ok) throw new Error(name); return r.json(); });
  }

  // Overlay panes: ~70% opacity with a faint glow in the overlay's own colour (pane-level, so crossing lines do not double up).
  function mkPane(name, z, color) {
    var el = map.createPane(name);
    el.style.zIndex = z; el.style.opacity = 0.9;
    el.style.filter = "drop-shadow(0 0 3px " + color + "80)";
    return el;
  }

  // Text above overlays on the existing raster base map (labels are baked into the OSM tiles, so there is no
  // separate label layer). A second copy of the same tile layer sits above the overlay panes, with the same dark
  // filter as .leaflet-tile-pane (styles/map.css) and mix-blend-mode "lighten": only pixels brighter than the overlay
  // under them show, which is the label text, so labels end up above the overlay lines.
  var lp = map.createPane("maplabels"); lp.style.zIndex = 450; lp.style.pointerEvents = "none";
  lp.style.filter = "brightness(0.6) invert(1) contrast(3) hue-rotate(200deg) saturate(0.3) brightness(0.7)";
  lp.style.mixBlendMode = "lighten";
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { pane: "maplabels", maxZoom: 18, attribution: "" }).addTo(map);

  // ---- Municipi (always on) ----
  mkPane("municipi", 380, "#7C6A9E").style.pointerEvents = "none";
  map.attributionControl.addAttribution('Municipi &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors');
  getJSON("municipi.json").then(function (list) {
    list.forEach(function (m) {
      m.rings.forEach(function (ring) {
        L.polygon(ring, { pane: "municipi", interactive: false, color: "#7C6A9E", weight: 2, dashArray: "6 4", fill: false, opacity: 0.9 }).addTo(map);
      });
      var label = L.marker(m.center, {
        title: m.name + " (double-click for Wikipedia)", keyboard: false, zIndexOffset: -500,
        icon: L.divIcon({ className: "municipio-label", html: "<span></span>", iconSize: [0, 0] })
      }).addTo(map);
      label.getElement().firstChild.textContent = m.name;
      label.on("dblclick", function (e) {
        L.DomEvent.stop(e);
        window.open(m.wiki, "_blank", "noopener");
      });
    });
  }).catch(function () {});

  // ---- Transit ----
  var STYLE = {
    metro: { weight: 5, opacity: 1 },
    tram: { weight: 3.5, opacity: 1, color: "#B2463D" },
    bus: { weight: 1.5, opacity: 1, color: "#566877" }
  };
  var METRO_COLORS = { MEA: "#B0592B", MEB: "#2A6CA3", MEB1: "#2A6CA3", MEC: "#00694A" };
  var groups = { metro: L.layerGroup(), tram: L.layerGroup(), bus: L.layerGroup() };
  var loaded = {};
  function draw(kind, lines) {
    lines.forEach(function (ln) {
      var st = L.extend({}, STYLE[kind]);
      if (kind === "metro") st.color = METRO_COLORS[ln.r] || (ln.c ? "#" + ln.c : "#444");
      var pn = "transit-" + kind + (kind === "metro" ? "-" + st.color.replace("#", "") : "");
      if (!map.getPane(pn)) mkPane(pn, kind === "bus" ? 388 : kind === "tram" ? 391 : 392, st.color);
      st.pane = pn;
      L.polyline(ln.p, st).bindTooltip((kind === "bus" ? "Bus " : kind === "tram" ? "Tram " : "Metro ") + ln.r, { sticky: true }).addTo(groups[kind]);
    });
  }
  function ensure(kind) {
    if (loaded[kind]) return loaded[kind];
    var file = kind === "bus" ? "transit-bus.json" : "transit-metro-tram.json";
    loaded[kind] = getJSON(file).then(function (d) {
      if (kind === "bus") draw("bus", d.bus);
      else { draw("metro", d.metro); draw("tram", d.tram); loaded.metro = loaded.tram = Promise.resolve(); }
    }).then(function () {
      if (kind === "bus") return;
      // One dot per metro station (metro only), from the same GTFS feed.
      return getJSON("metro-stations.json").then(function (sts) {
        if (!map.getPane("transit-stations")) mkPane("transit-stations", 393, "#cfc8b8");
        sts.forEach(function (s) {
          var col = s[3].length > 1 ? "#9a927f" : (METRO_COLORS[s[3][0]] || "#e8e0d0");
          L.circleMarker([s[1], s[2]], { pane: "transit-stations", radius: 4.5, weight: 2, color: col, fillColor: "#cfc8b8", fillOpacity: 1 })
            .bindTooltip(s[0] + " (Metro " + s[3].map(function (x) { return x.replace("ME", ""); }).join("/") + ")").addTo(groups.metro);
        });
      });
    }).catch(function () { loaded[kind] = null; });
    return loaded[kind];
  }
  var Ctl = L.Control.extend({
    options: { position: "topright" },
    onAdd: function () {
      var box = L.DomUtil.create("div", "transit-ctl");
      L.DomEvent.disableClickPropagation(box);
      var t = document.createElement("strong"); t.textContent = "Public transport"; box.appendChild(t);
      [["metro", "Metro", "#2A6CA3"], ["tram", "Tram", "#B2463D"], ["bus", "Bus", "#566877"]].forEach(function (k) {
        var l = document.createElement("label"), c = document.createElement("input");
        c.type = "checkbox"; l.appendChild(c);
        var sw = document.createElement("span"); sw.className = "sw"; sw.style.borderColor = k[2]; l.appendChild(sw);
        l.appendChild(document.createTextNode(k[1]));
        c.addEventListener("change", function () {
          if (c.checked) { ensure(k[0]).then(function () { if (c.checked) groups[k[0]].addTo(map); }); }
          else map.removeLayer(groups[k[0]]);
        });
        box.appendChild(l);
      });
      var s = document.createElement("small");
      s.textContent = "Current service lines from Roma Servizi per la Mobilita open data. Lines suspended for works are not shown.";
      box.appendChild(s);
      return box;
    }
  });
  new Ctl().addTo(map);
})();
