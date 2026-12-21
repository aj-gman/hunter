// Decorative "worn paper" noise: random coffee stains, fingerprints, scribbles, tape and
// weathering drawn UNDER the page text, tinted with the site accent. Purely visual.
(function () {
  var cs = document.currentScript;
  var base = (cs && cs.src ? cs.src.replace(/scripts\/noise\.js.*$/, '') : '/') + 'img/noise/';
  var COUNT = 30, ACCENT_TINT = true;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-data: reduce)').matches) return;
  function seeded(str) {
    var h = 1779033703 ^ str.length;
    for (var i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
    var a = h >>> 0;
    return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  var css = document.createElement('style');
  css.textContent =
    '.noise-layer{position:absolute;left:0;top:0;width:100%;pointer-events:none;overflow:hidden;user-select:none}' +
    '.noise-layer img{position:absolute;height:auto;max-width:none;pointer-events:none;user-select:none}' +
    '.noise-layer.on-page{z-index:-1}' +
    '.noise-layer.on-board{height:100%;overflow:visible;z-index:0}' +
    '.noise-layer .noise-bake{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none}';
  document.head.appendChild(css);
  function fill(layer, n, rnd, place) {
    var pool = [];
    for (var k = 1; k <= COUNT; k++) pool.push(k);
    for (var j = pool.length - 1; j > 0; j--) { var m = Math.floor(rnd() * (j + 1)), t = pool[j]; pool[j] = pool[m]; pool[m] = t; }
    for (var i = 0; i < n && i < pool.length; i++) {
      var img = new Image();
      img.alt = ''; img.setAttribute('aria-hidden', 'true'); img.decoding = 'async'; img.loading = 'lazy'; img.draggable = false;
      // files are stored as <k>-nKK.webp (e.g. 1-n01.webp, 10-n10.webp)
      img.src = base + pool[i] + '-n' + (pool[i] < 10 ? '0' : '') + pool[i] + '.webp';
      place(img, rnd);
      layer.appendChild(img);
    }
  }
  // The board is panned and zoomed every frame, so fifteen alpha-scaled images cost a
  // repaint per frame. Once they have decoded, bake the same images at the same
  // positions, sizes, rotations and opacities into one canvas: identical pixels, one
  // bitmap to blit instead of fifteen. If anything fails, the images stay as they are.
  function bakeBoardNoise(layer, board) {
    var imgs = [].slice.call(layer.querySelectorAll('img'));
    if (!imgs.length || !document.createElement('canvas').getContext) return;
    var lastW = 0, lastH = 0;
    function bake() {
      var W = board.offsetWidth, H = board.offsetHeight;
      if (!W || !H || (W === lastW && H === lastH)) return;
      // The overlay is not clipped to the board (overflow is visible), so the canvas
      // has to cover every image's rotated box, not just the board rectangle.
      var minX = 0, minY = 0, maxX = W, maxY = H;
      var items = [];
      var ok = true;
      imgs.forEach(function (im) {
        if (!im.complete || !im.naturalWidth) { ok = false; return; }
        var w = parseFloat(im.style.width) || im.offsetWidth;
        if (!w) { ok = false; return; }
        var h = w * im.naturalHeight / im.naturalWidth;
        var cs = getComputedStyle(im);
        var left = parseFloat(cs.left) || 0, top = parseFloat(cs.top) || 0;
        var m = null;
        try { m = new DOMMatrix(cs.transform && cs.transform !== 'none' ? cs.transform : ''); } catch (e) { m = null; }
        if (!m) { ok = false; return; }
        items.push({ im: im, w: w, h: h, left: left, top: top, m: m, alpha: parseFloat(cs.opacity) || 1 });
        [-w / 2, w / 2].forEach(function (dx) {
          [-h / 2, h / 2].forEach(function (dy) {
            var px = left + w / 2 + m.a * dx + m.c * dy + m.e;
            var py = top + h / 2 + m.b * dx + m.d * dy + m.f;
            minX = Math.min(minX, px); minY = Math.min(minY, py);
            maxX = Math.max(maxX, px); maxY = Math.max(maxY, py);
          });
        });
      });
      if (!ok) return;
      minX = Math.floor(minX); minY = Math.floor(minY);
      var CW = Math.ceil(maxX) - minX, CH = Math.ceil(maxY) - minY;
      if (!CW || !CH || CW > 6000 || CH > 6000) return;
      var cv = document.createElement('canvas');
      cv.width = CW; cv.height = CH; cv.className = 'noise-bake';
      cv.style.left = minX + 'px'; cv.style.top = minY + 'px';
      cv.style.width = CW + 'px'; cv.style.height = CH + 'px';
      cv.setAttribute('aria-hidden', 'true');
      var ctx = cv.getContext('2d');
      if (!ctx) return;
      // Each image keeps its own matrix: the box sits at (left, top) and the CSS
      // transform (rotate and scaleX) is applied about the box's centre, so the
      // centre lands exactly at (left, top). Replaying it on the canvas reproduces
      // the placement, and the canvas is offset by the union box computed above.
      ctx.translate(-minX, -minY);
      items.forEach(function (it) {
        var m = it.m;
        ctx.save();
        ctx.globalAlpha = it.alpha;
        ctx.translate(it.left + it.w / 2, it.top + it.h / 2);
        ctx.transform(m.a, m.b, m.c, m.d, m.e, m.f);
        try { ctx.drawImage(it.im, -it.w / 2, -it.h / 2, it.w, it.h); } catch (e) { ok = false; }
        ctx.restore();
      });
      if (!ok) return;
      lastW = W; lastH = H;
      layer.innerHTML = '';
      layer.appendChild(cv);
    }
    // Lazy images below the fold are not complete yet, and decode() rejects for
    // those, so wait for their load/error events and retry once if a bake finds
    // an image that still has no pixels.
    function ready(im) {
      if (im.complete && im.naturalWidth) return Promise.resolve();
      return new Promise(function (res) {
        im.addEventListener('load', res, { once: true });
        im.addEventListener('error', res, { once: true });
      });
    }
    Promise.all(imgs.map(ready)).then(function () {
      setTimeout(function () {
        bake();
        if (!lastW) setTimeout(bake, 800);
      }, 0);
    }).catch(function () {});
  }
  function onBoard() {
    var board = document.getElementById('board');
    var layer = document.createElement('div');
    layer.className = 'noise-layer on-board'; layer.setAttribute('aria-hidden', 'true');
    board.insertBefore(layer, board.firstChild);
    var rnd = seeded('board:' + location.pathname);
    fill(layer, 15, rnd, function (img, r) {
      var w = 260 + r() * 300, flip = r() < 0.5 ? -1 : 1;
      img.style.width = w + 'px'; img.style.left = (r() * 100) + '%'; img.style.top = (r() * 100) + '%';
      img.style.opacity = (0.1 + r() * 0.12).toFixed(2);
      img.style.transform = 'translate(-50%,-50%) rotate(' + ((r() * 360) | 0) + 'deg) scaleX(' + flip + ')';
    });
    bakeBoardNoise(layer, board);
  }
  function onPage() {
    var layer = document.createElement('div');
    layer.className = 'noise-layer on-page'; layer.setAttribute('aria-hidden', 'true');
    document.body.style.position = document.body.style.position || 'relative';
    document.body.insertBefore(layer, document.body.firstChild);
    var rnd = seeded('page:' + location.pathname);
    var H = Math.max(document.documentElement.scrollHeight, 800);
    layer.style.height = H + 'px';
    var n = Math.max(5, Math.min(18, Math.round(H / 520)));
    fill(layer, n, rnd, function (img, r) {
      var w = 220 + r() * 360, flip = r() < 0.5 ? -1 : 1;
      img.style.width = w + 'px'; img.style.left = (r() * 100 - 8) + '%'; img.style.top = (r() * (H - 200)) + 'px';
      img.style.opacity = (0.1 + r() * 0.12).toFixed(2);
      img.style.transform = 'rotate(' + ((r() * 360) | 0) + 'deg) scaleX(' + flip + ')';
    });
    if (window.ResizeObserver) {
      var last = H;
      new ResizeObserver(function () {
        var h = Math.max(document.documentElement.scrollHeight, 800);
        if (Math.abs(h - last) > 4) { last = h; layer.style.height = h + 'px'; }
      }).observe(document.body);
    }
  }
  function go() { if (document.getElementById('board') && document.getElementById('evidence-board')) onBoard(); else if (document.body) onPage(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
