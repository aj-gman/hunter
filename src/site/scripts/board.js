// Evidence board landing page: pan/zoom, folder tiles, folder zoom, hover effects, pinned-card sway.
  // The board is an infinite-feeling canvas: #viewport fills the whole browser
  // window (and carries the cork-dark background), #board is the content layer
  // moved with translate + scale. Wheel zooms toward the cursor, drag pans.
  const board = document.getElementById('board');
  const vp = document.getElementById('viewport');
  // Folder names come from the board's group -> label map (generate-board.js);
  // the pinned badge that used to carry them is gone.
  const FOLDER_NAMES = (function () {
    try { return JSON.parse(board.dataset.folderNames || '{}') || {}; } catch (e) { return {}; }
  })();
  const MIN = 0.08, MAX = 3;
  let scale = 1, tx = 0, ty = 0;
  const reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  // Cork grain: one small tile, drawn once into a canvas and repeated by the compositor,
  // tinted the site's washed green (#4A6B62). It lies over the cork but under the notes,
  // so paper stays crisp, and it fades in as the camera closes in, where the bare cork
  // between the notes is what you are looking at. A folder's files are the subject, so
  // the grain steps out while one is open.
  const grain = (function () {
    const el = document.createElement('div');
    el.id = 'corkgrain';
    el.setAttribute('aria-hidden', 'true');
    const S = 180, cv = document.createElement('canvas');
    cv.width = cv.height = S;
    const ctx = cv.getContext && cv.getContext('2d');
    if (!ctx) return null;
    let a = 0x9e3779b9;
    const rnd = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    // Fine green flecks, then a sparser set of darker pits, like pressed cork.
    for (let i = 0; i < 2600; i++) {
      const x = rnd() * S, y = rnd() * S, r = 0.35 + rnd() * 0.75;
      ctx.fillStyle = 'rgba(74,107,98,' + (0.06 + rnd() * 0.16).toFixed(3) + ')';
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * (0.6 + rnd() * 0.7), rnd() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < 520; i++) {
      const x = rnd() * S, y = rnd() * S, r = 0.5 + rnd() * 1.1;
      ctx.fillStyle = 'rgba(9,13,11,' + (0.1 + rnd() * 0.18).toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    el.style.backgroundImage = 'url(' + cv.toDataURL('image/png') + ')';
    vp.insertBefore(el, board);
    return el;
  })();
  let grainOp = -1;
  function grainTarget() {
    if (!grain || bigpicShown()) return 0;
    const t = Math.min(1, Math.max(0, (scale - 0.5) / 0.6));
    return t * 0.55;
  }
  // Folder names are how you get anywhere, so they keep a floor of about 12px on
  // screen however far the camera pulls back, and the file count drops off below
  // 0.6 zoom where it would only be a grey line. The name re-wraps inside the flap
  // instead of being scaled as a picture, so it never spills over the folder edge.
  let lastLabels = '';
  function labelScale() {
    const need = base => Math.min(2.1, Math.max(1, 12 / (base * scale))).toFixed(2);
    const k = need(29) + need(15.3) + need(14) + (scale < 0.6 ? 'L' : '');
    if (k === lastLabels) return;
    lastLabels = k;
    board.style.setProperty('--zi', need(29));    // folder tile, top level
    board.style.setProperty('--zis', need(15.3)); // sub-folder tile
    board.style.setProperty('--zig', need(14));   // loose cluster tab
    board.classList.toggle('lowzoom', scale < 0.6);
  }
  function apply() {
    board.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + scale + ')';
    labelScale();
    if (grain) {
      const o = grainTarget();
      if (Math.abs(o - grainOp) > 0.015) { grainOp = o; grain.style.opacity = o.toFixed(3); }
    }
  }
  // Camera animation: scale is interpolated in log space around the board point at
  // the screen centre, so zooms feel even instead of snapping. Any user input cancels it.
  let camAnim = 0;
  function cancelCam() { if (camAnim) { cancelAnimationFrame(camAnim); camAnim = 0; } }
  function camTo(ntx, nty, ns, dur) {
    cancelCam();
    if (reduceMotion || !dur) { scale = ns; tx = ntx; ty = nty; apply(); return; }
    const vw = vp.clientWidth, vh = vp.clientHeight;
    const c0x = (vw / 2 - tx) / scale, c0y = (vh / 2 - ty) / scale;
    const c1x = (vw / 2 - ntx) / ns, c1y = (vh / 2 - nty) / ns;
    const l0 = Math.log(scale), l1 = Math.log(ns), t0 = performance.now();
    (function step(now) {
      const p = Math.min(1, (now - t0) / dur);
      const e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      scale = Math.exp(l0 + (l1 - l0) * e);
      tx = vw / 2 - (c0x + (c1x - c0x) * e) * scale;
      ty = vh / 2 - (c0y + (c1y - c0y) * e) * scale;
      apply();
      camAnim = p < 1 ? requestAnimationFrame(step) : 0;
    })(t0);
  }
  // Zoom to a new scale, keeping the board point under (px, py) fixed on screen.
  function zoomAt(f, px, py) {
    cancelCam();
    const next = Math.min(MAX, Math.max(MIN, scale * f));
    const k = next / scale;
    tx = px - (px - tx) * k;
    ty = py - (py - ty) * k;
    scale = next;
    apply();
  }
  function zoom(f) {
    const px = vp.clientWidth / 2, py = vp.clientHeight / 2;
    const next = Math.min(MAX, Math.max(MIN, scale * f)), k = next / scale;
    camTo(px - (px - tx) * k, py - (py - ty) * k, next, 260);
  }
  // Content bounds are generated into the board element at build time
  // (see generate-board.js); fallbacks keep zoom sane if they are missing.
  const BBOX = {
    x: +board.dataset.bx || 0,
    y: +board.dataset.by || 0,
    w: +board.dataset.bw || 1000,
    h: +board.dataset.bh || 1000,
  };
  // Usable view area: the viewport minus the fixed legend, controls and the
  // Bigger picture button, so fitted content can never slide under them.
  function usableView() {
    const vw = vp.clientWidth;
    let bottom = vp.clientHeight;
    ['legend', 'controls', 'bigpic'].forEach(id => {
      const el = document.getElementById(id);
      if (el && getComputedStyle(el).display !== 'none') {
        const r = el.getBoundingClientRect();
        // Only bars that sit along the bottom edge eat into the usable height; a
        // control parked in a top corner must not shrink the board to a strip.
        if (r.height > 0 && r.top > vp.clientHeight * 0.5) bottom = Math.min(bottom, r.top - 8);
      }
    });
    return { vw: vw, vh: Math.max(120, bottom) };
  }
  // Styles for folder tiles and the animated expand (kept here so the board stays one file).
  (function () {
    const st = document.createElement('style');
    st.textContent = [
      '#evidence-board svg#strings{overflow:visible;transition:opacity .25s}',
      '#evidence-board svg#strings.moving{opacity:0}',
      '#evidence-board svg#strings path.hid{display:none !important}',
      '#evidence-board #board.anim .card,#evidence-board #board.anim .glabel{transition:left .8s cubic-bezier(.4,0,.2,1),top .8s cubic-bezier(.4,0,.2,1),opacity .5s,transform .12s,box-shadow .12s}',
      '#evidence-board .card.collapsed{opacity:0 !important;pointer-events:none}',
      '#evidence-board .glabel.small{font-size:14px;padding:8px 18px 8px 12px;border-left-width:8px;letter-spacing:1.5px}',
      '#evidence-board .folder{position:absolute;width:14em;height:10em;transform:translate(-50%,-50%) rotate(var(--rot,0deg));z-index:6;cursor:pointer;transition:opacity .4s,transform .12s;filter:drop-shadow(0 .3em .5em rgba(0,0,0,.7));font-family:"Special Elite","Courier New",monospace}',
      '#evidence-board .folder:hover,#evidence-board .folder:focus-visible{transform:translate(-50%,-50%) rotate(0deg) scale(1.04)}',
      '#evidence-board .folder.open{opacity:0;pointer-events:none}',
      '#evidence-board .folder.dim{opacity:.16}',
      '#evidence-board .folder.faded{opacity:.06 !important;pointer-events:none}',
      '#evidence-board .folder .fb{position:absolute;left:0;right:4%;top:.9em;bottom:0;background:linear-gradient(176deg,#d3ad6f,#c39a5b);border-radius:.25em .5em .25em .25em;box-shadow:inset 0 .14em 0 rgba(255,255,255,.22)}',
      '#evidence-board .folder .fb::before{content:"";position:absolute;top:-.9em;left:6%;width:34%;height:.9em;background:#d3ad6f;border-radius:.45em .45em 0 0}',
      '#evidence-board .folder .ff{position:absolute;left:0;right:4%;bottom:0;height:5.8em;background:linear-gradient(170deg,#dcb878,#c79c5c);border-radius:.2em .6em .25em .25em;box-shadow:inset 0 .15em 0 rgba(255,255,255,.25);padding:.55em .7em .5em;display:flex;flex-direction:column;justify-content:center;gap:.3em}',
      '#evidence-board .folder .fname{display:block;background:none;color:#2a1e0e;font-weight:800;font-size:calc(1.45em * min(var(--zi,1),var(--zimax,2.1)));letter-spacing:.02em;line-height:1.1;padding:0;border:0;white-space:normal;overflow-wrap:break-word;text-align:center;text-shadow:0 .06em 0 rgba(255,247,230,.4)}',
      '#evidence-board .folder.sub .fname{font-size:calc(1.45em * min(var(--zis,1),var(--zimax,2.1)))}',
      '#evidence-board .glabel.small{font-size:calc(14px * var(--zig,1))}',
      '#evidence-board #board.lowzoom .folder .ff b{display:none}',
      '#evidence-board .folder .ff b{display:block;font-weight:400;font-size:.7em;color:#3b2a10;letter-spacing:.06em;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    ].join('\n');
    document.head.appendChild(st);
  })();
  const cardEls = Array.prototype.slice.call(document.querySelectorAll('.card'));
  const labelEls = Array.prototype.slice.call(document.querySelectorAll('.glabel'));
  const strEl = document.getElementById('strings');
  const pathEls = Array.prototype.slice.call(strEl.querySelectorAll('path'));
  cardEls.forEach(c => { c.dataset.ox = parseFloat(c.style.left); c.dataset.oy = parseFloat(c.style.top); });
  labelEls.forEach(l => { l.dataset.ox = parseFloat(l.style.left); l.dataset.oy = parseFloat(l.style.top); });
  const cardById = {};
  cardEls.forEach(c => { cardById[c.dataset.id] = c; });
  pathEls.forEach(p => {
    const n = (p.getAttribute('d').match(/-?\d+(\.\d+)?/g) || []).map(Number);
    if (n.length === 6) p.__orig = n;
  });
  // Folder model. A folder with more than 5 files, and every sub-folder, is drawn as a
  // manila folder tile showing its file edges; its files stay hidden until it is opened.
  // Sub-folders stay visible as smaller tiles beneath their top-level folder.
  const G = {};
  const grp = k => G[k] || (G[k] = { key: k, cards: [], label: null, root: k, sub: false, tile: false, collapsed: false, cx: 0, cy: 0, ex: 0, ey: 0, dx: 0, dy: 0, el: null });
  cardEls.forEach(c => grp(c.dataset.group).cards.push(c));
  labelEls.forEach(l => { grp(l.dataset.g).label = l; });
  const keys = Object.keys(G);
  keys.forEach(k => {
    let best = null;
    keys.forEach(o => { if (o !== k && k.indexOf(o + '/') === 0 && (!best || o.length > best.length)) best = o; });
    G[k].parentKey = best;
  });
  keys.forEach(k => { let r = k; while (G[r].parentKey) r = G[r].parentKey; G[k].root = r; G[k].sub = r !== k; });
  keys.forEach(k => { G[k].kids = []; G[k].depth = 0; for (let q = G[k].parentKey; q; q = G[q].parentKey) G[k].depth++; });
  keys.forEach(k => { if (G[k].parentKey) G[G[k].parentKey].kids.push(k); });
  keys.forEach(k => { const g = G[k]; g.tile = g.sub || g.cards.length > 5; g.collapsed = g.tile; });
  // Two notes hold the centre of the board: the hub and No Gods, No Masters. They
  // keep a fixed axis while every folder moves around them.
  const axisCards = [];
  (function () {
    const hub = board.querySelector('.card.hub');
    const ngnm = cardEls.filter(c => /no-gods-no-masters\/$/.test(c.getAttribute('href') || ''))[0];
    [hub, ngnm].forEach(c => { if (c) { c.dataset.axis = '1'; axisCards.push(c); } });
  })();
  const axisPins = {};
  keys.forEach(k => {
    const g = G[k];
    if (g.cards.length && g.cards.every(c => c.dataset.axis) && !g.kids.length) {
      // A folder whose only file is an anchor has no cluster of its own to place.
      g.axisOnly = true;
      if (g.label) g.label.style.display = 'none';
    }
  });
  // How wide a name would render at a given size, so a long word never has to break
  // mid-word when the label grows at low zoom.
  const measureCv = document.createElement('canvas').getContext && document.createElement('canvas').getContext('2d');
  function nameWidth(txt, px) {
    if (!measureCv) return 0;
    measureCv.font = '800 ' + px + 'px "Special Elite","Courier New",monospace';
    return measureCv.measureText(txt).width;
  }
  const TW = 280, TH = 200, UGAP = 64, SGAP = 44, SUBW = 900;
  const sf = g => Math.pow(0.78, g.depth);
  function hsh(k, n) { let h = 2166136261 ^ n; for (let i = 0; i < k.length; i++) { h = Math.imul(h ^ k.charCodeAt(i), 16777619); } return ((h >>> 0) % 1000) / 1000; }
  function tileDims(g) {
    return g.sub ? { w: 168 * sf(g), h: 120 * sf(g), top: 22 * sf(g), rw: 172 * sf(g), rh: 148 * sf(g) } : { w: TW, h: TH, top: 31, rw: TW, rh: 237 };
  }
  keys.forEach(k => {
    const g = G[k];
    if (!g.tile) return;
    const d = tileDims(g), el = document.createElement('div');
    el.className = g.sub ? 'folder sub' : 'folder'; el.dataset.g = k; el.tabIndex = 0; el.setAttribute('role', 'button');
    el.style.fontSize = (g.sub ? 13.5 * sf(g) : 20) + 'px';
    el.style.setProperty('--rot', (g.sub ? (hsh(k, 1) - 0.5) * 7 : -0.8) + 'deg');
    // One manila folder: a single back panel with its tab, and the front flap
    // carrying the folder name above its file count. No push pin: folders lie on
    // the board, the pins belong to the notes.
    const back = document.createElement('i'); back.className = 'fb'; el.appendChild(back);
    const ff = document.createElement('span'); ff.className = 'ff';
    const nsub = g.kids.length;
    const name = FOLDER_NAMES[k] || k.split('/').pop();
    const nm = document.createElement('span'); nm.className = 'fname'; nm.textContent = name;
    // Ceiling for this tile's label: the widest the name can get before it must break.
    const basePx = 1.45 * (g.sub ? 13.5 * sf(g) : 20), flapW = d.w * 0.96 - 1.4 * (g.sub ? 13.5 * sf(g) : 20);
    const natW = nameWidth(name, basePx);
    if (natW > 0) el.style.setProperty('--zimax', Math.max(1, Math.min(2.1, flapW / natW)).toFixed(2));
    const b = document.createElement('b');
    b.textContent = g.cards.length + (g.cards.length === 1 ? ' file' : ' files') + (nsub ? ' + ' + nsub + (nsub === 1 ? ' folder' : ' folders') : '');
    ff.appendChild(nm); ff.appendChild(b); el.appendChild(ff);
    el.setAttribute('aria-label', 'Open folder ' + name);
    el.addEventListener('click', () => zoomFolder(k));
    el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); zoomFolder(k); } });
    board.appendChild(el);
    g.el = el;
  });
  // Loose clusters (five files or fewer, no sub-folders) used to sit on the board as
  // unnamed cards. Each one now gets a manila tab carrying its folder name on the
  // cluster's top edge, over a faint folder back, so a group of notes reads as one
  // folder laid open on the cork instead of as scattered paper.
  const TAB_PAD = 16;
  keys.forEach(k => {
    const g = G[k];
    if (g.tile || g.axisOnly) return;         // tiles carry their own name; anchors sit alone
    const cr = clusterRect(g);
    const name = FOLDER_NAMES[k] || k.split('/').pop();
    const back = document.createElement('i');
    back.className = 'gback';
    back.dataset.g = k;
    back.dataset.ox = cr.x0 - TAB_PAD;
    back.dataset.oy = cr.y0 - TAB_PAD;
    back.dataset.w = cr.w + TAB_PAD * 2;
    back.dataset.h = cr.h + TAB_PAD * 2;
    back.style.width = back.dataset.w + 'px';
    back.style.height = back.dataset.h + 'px';
    board.insertBefore(back, board.firstChild);
    const tab = document.createElement('div');
    tab.className = 'glabel gtab';
    tab.dataset.g = k;
    tab.dataset.ox = cr.x0 - TAB_PAD;
    tab.dataset.oy = cr.y0 - TAB_PAD;
    tab.textContent = name;
    tab.setAttribute('aria-hidden', 'true');
    tab.style.setProperty('--rot', ((hsh(k, 5) - 0.5) * 1.6) + 'deg');
    board.appendChild(tab);
    g.label = tab;
    g.back = back;
  });
  // Original (generated) bounds of one folder's files plus its label.
  function clusterRect(g) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    g.cards.forEach(c => {
      if (c.dataset.axis) return;
      const x = +c.dataset.ox, y = +c.dataset.oy, hw = c.offsetWidth / 2 + 10, hh = c.offsetHeight / 2 + 10;
      x0 = Math.min(x0, x - hw); y0 = Math.min(y0, y - hh); x1 = Math.max(x1, x + hw); y1 = Math.max(y1, y + hh);
    });
    if (x0 > x1) return { x0: 0, y0: 0, x1: 0, y1: 0, w: 0, h: 0 };
    if (g.label) {
      const l = g.label, x = +l.dataset.ox, y = +l.dataset.oy;
      if (l.classList.contains('gtab')) {
        // Tab sits on the cluster's top-left corner and grows upward from it.
        x0 = Math.min(x0, x - 6); y0 = Math.min(y0, y - l.offsetHeight - 6);
        x1 = Math.max(x1, x + l.offsetWidth + 6); y1 = Math.max(y1, y + 6);
      } else {
        const hw = l.offsetWidth / 2 + 6, hh = l.offsetHeight / 2 + 6;
        x0 = Math.min(x0, x - hw); y0 = Math.min(y0, y - hh); x1 = Math.max(x1, x + hw); y1 = Math.max(y1, y + hh);
      }
    }
    return { x0: x0, y0: y0, x1: x1, y1: y1, w: x1 - x0, h: y1 - y0 };
  }
  const strings = document.getElementById('strings');
  let motionT = 0;
  function motion() {
    if (reduceMotion) return;
    board.classList.add('anim'); strings.classList.add('moving');
    clearTimeout(motionT);
    motionT = setTimeout(() => { board.classList.remove('anim'); strings.classList.remove('moving'); }, 900);
  }
  // Folder-to-sub-folder threads (thin dashed strings), so the hierarchy reads on the board.
  const SVGNS = 'http://www.w3.org/2000/svg';
  const threads = [];
  keys.forEach(k => {
    if (!G[k].parentKey) return;
    const ln = document.createElementNS(SVGNS, 'line');
    ln.setAttribute('stroke', '#c9a45c'); ln.setAttribute('stroke-width', '2.2'); ln.setAttribute('stroke-dasharray', '7 6'); ln.setAttribute('stroke-linecap', 'round'); ln.setAttribute('opacity', '.75');
    strEl.insertBefore(ln, strEl.firstChild);
    threads.push({ ln: ln, k: k });
  });
  function anchorOf(g) {
    if (g.tile) return { x: g.cx, y: g.cy };
    const c = clusterRect(g); return { x: (c.x0 + c.x1) / 2 + g.dx, y: c.y1 + g.dy - 20 };
  }
  function applyThreads() {
    threads.forEach(t => {
      const g = G[t.k], p = G[g.parentKey], a = anchorOf(p), b = anchorOf(g);
      const open = keys.some(q => G[q].tile && !G[q].collapsed);
      t.ln.style.display = open ? 'none' : '';
      t.ln.setAttribute('x1', a.x); t.ln.setAttribute('y1', a.y); t.ln.setAttribute('x2', b.x); t.ln.setAttribute('y2', b.y);
    });
  }
  function applyWires() {
    applyThreads();
    pathEls.forEach(p => {
      const o = p.__orig;
      if (!o) return;
      const a = cardById[p.dataset.a], b = cardById[p.dataset.b], ga = G[a.dataset.group];
      p.classList.toggle('hid', ga === G[b.dataset.group] && ga.tile && ga.collapsed);
      const ax = parseFloat(a.style.left), ay = parseFloat(a.style.top), bx = parseFloat(b.style.left), by = parseFloat(b.style.top);
      const cx = (ax + bx) / 2 + (o[2] - (o[0] + o[4]) / 2), cy = (ay + by) / 2 + (o[3] - (o[1] + o[5]) / 2);
      p.setAttribute('d', 'M' + ax + ',' + ay + ' Q' + cx + ',' + cy + ' ' + bx + ',' + by);
    });
  }
  function applyPositions() {
    keys.forEach(k => {
      const g = G[k], d = tileDims(g), hid = g.tile && g.collapsed;
      g.cards.forEach(c => {
        if (c.dataset.axis) return;
        let x, y;
        const gp = (!g.collapsed && g.grid) ? g.grid[c.dataset.id] : null;
        if (gp) { x = gp.x; y = gp.y; }
        else if (g.tile) { if (g.collapsed) { x = g.cx; y = g.cy; } else { x = +c.dataset.ox + g.ex; y = +c.dataset.oy + g.ey; } }
        else { x = +c.dataset.ox + g.dx; y = +c.dataset.oy + g.dy; }
        c.style.left = x + 'px'; c.style.top = y + 'px';
        c.classList.toggle('collapsed', hid);
      });
      if (g.label) {
        const l = g.label; let x, y;
        if (g.tile) { if (g.collapsed) { x = g.cx; y = g.cy - d.h / 2 - 2; } else { x = +l.dataset.ox + g.ex; y = +l.dataset.oy + g.ey; } }
        else { x = +l.dataset.ox + g.dx; y = +l.dataset.oy + g.dy; }
        l.style.left = x + 'px'; l.style.top = y + 'px';
        l.classList.toggle('small', g.sub && hid);
        l.style.fontSize = (g.sub && hid) ? (14 * sf(g)) + 'px' : '';
      }
      if (g.el) { g.el.style.left = g.cx + 'px'; g.el.style.top = g.cy + 'px'; g.el.classList.toggle('open', !g.collapsed); }
      if (g.back) { g.back.style.left = (+g.back.dataset.ox + g.dx) + 'px'; g.back.style.top = (+g.back.dataset.oy + g.dy) + 'px'; }
    });
    Object.keys(axisPins).forEach(id => {
      const c = cardById[id];
      if (c) { c.style.left = axisPins[id].x + 'px'; c.style.top = axisPins[id].y + 'px'; }
    });
    applyWires();
  }
  // Opening a tile: its files fan out above the tile (bottom edges aligned).
  function openTile(g) {
    if (g.label) g.label.classList.remove('small');
    // Opened files go into a tidy grid centred where the folder was, instead of
    // keeping their generated offsets and overlapping each other.
    const n = g.cards.length;
    // A phone gets two columns: fewer files per row keeps the note titles big
    // enough to read once the camera settles on the folder.
    const cols = vp.clientWidth < 700 ? Math.min(2, n) : Math.max(1, Math.min(5, Math.ceil(Math.sqrt(n * 1.5))));
    const rows = Math.ceil(n / cols);
    let cw = 0, ch = 0;
    g.cards.forEach(c => { cw = Math.max(cw, c.offsetWidth); ch = Math.max(ch, c.offsetHeight); });
    const gx = cw + 46, gy = ch + 46;
    const W = cols * gx, H = rows * gy;
    const x0 = g.cx - W / 2 + gx / 2, y0 = g.cy - H / 2 + gy / 2;
    g.grid = {};
    g.cards.forEach((c, i) => {
      g.grid[c.dataset.id] = { x: x0 + (i % cols) * gx, y: y0 + Math.floor(i / cols) * gy };
    });
    g.gridRect = { x0: x0 - gx / 2, y0: y0 - gy / 2, w: W, h: H };
    g.collapsed = false;
  }
  // Rigid packing: top-level folder units (folder or its files, plus sub-folder tiles
  // beneath) are packed tightly into the window's shape.
  const GAP = 70, PAD = 40;
  function buildUnits() {
    const units = [];
    // Recursive unit: the folder (tile or its open files), then its immediate sub-folders beneath it.
    function unit(k) {
      const g = G[k];
      let rr;
      if (g.sub) rr = { w: 172 * sf(g), h: 148 * sf(g) };
      else if (g.tile) rr = { w: TW, h: 237 };
      else { const c = clusterRect(g); rr = { w: c.w, h: c.h, x0: c.x0, y0: c.y0 }; }
      const kids = g.kids.map(unit), rows = []; let row = [], rw = 0;
      kids.forEach(u => {
        if (row.length && rw + SGAP + u.w > SUBW) { rows.push({ items: row, w: rw, h: row.reduce((m, q) => Math.max(m, q.h), 0) }); row = []; rw = 0; }
        rw += (row.length ? SGAP : 0) + u.w; row.push(u);
      });
      if (row.length) rows.push({ items: row, w: rw, h: row.reduce((m, q) => Math.max(m, q.h), 0) });
      const sw = rows.reduce((m, r) => Math.max(m, r.w), 0), uw = Math.max(rr.w, sw);
      const rh = rows.reduce((t, r) => t + r.h, 0) + Math.max(0, rows.length - 1) * SGAP;
      return { k: k, w: uw, h: rr.h + (rows.length ? UGAP + rh : 0), rr: rr, rows: rows };
    }
    keys.filter(k => !G[k].sub && !G[k].axisOnly).forEach(k => units.push(unit(k)));
    return { units: units };
  }
  function shelf(order, W) {
    let x = 0, y = 0, rowH = 0, usedW = 0, row = [];
    const rows = [];
    order.forEach(r => {
      if (x > 0 && x + r.w > W) { rows.push({ items: row, h: rowH, y: y }); y += rowH + GAP; x = 0; rowH = 0; row = []; }
      row.push({ r: r, x: x }); x += r.w + GAP; usedW = Math.max(usedW, x - GAP); rowH = Math.max(rowH, r.h);
    });
    rows.push({ items: row, h: rowH, y: y });
    return { rows: rows, w: usedW, h: y + rowH };
  }
  function permute(a, n, out, cap) {
    if (out.length > cap) return;
    if (n <= 1) { out.push(a.slice()); return; }
    for (let i = 0; i < n; i++) {
      permute(a, n - 1, out, cap);
      const j = n % 2 ? 0 : i, t = a[n - 1]; a[n - 1] = a[j]; a[j] = t;
    }
  }
  function place(r, nx, ny) {
    const g = G[r.k], rx = nx + (r.w - r.rr.w) / 2;
    if (g.sub) { const d = tileDims(g); g.cx = rx + d.rw / 2 + (hsh(r.k, 2) - 0.5) * 36; g.cy = ny + d.top + d.h / 2 + (hsh(r.k, 3) - 0.5) * 36; }
    else if (g.tile) { g.cx = rx + TW / 2; g.cy = ny + 31 + TH / 2; }
    else { g.dx = rx - r.rr.x0; g.dy = ny - r.rr.y0; }
    let y = ny + r.rr.h + UGAP;
    r.rows.forEach(rw => {
      let x = nx + (r.w - rw.w) / 2;
      rw.items.forEach(u => { place(u, x, y); x += u.w + SGAP; });
      y += rw.h + SGAP;
    });
  }
  function spread(vw, vh) {
    const bu = buildUnits(), gr = bu.units;
    let orders = [];
    if (gr.length <= 6) permute(gr.slice(), gr.length, orders, 6000);
    else orders = [gr.slice().sort((a, b) => b.h - a.h)];
    const all = gr;
    const minW = Math.max.apply(null, all.map(r => r.w)), totW = all.reduce((s, r) => s + r.w + GAP, 0);
    let best = null;
    orders.forEach(o => {
      for (let W = minW; W <= totW; W += 40) {
        const L = shelf(o, W), sc = Math.min(vw / (L.w + 2 * PAD), vh / (L.h + 2 * PAD));
        if (!best || sc > best.sc + 1e-9) best = { sc: sc, L: L };
      }
    });
    // The axis: the hub and No Gods keep a fixed place in the middle of the board and
    // the folder rows stack above and below them (beside them on a phone). The axis
    // never moves between layouts; only the folders around it do.
    const phone = vw < 700;
    const hub = axisCards[0], ngnm = axisCards[1];
    const hw = hub ? hub.offsetWidth : 200, hh = hub ? hub.offsetHeight : 245;
    const nw = ngnm ? ngnm.offsetWidth : 200, nh = ngnm ? ngnm.offsetHeight : 135;
    const AXGAP = phone ? 96 : 180;
    const axisW = phone ? Math.max(hw, nw) : hw + AXGAP + nw;
    const axisH = phone ? hh + AXGAP + nh : Math.max(hh, nh);
    const rows = best.L.rows, topCount = Math.ceil(rows.length / 2);
    const contentW = Math.max(best.L.w, axisW);
    let y = PAD;
    const rowY = [];
    rows.forEach((row, i) => {
      if (i === topCount) y += axisH + GAP;
      rowY.push(y);
      y += row.h + GAP;
    });
    const axisY = y - rows.slice(topCount).reduce((t, r) => t + r.h + GAP, 0) - (rows.length > topCount ? axisH + GAP : 0);
    const midX = PAD + contentW / 2;
    rows.forEach((row, i) => {
      const rwid = row.items[row.items.length - 1].x + row.items[row.items.length - 1].r.w;
      row.items.forEach(p => {
        const r = p.r, nx = PAD + p.x + (contentW - rwid) / 2, ny = rowY[i] + (row.h - r.h) / 2;
        place(r, nx, ny);
      });
    });
    if (hub) axisPins[hub.dataset.id] = phone
      ? { x: midX, y: axisY + hh / 2 }
      : { x: midX - axisW / 2 + hw / 2, y: axisY + axisH / 2 };
    if (ngnm) axisPins[ngnm.dataset.id] = phone
      ? { x: midX, y: axisY + hh + AXGAP + nh / 2 }
      : { x: midX + axisW / 2 - nw / 2, y: axisY + axisH / 2 };
    applyPositions();
    cur = { x: 0, y: 0, w: contentW + 2 * PAD, h: y - GAP + PAD };
    board.style.width = Math.max(cur.w, 1) + 'px';
    board.style.height = Math.max(cur.h, 1) + 'px';

  }
  let cur = BBOX;
  // Centre the board rectangle (bx, by, bw, bh) in the usable view.
  function showRect(bx, by, bw, bh, fill, minScale, dur) {
    const u = usableView();
    const ns = Math.min(MAX, Math.max(minScale, Math.min(u.vw / bw, u.vh / bh) * fill));
    camTo((u.vw - bw * ns) / 2 - bx * ns, (u.vh - bh * ns) / 2 - by * ns, ns, dur || 0);
  }
  function bigpicShown() { return getComputedStyle(document.getElementById('bigpic')).display !== 'none'; }
  // Phone widths: the legend and the control bar are fixed to the window, so the canvas
  // ends above them instead of drawing folders underneath them.
  function layoutBars() {
    if (!vp) return;
    if (vp.clientWidth >= 700) { vp.style.bottom = ''; return; }
    let top = window.innerHeight;
    ['legend', 'controls'].forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (r.height > 0) top = Math.min(top, r.top);
    });
    vp.style.bottom = Math.max(0, Math.round(window.innerHeight - top + 8)) + 'px';
  }
  function fit(anim) {
    if (anim === undefined) anim = true;
    if (anim && bigpicShown()) { bigPicture(); return; }
    const u = usableView();
    spread(u.vw, u.vh);
    showRect(cur.x, cur.y, cur.w, cur.h, 0.98, MIN, anim ? 700 : 0);
  }
  // Opening view: the board opens on the hub at a size where the notes can be read,
  // with Fit still one click away, instead of shrinking all 63 notes into one screen.
  function openOnHub(dur) {
    const u = usableView();
    spread(u.vw, u.vh);
    const hub = document.querySelector('#board .card.hub') || document.querySelector('#board .card');
    if (!hub) { fit(false); return; }
    // 0.7 keeps a note title near 12px on a desktop screen; a phone gets a little less
    // so the hub still leaves room for its neighbours.
    const ns = u.vw < 700 ? 0.6 : 0.7;
    const hx = parseFloat(hub.style.left), hy = parseFloat(hub.style.top);
    camTo(u.vw * 0.45 - hx * ns, u.vh * 0.42 - hy * ns, ns, dur || 0);
  }
  layoutBars();
  if (location.hash === '#zoom') { scale = 0.85; tx = -650 * scale; ty = -300 * scale; apply(); } else { openOnHub(0); }
  let lastW = vp.clientWidth, lastH = vp.clientHeight, rzT = 0;
  window.addEventListener('resize', () => {
    clearTimeout(rzT);
    rzT = setTimeout(() => {
      const w = vp.clientWidth, h = vp.clientHeight;
      // ignore small height changes (mobile address bar); refit on real changes
      if (Math.abs(w - lastW) < 40 && Math.abs(h - lastH) < 150) return;
      lastW = w; lastH = h;
      layoutBars();
      if (!bigpicShown()) { if (touched) fit(false); else openOnHub(0); }
    }, 150);
  });
  // Web fonts change the legend's height; refit once they load unless the user already moved the view.
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!touched && !bigpicShown()) openOnHub(0); });
  // Mouse wheel / trackpad zoom toward the cursor (pinch on a trackpad arrives as ctrl+wheel).
  let touched = false;
  vp.addEventListener('wheel', e => {
    e.preventDefault(); touched = true;
    let dy = e.deltaY;
    if (e.deltaMode === 1) dy *= 16; else if (e.deltaMode === 2) dy *= 400;
    const f = Math.exp(-Math.max(-120, Math.min(120, dy)) * (e.ctrlKey ? 0.01 : 0.0015));
    zoomAt(f, e.clientX, e.clientY);
  }, { passive: false });
  // Drag to pan. A drag that moved more than a few pixels must not open a note.
  let drag = null, moved = false;
  vp.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    cancelCam();
    drag = { x: e.clientX, y: e.clientY, tx: tx, ty: ty, id: e.pointerId };
    moved = false;
  });
  vp.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!moved && Math.hypot(dx, dy) > 5) { moved = true; vp.classList.add('panning'); try { vp.setPointerCapture(e.pointerId); } catch (_) {} }
    if (moved) { touched = true; tx = drag.tx + dx; ty = drag.ty + dy; apply(); }
  });
  function endDrag(e) {
    if (drag && e.pointerId === drag.id) { drag = null; vp.classList.remove('panning'); }
  }
  vp.addEventListener('dragstart', e => e.preventDefault());
  vp.addEventListener('pointerup', endDrag);
  vp.addEventListener('pointercancel', endDrag);
  vp.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  document.addEventListener('keydown', e => {
    if (e.key === '+' || e.key === '=') zoom(1.25); if (e.key === '-') zoom(0.8); if (e.key === '0') fit();
  });
  const cards = {};
  document.querySelectorAll('.card').forEach(c => cards[c.dataset.id] = c);
  const tileEls = Array.prototype.slice.call(document.querySelectorAll('.folder'));
  // pinned-to-a-real-board feel: each card gets its own random sway noise on hover
  document.querySelectorAll('.card, .glabel').forEach(c => {
    c.style.setProperty('--sway', (0.5 + Math.random() * 1.6).toFixed(2) + 'deg');
    c.style.setProperty('--swaydur', (1.2 + Math.random() * 1.8).toFixed(2) + 's');
    c.style.setProperty('--swaydelay', (-Math.random() * 2).toFixed(2) + 's');
  });
  function clearHover() {
    strings.classList.remove('dim');
    strings.querySelectorAll('.hot').forEach(p => p.classList.remove('hot'));
    Object.values(cards).forEach(k => k.classList.remove('dim'));
    tileEls.forEach(t => t.classList.remove('dim'));
    document.querySelectorAll('.gtab').forEach(t => t.classList.remove('dim'));
  }
  document.querySelectorAll('.card').forEach(c => {
    c.addEventListener('mouseenter', () => {
      const id = c.dataset.id;
      strings.classList.add('dim');
      const linked = new Set([id]);
      strings.querySelectorAll('path').forEach(p => {
        if (p.dataset.a === id || p.dataset.b === id) {
          p.classList.add('hot');
          linked.add(p.dataset.a === id ? p.dataset.b : p.dataset.a);
        }
      });
      Object.values(cards).forEach(k => { if (!linked.has(k.dataset.id)) k.classList.add('dim'); });
      const lg = new Set(); linked.forEach(i => lg.add(cards[i].dataset.group));
      tileEls.forEach(t => { if (!lg.has(t.dataset.g)) t.classList.add('dim'); });
      document.querySelectorAll('.gtab').forEach(t => t.classList.toggle('dim', !lg.has(t.dataset.g)));
    });
    c.addEventListener('mouseleave', clearHover);
  });
  tileEls.forEach(t => {
    t.addEventListener('mouseenter', () => {
      const g = t.dataset.g, lg = new Set([g]);
      strings.classList.add('dim');
      strings.querySelectorAll('path').forEach(p => {
        const ga = cardById[p.dataset.a].dataset.group, gb = cardById[p.dataset.b].dataset.group;
        if ((ga === g || gb === g) && ga !== gb) { p.classList.add('hot'); lg.add(ga); lg.add(gb); }
      });
      tileEls.forEach(o => { if (!lg.has(o.dataset.g)) o.classList.add('dim'); });
    });
    t.addEventListener('mouseleave', clearHover);
  });
  let foldTitle = null;
  function showFolderTitle(g) {
    if (!foldTitle) {
      foldTitle = document.createElement('div');
      foldTitle.className = 'foldertitle';
      board.appendChild(foldTitle);
    }
    const name = FOLDER_NAMES[g.key] || g.key.split('/').pop();
    foldTitle.textContent = '';
    const b = document.createElement('b'); b.textContent = name;
    const c = document.createElement('span');
    c.textContent = g.cards.length + (g.cards.length === 1 ? ' file' : ' files');
    foldTitle.appendChild(b); foldTitle.appendChild(c);
    const r = g.gridRect || { x0: g.cx - 200, y0: g.cy - 150 };
    foldTitle.style.left = r.x0 + 'px';
    foldTitle.style.top = (r.y0 - 104) + 'px';
    foldTitle.style.display = 'block';
  }
  function zoomFolder(g) {
    const grp0 = G[g];
    if (!grp0) return;
    // one folder open at a time; opening one closes the others
    keys.forEach(k => { if (k !== g && G[k].tile) { G[k].collapsed = true; G[k].grid = null; } });
    if (grp0.tile && grp0.collapsed) openTile(grp0);
    motion();
    applyPositions();
    const vis = new Set([g]);
    G[g].kids.forEach(k => vis.add(k));
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    const grow = (cx, cy, w, h) => { x0 = Math.min(x0, cx - w / 2); x1 = Math.max(x1, cx + w / 2); y0 = Math.min(y0, cy - h / 2); y1 = Math.max(y1, cy + h / 2); };
    if (grp0.tile && grp0.gridRect) {
      // Frame the opened folder from the grid it was just given, not from card
      // positions that may still be mid-transition.
      const r = grp0.gridRect;
      x0 = Math.min(x0, r.x0); y0 = Math.min(y0, r.y0 - 120);
      x1 = Math.max(x1, r.x0 + r.w); y1 = Math.max(y1, r.y0 + r.h);
    } else {
      grp0.cards.forEach(c => grow(parseFloat(c.style.left), parseFloat(c.style.top), c.offsetWidth, c.offsetHeight));
    }
    if (grp0.label) grow(parseFloat(grp0.label.style.left), parseFloat(grp0.label.style.top), grp0.label.offsetWidth, grp0.label.offsetHeight);
    vis.forEach(k => { if (k !== g) { const d = tileDims(G[k]); grow(G[k].cx, G[k].cy - 18, d.rw, d.h + 40); } });
    if (grp0.tile) showFolderTitle(grp0);
    document.getElementById('bigpic').style.display = 'block';
    const u = usableView();
    if (u.vw < 700) {
      // On a phone, frame the folder by its width so the notes stay readable and
      // let the column run past the bottom of the screen instead of shrinking to dots.
      const bw = x1 - x0 + 120, bh = y1 - y0 + 160;
      const ns = Math.min(MAX, Math.max(0.45, (u.vw - 28) / bw));
      camTo((u.vw - bw * ns) / 2 - (x0 - 60) * ns, Math.max(10, (u.vh - bh * ns) / 2) - (y0 - 60) * ns, ns, 900);
    } else {
      showRect(x0 - 90, y0 - 90, x1 - x0 + 180, y1 - y0 + 180, 0.92, 0.15, 900);
    }
    Object.values(cards).forEach(c => {
      const away = c.dataset.group !== g;
      c.classList.toggle('faded', away);
      // Cards from other folders step out of the way completely: an opened folder
      // should read as one folder, not as its files behind a wall of ghosts.
      c.style.visibility = away ? 'hidden' : '';
    });
    // One folder on the cork, one label: the plate above the grid names the folder,
    // so no folder tab and no folder cover stays in the view behind the files.
    document.querySelectorAll('.glabel').forEach(l => {
      l.classList.toggle('faded', !vis.has(l.dataset.g));
      l.style.visibility = 'hidden';
    });
    document.querySelectorAll('.gback').forEach(b => {
      const inside = b.dataset.g === g;
      b.classList.toggle('faded', !inside);
      b.style.visibility = inside ? '' : 'hidden';
    });
    tileEls.forEach(t => {
      const away = t.dataset.g !== g;
      t.classList.toggle('faded', away);
      t.style.visibility = 'hidden';
    });
    strings.querySelectorAll('path').forEach(p => {
      p.classList.toggle('faded', !(cardById[p.dataset.a].dataset.group === g && cardById[p.dataset.b].dataset.group === g));
    });
  }
  function bigPicture() {
    keys.forEach(k => { if (G[k].tile) { G[k].collapsed = true; G[k].grid = null; } });
    if (foldTitle) foldTitle.style.display = 'none';
    motion();
    Object.values(cards).forEach(c => { c.classList.remove('faded'); c.style.opacity = ''; c.style.visibility = ''; });
    document.querySelectorAll('.glabel').forEach(l => { l.classList.remove('faded'); l.style.visibility = ''; });
    document.querySelectorAll('.gback').forEach(b => { b.classList.remove('faded'); b.style.visibility = ''; });
    tileEls.forEach(t => { t.classList.remove('faded'); t.style.opacity = ''; t.style.visibility = ''; });
    strings.querySelectorAll('.faded').forEach(p => p.classList.remove('faded'));
    document.getElementById('bigpic').style.display = 'none';
    fit(true);
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape') bigPicture(); });
