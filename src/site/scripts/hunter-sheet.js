(function () {
  'use strict';
  var FORMAT = 'hunter-vigil-2e-sheet', VERSION = 1;
  var RECOVERY = 'hunter-sheet-recovery-v1';
  var ATTRS = [['Mental', ['Intelligence', 'Wits', 'Resolve']], ['Physical', ['Strength', 'Dexterity', 'Stamina']], ['Social', ['Presence', 'Manipulation', 'Composure']]];
  var SKILLS = [
    ['Mental', '-3 unskilled', ['Academics', 'Computer', 'Crafts', 'Investigation', 'Medicine', 'Occult', 'Politics', 'Science']],
    ['Physical', '-1 unskilled', ['Athletics', 'Brawl', 'Drive', 'Firearms', 'Larceny', 'Stealth', 'Survival', 'Weaponry']],
    ['Social', '-1 unskilled', ['Animal Ken', 'Empathy', 'Expression', 'Intimidation', 'Persuasion', 'Socialize', 'Streetwise', 'Subterfuge']]];
  var HEADER = [['name', 'Name'], ['virtue', 'Virtue'], ['cell', 'Cell'], ['player', 'Player'], ['vice', 'Vice'], ['compact', 'Compact'], ['chronicle', 'Chronicle'], ['concept', 'Concept'], ['conspiracy', 'Conspiracy']];
  var SITE = '/hunter';
  // Header labels that link to their lore pages, and the fixed chronicle link.
  var ADVANCEMENT_URL = SITE + '/rules/character-features/advancement/';
  var ASPIRATIONS_URL = SITE + '/rules/character-features/aspirations/';
  var CONDITIONS_URL = SITE + '/rules/character-features/conditions/';
  var TRADEMARKS_URL = SITE + '/rules/character-features/trademarks/';
  var DURABILITY_URL = SITE + '/rules/durability/';
  var HEADER_LINKS = { compact: '/lore/organizations/compacts/compact/' };
  var CHRONICLE = { title: 'NO GODS, NO MASTERS', url: '/rome/no-gods-no-masters/' };
  // The campaign's cell and conspiracy are the same for every character, so they are fixed values shown
  // as links the way the chronicle is. The conspiracy also carries a 0-5 status tracker on the same line.
  var CELL = { title: 'the Figbirds', url: '/lore/organizations/cells/the-figbirds/' };
  var CONSPIRACY = { title: 'Hototogisu', url: '/lore/organizations/conspiracies/hototogisu/' };
  // Tactic pages offered by the Tactics dropdown (interim list, identified by their #tactics tag).
  var TACTIC_PAGES = [
    ['Teamwork', '/rules/hunter-abilities/tactics/teamwork/'],
    ['Identification', '/rules/hunter-abilities/tactics/mental-tactics/identification/'],
    ['Monster Lore', '/rules/hunter-abilities/tactics/mental-tactics/monster-lore/'],
    ['Profiling', '/rules/hunter-abilities/tactics/mental-tactics/profiling/'],
    ['Sweep', '/rules/hunter-abilities/tactics/mental-tactics/sweep/']];
  var ENDOW_N = 12, WEAPON_N = 5, EQUIP_N = 6, SAFE_N = 4;
  var EXP_MERITS = ['Allies', 'Mentor', 'Alternate Identity', 'Resources', 'Contacts', 'Status', 'Fame', 'Other'];
  var DESC = [['age', 'Age'], ['dob', 'Date of Birth'], ['hair', 'Hair'], ['eyes', 'Eyes'], ['race', 'Race'], ['nationality', 'Nationality'], ['height', 'Height'], ['weight', 'Weight'], ['sex', 'Sex']];
  // One flat armor list: type, rating (general/ballistic: the number before the slash is general,
  // the one after is ballistic), minimum Strength, then the Defense and Speed penalties it applies.
  var ARMOR = [
    ['Reinforced clothing', '0/1', 1, 0, 0],
    ['Kevlar vest', '3/1', 1, 0, 0],
    ['Flak jacket', '4/2', 1, -1, 0],
    ['Full riot gear', '5/3', 2, -2, -1],
    ['Leather (hard)', '0/2', 2, -1, 0],
    ['Chainmail', '1/3', 3, -2, -2],
    ['Plate', '2/4', 3, -2, -3]];
  // Weapons, from the gear list on /rules/gear/weapons/: type, name, damage, range, clip, size, strength,
  // special. This table is the one place the sheet keeps them, so refreshing the list means editing it.
  var WEAPONS = [
    ['melee', 'Sap', '0', '', '', '1', '1', 'Stun'],
    ['melee', 'Brass Knuckles', '0', '', '', '1', '1', 'Uses Brawl to attack'],
    ['melee', 'Baton', '1', '', '', '2', '2', ''],
    ['melee', 'Crowbar', '2', '', '', '2', '2', 'Tire iron'],
    ['melee', 'Tire Iron', '1', '', '', '2', '2', '+1 Defense'],
    ['melee', 'Chain', '1', '', '', '2', '2', 'Grapple'],
    ['melee', 'Shield (small)', '0', '', '', '2', '2', ''],
    ['melee', 'Shield (large)', '2', '', '', '3', '3', 'Concealed'],
    ['melee', 'Concealed Knife', '0', '', '', '1', '1', ''],
    ['melee', 'Rapier', '1', '', '', '2', '1', 'Armor piercing 1'],
    ['melee', 'Machete', '2', '', '', '2', '2', ''],
    ['melee', 'Hatchet', '1', '', '', '1', '1', ''],
    ['melee', 'Fire Axe', '3', '', '', '3', '3', '9-again, two-handed'],
    ['melee', 'Chainsaw', '5', '', '', '3', '4', '9-again, two-handed'],
    ['melee', 'Stake', '0', '', '', '1', '-4', '1'],
    ['melee', 'Spear', '2', '', '', '4', '2', '+1 Defense, two-handed'],
    ['melee', 'Stun gun (melee)', '1', '', '', '1', '1', 'Stun; bonus successes do not add to the damage modifier'],
    ['melee', 'Stunbolt/stakebolt gun', '2', '', '', '1', '3', 'Armor piercing 2; stun'],
    ['ranged', 'Revolver, light', '1', '20/40/80', '6', '1', '2', ''],
    ['ranged', 'Revolver, heavy', '2', '35/70/140', '6', '1', '3', ''],
    ['ranged', 'Pistol, light', '1', '20/40/80', '17', '2', '0', ''],
    ['ranged', 'Pistol, heavy', '2', '30/60/120', '7', '3', '-2', ''],
    ['ranged', 'SMG, small', '1', '25/50/100', '30', '2', '-2', ''],
    ['ranged', 'SMG, large', '2', '50/100/200', '30', '3', '-3', ''],
    ['ranged', 'Rifle', '4', '200/400/800', '5', '2', '-5', ''],
    ['ranged', 'Assault Rifle', '3', '150/300/600', '42', '3', '-3', ''],
    ['ranged', 'Shotgun', '3', '20/40/80', '5', '3', '-4', '9-again; three turns to reload'],
    ['ranged', 'Crossbow', '2', '40/80/160', '1', '3', '3', 'Three turns to reload'],
    ['ranged', 'Repeating crossbow', '1', '20/40/100', '9', '3', '-3', 'Three turns to reload'],
    ['ranged', 'Stun gun (ranged)', '1', '5', '1', '1', '1', 'Stun; bonus successes do not add to the damage modifier'],
    ['ranged', 'Pepper spray', '0', '1/2/3', 'n/a', '1', '1', 'Stun; penalty, deals no damage'],
    ['ranged', 'Civilian flamethrower', 'max 4', '10/30/\u2014', '30', '4', '3', 'Incendiary'],
    ['ranged', 'Military flamethrower', 'max 4', '30/50/\u2014', '30', '4', '3', 'Incendiary'],
    ['ranged', 'Homemade flamethrower', 'max 3', '5/10/\u2014', '10', '1', '1', 'Incendiary']];
  function weaponByName(n) { for (var i = 0; i < WEAPONS.length; i++) if (WEAPONS[i][1] === n) return WEAPONS[i]; return null; }

  var state = {};
  function blank() {
    var s = { format: FORMAT, version: VERSION, header: {}, conspiracyDots: 0, attributes: {}, skills: {}, merits: [], aspirations: ['', '', ''], aspirationDots: [0, 0, 0], conditions: [], touchstones: [], code: [],
      health: [], willpowerSpent: 0, willpowerRisked: false, integrity: { value: 7, notes: {} }, stats: {}, beats: 0, defenseAttacked: 0,
      endowments: [], tactics: [], weapons: [], armor: {}, equipment: [], safehouse: [], safehouseText: '', diagram: { nodes: [], links: [] }, history: '', personality: '', descText: '', description: {}, portrait: '' };
    ATTRS.forEach(function (g) { g[1].forEach(function (a) { s.attributes[a] = 1; }); });
    SKILLS.forEach(function (g) { g[2].forEach(function (k) { s.skills[k] = { dots: 0, spec: false, specialty: '' }; }); });
    // NCO-style trademarks: only the two pools are pre-filled; ordinary trademark blocks exist when added.
    s.merits = [{ name: 'Cover', dots: 5, desc: '', subs: [], kind: 'cover' }, { name: 'Network', dots: 5, desc: '', subs: [], kind: 'network' }];

    return s;
  }
  function fill(arr, n, v) { for (var i = 0; i < n; i++) arr.push(typeof v === 'function' ? v() : v); }
  function num(v, lo, hi) { v = parseInt(v, 10); if (isNaN(v)) v = lo; return Math.max(lo, Math.min(hi, v)); }
  // A whole number or null: equipment Structure adds two typed fields, so a blank or wordy field means no value.
  function numOrNull(v) { var n = parseInt(v, 10); return isNaN(n) ? null : n; }

  // Merge a loaded object onto a blank sheet so missing fields never break rendering.
  function validate(d) {
    if (!d || typeof d !== 'object' || Array.isArray(d)) throw new Error('not a character object');
    if (d.format !== FORMAT) throw new Error('not a Hunter sheet file');
    if (typeof d.version !== 'number' || d.version > VERSION) throw new Error('file is from a newer sheet version');
    var s = blank();
    function str(v) { return typeof v === 'string' ? v : ''; }
    Object.keys(d.header || {}).forEach(function (k) { s.header[k] = str(d.header[k]); });
    Object.keys(s.attributes).forEach(function (k) { if (d.attributes) s.attributes[k] = num(d.attributes[k], 1, 5); });
    Object.keys(s.skills).forEach(function (k) { var x = d.skills && d.skills[k]; if (x) s.skills[k] = { dots: num(x.dots, 0, 5), spec: !!x.spec, specialty: str(x.specialty) }; });
    function list(key, shape) {
      if (!Array.isArray(d[key])) return;
      s[key].forEach(function (_, i) {
        var x = d[key][i]; if (x == null) return;
        if (typeof s[key][i] === 'string') s[key][i] = str(x);
        else Object.keys(s[key][i]).forEach(function (f) { s[key][i][f] = typeof s[key][i][f] === 'number' ? num(x[f], 0, 5) : str(x[f]); });
      });
    }

    // Cover and Network are kind-tagged pool rows. On load, pool rows are found by their
    // kind; a missing one is inserted fresh at the top. Existing named rows are never
    // reinterpreted: they stay ordinary trademarks and keep their order and content.
    var inMerits = Array.isArray(d.merits) ? d.merits : [];
    var pools = { cover: null, network: null }, ordinary = [];
    inMerits.forEach(function (x) {
      x = x || {};
      if ((x.kind === 'cover' || x.kind === 'network') && !pools[x.kind]) pools[x.kind] = x;
      else ordinary.push(x);
    });
    ['cover', 'network'].forEach(function (k, i) {
      var x = pools[k] || {};
      var xs = Array.isArray(x.subs) ? x.subs : [];
      s.merits[i] = {
        name: str(x.name) || (k === 'cover' ? 'Cover' : 'Network'),
        dots: num(x.dots != null ? x.dots : 5, 0, 5),
        desc: str(x.desc),
        subs: xs.slice(0, 20).map(function (y) { return { name: str(y && y.name), desc: str(y && y.desc), dots: num(y && y.dots, 1, 5), assoc: str(y && y.assoc) }; }),
        kind: k
      };
    });
    // Ordinary trademark blocks exist when filled or added; empty placeholder rows from old fixed-row saves are dropped.
    var ords = ordinary.slice(0, 30).map(function (x) { return { name: str(x.name), dots: num(x.dots, 0, 5), desc: str(x.desc) }; }).filter(function (o) { return o.name || o.desc || o.dots > 0; });
    // The Expanded Trademarks section is gone: text from older saves becomes an ordinary trademark with that title, so nothing is lost.
    Object.keys(d.expandedMerits || {}).forEach(function (k) { var t = str(d.expandedMerits[k]); if (t) ords.push({ name: k.replace(/Merit/g, 'Trademark'), dots: 1, desc: t }); });
    s.merits = s.merits.slice(0, 2).concat(ords);
    // Endowments, weapons, equipment, safehouse: variable length (rows added with +), completely empty rows dropped.
    [['endowments', { name: '', dots: 0, pool: '', desc: '' }], ['weapons', { name: '', type: '', pick: '', damage: '', range: '', clip: '', size: '', strength: '', ammo: '', mags: '', notes: '', legacy: '' }], ['equipment', { name: '', durability: '', size: '', notes: '' }], ['safehouse', { location: '', desc: '' }]].forEach(function (kv) {
      var key = kv[0], shape = kv[1];
      if (!Array.isArray(d[key])) return;
      s[key] = d[key].slice(0, 50).map(function (x) {
        var o = {}; x = x || {};
        Object.keys(shape).forEach(function (f) { o[f] = typeof shape[f] === 'number' ? num(x[f], 0, 5) : str(x[f]); });
        // A weapon row saved before the picker has no pick key at all: it keeps its own name and numbers
        // and is flagged, so the card can show it as a legacy entry rather than mapping it onto the list.
        if (key === 'weapons' && !('pick' in x)) o.legacy = '1';
        return o;
      }).filter(function (o) { return Object.keys(o).some(function (f) { return o[f] !== '' && o[f] !== 0; }); });
    });
    // Older weapon saves carry no type: range and clip filled with anything but "N/A" means ranged.
    var plain = function (v) { var t = str(v).trim(); return t === '' || /^n\/?a$/i.test(t); };
    s.weapons.forEach(function (w) {
      if (w.type !== 'ranged' && w.type !== 'melee') w.type = plain(w.range) && plain(w.clip) ? 'melee' : 'ranged';
      // A weapon from an older save keeps its own name and numbers exactly as saved: it is flagged with a
      // red glow instead of being mapped onto the list, and he can switch it to a listed weapon if he wants.
      if (w.legacy) { w.pick = ''; return; }
      if (w.pick !== '__custom' && !weaponByName(w.pick)) w.pick = '';
    });
    // Tactics: variable length, empty placeholder rows from old fixed-row saves dropped.
    if (Array.isArray(d.tactics)) s.tactics = d.tactics.slice(0, 30).map(function (x) {
      return { name: str(x && x.name), pool: str(x && x.pool), desc: str(x && x.desc) };
    }).filter(function (t) { return t.name || t.pool || t.desc; });
    // Touchstones: one entry per line, any length, trailing blank lines dropped.
    // Aspirations: exactly three single-line rows, each with 0-5 dots; extra lines in older saves are dropped.
    s.aspirations = [0, 1, 2].map(function (i) { return Array.isArray(d.aspirations) ? str(d.aspirations[i]).replace(/\s*[\r\n]+\s*/g, ' ') : ''; });
    s.aspirationDots = [0, 1, 2].map(function (i) { return num(Array.isArray(d.aspirationDots) ? d.aspirationDots[i] : 0, 0, 5); });
    ['touchstones'].forEach(function (key) {
      if (!Array.isArray(d[key])) return;
      s[key] = d[key].slice(0, 50).map(str);
      while (s[key].length && s[key][s[key].length - 1] === '') s[key].pop();
    });
    // Conditions and precepts are row lists: blank rows are noise and are all dropped.
    ['conditions', 'code'].forEach(function (key) {
      if (!Array.isArray(d[key])) return;
      s[key] = d[key].slice(0, 50).map(str).filter(function (v) { return v !== ''; });
    });
    if (Array.isArray(d.health)) s.health = d.health.slice(0, 30).map(function (v) { return num(v, 0, 3); });
    s.conspiracyDots = num(d.conspiracyDots, 0, 5);
    s.willpowerSpent = num(d.willpowerSpent, 0, 20); s.willpowerRisked = !!d.willpowerRisked;
    if (d.integrity) { s.integrity.value = Math.max(1, num(d.integrity.value, 1, 10)); Object.keys(d.integrity.notes || {}).forEach(function (k) { s.integrity.notes[k] = str(d.integrity.notes[k]); }); }
    Object.keys(d.stats || {}).forEach(function (k) { s.stats[k] = str(d.stats[k]); });
    if (s.stats.experience !== '') s.stats.experience = String(num(s.stats.experience, 0, 99));
    s.beats = num(d.beats, 0, 5); s.defenseAttacked = num(d.defenseAttacked, 0, 99);
    s.armor = { type: str((d.armor || {}).type), desc: str((d.armor || {}).desc) };
    Object.keys(d.description || {}).forEach(function (k) { s.description[k] = str(d.description[k]); });
    s.portrait = typeof d.portrait === 'string' && /^data:image\/(?:jpeg|png);base64,[A-Za-z0-9+\/=]*$/.test(d.portrait) && d.portrait.length <= 666000 ? d.portrait : '';
    s.descText = str(d.descText); s.personality = str(d.personality);
    // older saves kept Description as separate fields on page 2: fold them into the Page 3 Description box so nothing is lost
    if (!s.descText) {
      var lines = DESC.map(function (x) { return s.description[x[0]] ? x[1] + ': ' + s.description[x[0]] : ''; }).filter(Boolean);
      if (s.description.distinguishing) lines.push('Distinguishing Characteristics: ' + s.description.distinguishing);
      if (lines.length) s.descText = lines.join('\n');
    }
    s.description = {};
    // older saves kept the Safehouse as Location/Description rows on page 2: fold them into the Page 4 text box
    s.safehouseText = str(d.safehouseText);
    if (!s.safehouseText && s.safehouse.length) s.safehouseText = s.safehouse.map(function (r) { return [r.location, r.desc].filter(Boolean).join(': '); }).filter(Boolean).join('\n');
    s.safehouse = [];
    s.diagram = { nodes: [], links: [] };
    var dg = d.diagram && typeof d.diagram === 'object' ? d.diagram : {}, ids = {};
    (Array.isArray(dg.nodes) ? dg.nodes.slice(0, 60) : []).forEach(function (n) {
      n = n || {}; var id = typeof n.id === 'string' ? n.id.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 24) : '';
      if (!id || ids[id]) return; ids[id] = 1;
      s.diagram.nodes.push({ id: id, name: str(n.name).slice(0, 24), shape: DG_SHAPES.indexOf(n.shape) >= 0 ? n.shape : 'circle', color: /^#[0-9a-fA-F]{6}$/.test(n.color) ? n.color : '#4a7c78', x: num(n.x, 50, DG_W - 50), y: num(n.y, 50, DG_H - 50) });
    });
    (Array.isArray(dg.links) ? dg.links.slice(0, 150) : []).forEach(function (l) {
      l = l || {}; if (!ids[l.a] || !ids[l.b] || l.a === l.b) return;
      s.diagram.links.push({ a: l.a, b: l.b, color: DG_LINE[l.color] ? l.color : 'white', style: ['solid', 'dashed', 'dotted'].indexOf(l.style) >= 0 ? l.style : 'solid' });
    });
    s.history = str(d.history);
    return s;
  }

  // ---------- DOM helpers ----------
  function el(tag, attrs, kids) {
    var e = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { if (k === 'class') e.className = attrs[k]; else if (k === 'text') e.textContent = attrs[k]; else e.setAttribute(k, attrs[k]); });
    (kids || []).forEach(function (c) { e.appendChild(c); });
    return e;
  }
  function sec(title, kids, cls) { var s = el('section', { class: 'sec ' + (cls || '') }, [el('h2', { text: title })]); kids.forEach(function (k) { s.appendChild(k); }); return s; }
  function text(get, set, attrs) { var i = el('input', Object.assign({ type: 'text', autocomplete: 'off' }, attrs || {})); i.value = get() || ''; i.addEventListener('input', function () { set(i.value); changed(); }); return i; }
  function area(get, set, attrs) { var i = el('textarea', attrs || {}); i.value = get() || ''; i.addEventListener('input', function () { set(i.value); changed(); }); return i; }
  // A notes box that starts a few lines tall and grows to fit what is typed, so a long note never sits
  // behind a scrollbar inside a two-line box.
  function growArea(i) {
    function fit() { i.style.height = 'auto'; i.style.height = i.scrollHeight + 2 + 'px'; }
    i.addEventListener('input', fit);
    requestAnimationFrame(fit);
    return i;
  }
  // A group of single-line rows merged into one multiline block; stored as one array entry per line.
  function lines(get, set, attrs) {
    var i = el('textarea', attrs || {});
    var min = i.rows || 3;
    function fit(n) { i.rows = Math.max(min, n); }
    var init = get() || [];
    i.value = init.join('\n');
    fit(init.length);
    i.addEventListener('input', function () {
      var v = i.value.split('\n');
      fit(v.length);
      while (v.length && v[v.length - 1] === '') v.pop();
      set(v); changed();
    });
    return i;
  }
  // NCO-style string rows: one text input per entry, x removes, + adds. Stored as a plain string array.
  function strRows(list, addLabel, itemLabel) {
    // blank entries never render as rows; adding one needs the + button
    var entries = list.map(function (s) { return { s: s }; }).filter(function (e) { return e.s !== ''; });
    function sync() { list.length = 0; entries.forEach(function (e) { list.push(e.s); }); }
    sync();
    var wrap = el('div');
    function row(entry) {
      var inp = text(function () { return entry.s; }, function (v) { entry.s = v; sync(); }, { 'aria-label': itemLabel });
      var rm = el('button', { type: 'button', class: 'btn small danger', text: '\u2715', 'aria-label': 'Remove ' + itemLabel.toLowerCase() });
      var r = el('div', { class: 'row' }, [inp, rm]);
      rm.addEventListener('click', function () { var ix = entries.indexOf(entry); if (ix >= 0) entries.splice(ix, 1); sync(); r.remove(); changed(); });
      return r;
    }
    entries.forEach(function (e) { wrap.appendChild(row(e)); });
    var add = el('button', { type: 'button', class: 'btn small addrow', text: addLabel });
    add.addEventListener('click', function () { var e = { s: '' }; entries.push(e); sync(); var r = row(e); wrap.appendChild(r); r.querySelector('input').focus(); changed(); });
    return el('div', {}, [wrap, add]);
  }
  function dots(max, get, set, label) {
    var wrap = el('span', { class: 'dots', role: 'group', 'aria-label': label });
    for (var i = 1; i <= max; i++) (function (n) {
      var b = el('button', { type: 'button', class: 'dot', 'aria-label': label + ' ' + n, 'aria-pressed': 'false' });
      b.addEventListener('click', function () { set(get() === n ? n - 1 : n); paintDots(wrap, get()); changed(); });
      wrap.appendChild(b);
    })(i);
    paintDots(wrap, get()); return wrap;
  }
  function paintDots(wrap, v) { Array.prototype.forEach.call(wrap.children, function (b, i) { var on = i < v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }); }
  // ---------- minitab ----------
  // A small floating panel that shows a page of this site, always in the site's reading mode.
  // Reading mode is the two sidebar-collapsed classes of the sidebar-controls plugin, applied
  // inside the same-origin frame only (never saved), with the plugin's own buttons hidden there.
  var minitabEl = null;
  function applyReadingMode(frame) {
    try {
      var doc = frame.contentDocument, root = doc.documentElement;
      root.classList.add('sc-files-collapsed', 'sc-sidebar-collapsed', 'sc-settled');
      if (!doc.getElementById('minitab-reading')) {
        var st = doc.createElement('style');
        st.id = 'minitab-reading';
        st.textContent = '.sc-reading,.sc-corners,.sc-toggle{display:none!important}';
        doc.head.appendChild(st);
      }
      frame.contentWindow.dispatchEvent(new Event('resize'));
    } catch (e) { /* cross-origin page: shown as is */ }
  }
  function closeMinitab() { if (minitabEl) minitabEl.hidden = true; }
  function openMinitab(title, url) {
    if (!minitabEl) {
      var frame = el('iframe', { class: 'mt-frame', title: title });
      frame.addEventListener('load', function () { applyReadingMode(frame); });
      var close = el('button', { type: 'button', class: 'mt-close', 'aria-label': 'Close', text: '\u00d7' });
      close.addEventListener('click', closeMinitab);
      minitabEl = el('div', { class: 'minitab', role: 'dialog', 'aria-label': title }, [el('div', { class: 'mt-bar' }, [el('span', { class: 'mt-title', text: title }), close]), frame]);
      minitabEl.hidden = true;
      document.body.appendChild(minitabEl);
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !minitabEl.hidden) closeMinitab(); });
    }
    var f = minitabEl.querySelector('.mt-frame');
    minitabEl.querySelector('.mt-title').textContent = title;
    minitabEl.setAttribute('aria-label', title);
    f.title = title;
    if (f.getAttribute('src') !== url) f.setAttribute('src', url); else applyReadingMode(f);
    minitabEl.hidden = false;
  }
  function helpBtn(what, title, url) {
    var b = el('button', { type: 'button', class: 'help', 'aria-label': 'About ' + what + ': open ' + title, title: 'Open ' + title, text: '?' });
    b.addEventListener('click', function () { openMinitab(title, url); });
    return b;
  }

  function field(label, input) { var l = el('label', { class: 'f' }); l.appendChild(document.createTextNode(label)); l.appendChild(input); return l; }

  // ---------- derived values ----------
  function armorRow(name) { for (var i = 0; i < ARMOR.length; i++) if (ARMOR[i][0] === name) return ARMOR[i]; return null; }
  // The armor's Strength penalty: one die off Brawl and Weaponry while the character is below its minimum.
  function armorStrengthShort() { var ar = armorRow(state.armor && state.armor.type); return ar && state.attributes.Strength < ar[2] ? 1 : 0; }
  function derived() {
    var a = state.attributes, sk = state.skills, size = num(state.stats.size, 1, 20) || 5;
    if (!state.stats.size) size = 5;
    var ar = armorRow(state.armor && state.armor.type);
    return {
      size: size, health: a.Stamina + size, willpower: a.Resolve + a.Composure,
      defense: Math.min(a.Dexterity, a.Wits) + sk.Athletics.dots, init: a.Dexterity + a.Composure, speed: a.Strength + a.Dexterity + 5,
      // The armor penalty is shown beside Defense and Speed, not taken off the displayed values.
      armorDefense: ar ? ar[3] : 0, armorSpeed: ar ? ar[4] : 0
    };
  }
  var refreshers = [];
  function refresh() { refreshers.forEach(function (f) { f(); }); }

  // Dice pool text -> value. Understands attribute, skill and derived-stat names, whole numbers, + and - (also "plus", "minus", "and").
  // A skill with no dots takes its unskilled penalty (-3 Mental, -1 Physical or Social). Anything else makes the result unknown.
  function poolValue(txt) {
    var t = String(txt || '').toLowerCase().replace(/\bplus\b|\band\b/g, '+').replace(/\bminus\b/g, '-').replace(/\s+/g, ' ').trim();
    if (!t) return null;
    var vals = {}, d = derived();
    Object.keys(state.attributes).forEach(function (k) { vals[k.toLowerCase()] = state.attributes[k]; });
    SKILLS.forEach(function (g) { var pen = parseInt(g[1].match(/-(\d+)/)[1], 10); g[2].forEach(function (k) { var n = state.skills[k] ? state.skills[k].dots : 0; vals[k.toLowerCase()] = n > 0 ? n : -pen; }); });
    // Armor above the character's Strength takes a die from Brawl and Weaponry pools.
    if (armorStrengthShort()) { vals.brawl -= 1; vals.weaponry -= 1; }
    vals.willpower = d.willpower; vals.defense = d.defense; vals.initiative = d.init; vals['initiative mod'] = d.init; vals.speed = d.speed; vals.size = d.size; vals.health = d.health; vals.integrity = state.integrity.value;
    var parts = t.split(/([+-])/), sign = 1, total = 0, seen = false, expectTerm = true;
    for (var i = 0; i < parts.length; i++) {
      var w = parts[i].trim();
      if (w === '+' || w === '-') { if (expectTerm && seen) return NaN; if (w === '-') sign = -sign; expectTerm = true; continue; }
      if (w === '') { if (i === 0) continue; return NaN; }
      var v = /^\d+$/.test(w) ? +w : vals[w];
      if (v === undefined) return NaN;
      total += sign * v; sign = 1; seen = true; expectTerm = false;
    }
    return seen && !expectTerm ? Math.max(0, total) : NaN;
  }
  function poolLabel(txt) { var v = poolValue(txt); return v === null ? '' : String(txt).trim() + ' (' + (isNaN(v) ? '?' : v) + ')'; }

  // One floating note for hover details; it shows after 0.5 s over an item and hides on leave.
  var tip = null, tipTimer = 0;
  function hoverNote(target, getParts) {
    target.addEventListener('mouseenter', function () {
      clearTimeout(tipTimer);
      tipTimer = setTimeout(function () {
        var parts = getParts(); if (!parts.length) return;
        if (!tip) { tip = el('div', { class: 'itemtip', role: 'tooltip' }); document.body.appendChild(tip); }
        tip.textContent = '';
        parts.forEach(function (x) { tip.appendChild(el('div', { class: x[0], text: x[1] })); });
        var r = target.getBoundingClientRect();
        tip.style.display = 'block';
        tip.style.left = Math.max(8, Math.min(r.left, window.innerWidth - tip.offsetWidth - 8)) + 'px';
        tip.style.top = (r.bottom + 6 + tip.offsetHeight > window.innerHeight ? Math.max(8, r.top - tip.offsetHeight - 6) : r.bottom + 6) + 'px';
      }, 500);
    });
    target.addEventListener('mouseleave', function () { clearTimeout(tipTimer); if (tip) tip.style.display = 'none'; });
  }
  var PENCIL = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/><path d="m15 5 4 4"/></svg>';
  var openEditor = null;
  document.addEventListener('mousedown', function (e) { if (openEditor && !openEditor.item.contains(e.target)) openEditor.close(); });
  // Name row with a pencil that opens its Dice Pool and Description boxes; used by endowments and tactics.
  function itemRow(e, kind, nameInput, extra, onRemove) {
    var item = el('div', { class: 'item' });
    var row = el('div', { class: 'row' });
    var pen = el('button', { type: 'button', class: 'btn small pencil', 'aria-label': 'Edit ' + kind + ' dice pool and description', 'aria-expanded': 'false' });
    pen.innerHTML = PENCIL;
    var rm = el('button', { type: 'button', class: 'btn small danger', text: '\u2715', 'aria-label': 'Remove ' + kind });
    rm.addEventListener('click', function () { if (openEditor && openEditor.item === item) openEditor = null; onRemove(); });
    row.appendChild(nameInput); (extra || []).forEach(function (x) { row.appendChild(x); }); row.appendChild(pen); row.appendChild(rm);
    var ed = el('div', { class: 'itemed' }); ed.hidden = true;
    var pool = text(function () { return e.pool; }, function (v) { e.pool = v; paint(); }, { 'aria-label': kind + ' dice pool', placeholder: 'e.g. Strength + Brawl' });
    var calc = el('div', { class: 'poolcalc' });
    var desc = area(function () { return e.desc; }, function (v) { e.desc = v; paint(); }, { rows: 3, 'aria-label': kind + ' description' });
    ed.appendChild(field('Dice Pool', pool)); ed.appendChild(calc); ed.appendChild(field('Description', desc));
    function paint() { var l = poolLabel(e.pool); calc.textContent = l ? '= ' + l.replace(/^.*\(/, '(') : ''; pen.classList.toggle('has', !!(e.pool || e.desc)); }
    paint();
    function close() { ed.hidden = true; pen.setAttribute('aria-expanded', 'false'); if (openEditor && openEditor.item === item) openEditor = null; }
    function open() { if (openEditor && openEditor.item !== item) openEditor.close(); ed.hidden = false; pen.setAttribute('aria-expanded', 'true'); openEditor = { item: item, close: close }; pool.focus(); }
    pen.addEventListener('click', function () { if (ed.hidden) open(); else close(); });
    hoverNote(item, function () {
      if (!ed.hidden) return [];
      var parts = [], l = poolLabel(e.pool);
      if (l) parts.push(['tt-pool', 'Dice Pool: ' + l]);
      if (e.desc) parts.push(['tt-desc', e.desc]);
      return parts;
    });
    refreshers.push(paint);
    item.appendChild(row); item.appendChild(ed);
    return item;
  }
  // Collapsible module: clicking the heading folds the section; open by default, not saved with the sheet.
  function collapsible(section) {
    var h = section.querySelector('h2');
    h.classList.add('fold'); h.setAttribute('role', 'button'); h.setAttribute('tabindex', '0'); h.setAttribute('aria-expanded', 'true');
    function toggle() { var c = section.classList.toggle('collapsed'); h.setAttribute('aria-expanded', c ? 'false' : 'true'); }
    h.addEventListener('click', toggle);
    h.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
    return section;
  }


  // The cloud save rejects a character over 700,000 bytes of JSON; stay under with margin.
  var SAVE_MAX = 690000, PORTRAIT_MAX = 666000; // portrait cap: about 500 KB of JPEG once base64-encoded
  function jsonSize(st) { return new Blob([JSON.stringify(st)]).size; }
  // Paperclip + note: a small note flips open over the header card and holds one square profile picture.
  var CLIP = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m16 6-8.414 8.586a2 2 0 0 0 2.829 2.829l8.414-8.586a4 4 0 1 0-5.657-5.657l-8.379 8.551a6 6 0 1 0 8.485 8.485l8.379-8.551"/></svg>';
  function portraitNote(host) {
    var clip = el('button', { type: 'button', class: 'clip', 'aria-label': 'Profile picture note', 'aria-expanded': 'false', title: 'Profile picture' });
    clip.innerHTML = CLIP;
    var note = el('div', { class: 'pnote flipped', role: 'dialog', 'aria-label': 'Profile picture' }); note.hidden = true;
    var frame = el('div', { class: 'pframe' });
    var picture = el('img', { class: 'pimg', alt: 'Character profile picture' });
    var empty = el('div', { class: 'pempty', text: 'No picture yet' });
    frame.appendChild(picture); frame.appendChild(empty);
    var file = el('input', { type: 'file', accept: 'image/*', hidden: 'hidden', 'aria-label': 'Choose profile picture' });
    var pick = el('button', { type: 'button', class: 'btn small', text: 'Add picture' });
    var drop = el('button', { type: 'button', class: 'btn small danger', text: 'Remove' });
    var msg = el('div', { class: 'pmsg', role: 'status' });
    note.appendChild(frame); note.appendChild(el('div', { class: 'pbar' }, [pick, drop])); note.appendChild(msg); note.appendChild(file);
    function paint() {
      var has = !!state.portrait;
      if (has) picture.src = state.portrait; else picture.removeAttribute('src');
      picture.style.display = has ? 'block' : 'none'; empty.style.display = has ? 'none' : 'flex';
      pick.textContent = has ? 'Replace picture' : 'Add picture'; drop.hidden = !has; clip.classList.toggle('has', has);
    }
    refreshers.push(paint); paint();
    var timer = 0;
    function show() {
      clearTimeout(timer); note.hidden = false; void note.offsetWidth; note.classList.remove('flipped'); clip.setAttribute('aria-expanded', 'true');
    }
    function hide() {
      note.classList.add('flipped'); clip.setAttribute('aria-expanded', 'false');
      var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      timer = setTimeout(function () { if (note.classList.contains('flipped')) note.hidden = true; }, reduce ? 0 : 450);
    }
    clip.addEventListener('click', function () { if (note.hidden || note.classList.contains('flipped')) show(); else hide(); });
    document.addEventListener('mousedown', function (e) { if (!note.hidden && !note.classList.contains('flipped') && !note.contains(e.target) && !clip.contains(e.target)) hide(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !note.hidden && !note.classList.contains('flipped')) hide(); });
    pick.addEventListener('click', function () { file.click(); });
    drop.addEventListener('click', function () { state.portrait = ''; msg.textContent = ''; paint(); changed(); });
    file.addEventListener('change', function () {
      var f = file.files && file.files[0]; file.value = '';
      if (!f) return;
      if (!/^image\//.test(f.type)) { msg.textContent = 'That file is not an image.'; return; }
      var url = URL.createObjectURL(f), im = new Image();
      im.onload = function () {
        // centre-crop to 1:1, scale to at most 1200 px, store as JPEG (lowering quality until it is small enough to save)
        var side = Math.min(im.naturalWidth, im.naturalHeight), cv = document.createElement('canvas'), N = Math.min(1200, side);
        cv.width = cv.height = N;
        var ctx = cv.getContext('2d'); ctx.fillStyle = '#121615'; ctx.fillRect(0, 0, N, N);
        ctx.drawImage(im, (im.naturalWidth - side) / 2, (im.naturalHeight - side) / 2, side, side, 0, 0, N, N);
        URL.revokeObjectURL(url);
        // fit: at most ~500 KB of JPEG, and the whole character must stay under the cloud-save limit
        var rest = jsonSize(Object.assign({}, state, { portrait: '' })), cap = Math.min(PORTRAIT_MAX, SAVE_MAX - rest);
        var q = 0.9, out = f.type === 'image/png' ? cv.toDataURL('image/png') : '';
        // a PNG that already fits is kept lossless; anything else, or anything over the cap, becomes JPEG
        if (!out || out.length > cap) out = cv.toDataURL('image/jpeg', q);
        while (out.length > cap && q > 0.3) { q -= 0.1; out = cv.toDataURL('image/jpeg', q); }
        while (out.length > cap && N > 200) { N = Math.floor(N * 0.8); cv.width = cv.height = N; ctx.fillRect(0, 0, N, N); ctx.drawImage(im, (im.naturalWidth - side) / 2, (im.naturalHeight - side) / 2, side, side, 0, 0, N, N); out = cv.toDataURL('image/jpeg', 0.7); }
        if (out.length > cap) { msg.textContent = 'That picture is too detailed to save. Try another.'; return; }
        state.portrait = out; msg.textContent = ''; paint(); changed();
      };
      im.onerror = function () { URL.revokeObjectURL(url); msg.textContent = 'Could not read that image.'; };
      im.src = url;
    });
    host.appendChild(clip); host.appendChild(note);
  }

  // ---------- relationship diagram (Page 4): named shapes joined by straight lines; plain SVG, no outside library ----------
  var SAFEHOUSE_MAP_PIN = 'Burnt Safehouse'; // name of the safehouse pin on /map/ (empty = no safehouse yet, so the map button is inactive)
  var DG_W = 800, DG_H = 560, DG_SHAPES = ['triangle', 'circle', 'square', 'pentagon', 'hexagon'];
  var DG_LINE = { red: '#e05555', blue: '#4f8ff0', green: '#4caf6a', white: '#f2f2f2' };
  var SVGNS = 'http://www.w3.org/2000/svg';
  function sv(tag, attrs) { var e = document.createElementNS(SVGNS, tag); Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); }); return e; }
  function dgPoints(shape, x, y) {
    var n = { triangle: 3, square: 4, pentagon: 5, hexagon: 6 }[shape], R = shape === 'triangle' ? 58 : 48, a0 = shape === 'square' ? -45 : -90, pts = [];
    for (var i = 0; i < n; i++) { var a = (a0 + 360 / n * i) * Math.PI / 180; pts.push((x + R * Math.cos(a)).toFixed(1) + ',' + (y + R * Math.sin(a)).toFixed(1)); }
    return pts.join(' ');
  }
  function dgInk(hex) { var r = parseInt(hex.substr(1, 2), 16), g = parseInt(hex.substr(3, 2), 16), b = parseInt(hex.substr(5, 2), 16); return (r * 299 + g * 587 + b * 114) / 1000 > 140 ? '#111' : '#fff'; }
  function diagramSec() {
    var D = state.diagram, sel = null, connect = null, drag = null, uid = 0, fresh = false, ptr = { x: 0, y: 0 }, tap = null, prev = null, lastLine = { color: 'white', style: 'solid' };
    var svg = sv('svg', { viewBox: '0 0 ' + DG_W + ' ' + DG_H, class: 'dgsvg', role: 'img', 'aria-label': 'Relationship map' });
    var wrap = el('div', { class: 'dgwrap' }), pop = el('div', { class: 'dgpop' }), hint = el('div', { class: 'dghint' });
    pop.hidden = true; wrap.appendChild(svg); wrap.appendChild(pop);
    function nid() { uid++; return 'n' + Date.now().toString(36) + uid + Math.floor(Math.random() * 1000).toString(36); }
    function byId(id) { for (var i = 0; i < D.nodes.length; i++) if (D.nodes[i].id === id) return D.nodes[i]; return null; }
    function dash(st) { return st === 'dashed' ? '10 7' : st === 'dotted' ? '2 6' : ''; }
    function pt(e) { var r = svg.getBoundingClientRect(); return { x: Math.max(0, Math.min(DG_W, (e.clientX - r.left) * DG_W / r.width)), y: Math.max(0, Math.min(DG_H, (e.clientY - r.top) * DG_H / r.height)) }; }
    function opt(sel, list, cur) { list.forEach(function (o) { var op = el('option', { value: o[0], text: o[1] }); if (o[0] === cur) op.selected = true; sel.appendChild(op); }); return sel; }
    var SHAPE_OPTS = DG_SHAPES.map(function (s) { return [s, s.charAt(0).toUpperCase() + s.slice(1)]; });
    var COLOR_OPTS = Object.keys(DG_LINE).map(function (k) { return [k, k.charAt(0).toUpperCase() + k.slice(1)]; });
    var STYLE_OPTS = [['solid', 'Solid'], ['dashed', 'Dashed'], ['dotted', 'Dotted']];
    function lab(t, c) { var l = el('label', { class: 'dgf' }); l.appendChild(el('span', { text: t })); l.appendChild(c); return l; }
    function closePop() { pop.hidden = true; fresh = false; }
    function cancelNew() { if (fresh && sel && sel.type === 'n') { D.nodes = D.nodes.filter(function (x) { return x.id !== sel.id; }); D.links = D.links.filter(function (l) { return l.a !== sel.id && l.b !== sel.id; }); changed(); } sel = null; closePop(); draw(); }
    function place(x, y) {
      var r = svg.getBoundingClientRect(), px = x * r.width / DG_W, py = y * r.height / DG_H, w = pop.offsetWidth || 220, h = pop.offsetHeight || 190;
      var lx = px + 56 + w > r.width ? px - 56 - w : px + 56; pop.style.left = Math.max(4, Math.min(r.width - w - 4, lx)) + 'px'; pop.style.top = Math.max(4, Math.min(r.height - h - 4, py - h / 2)) + 'px';
    }
    function openPop() {
      pop.textContent = ''; pop.hidden = false;
      var x, y, done = el('button', { type: 'button', class: 'btn small primary', text: 'Done' }), del = el('button', { type: 'button', class: 'btn small danger', text: fresh ? 'Cancel' : 'Delete' }), row = el('div', { class: 'dgrow' }, [done, del]);
      if (sel.type === 'n') {
        var n = byId(sel.id); if (!n) return closePop(); x = n.x; y = n.y;
        var nn = el('input', { type: 'text', maxlength: '24', value: n.name, placeholder: 'Person or group', 'aria-label': 'Name', autocomplete: 'off' });
        nn.addEventListener('input', function () { n.name = nn.value.slice(0, 24); draw(); changed(); });
        nn.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); finish(); } });
        var ss = opt(el('select', { 'aria-label': 'Shape' }), SHAPE_OPTS, n.shape); ss.addEventListener('change', function () { n.shape = ss.value; draw(); changed(); });
        var cc = el('input', { type: 'color', value: n.color, 'aria-label': 'Colour' }); cc.addEventListener('input', function () { n.color = cc.value; draw(); changed(); });
        pop.appendChild(lab('Name', nn)); pop.appendChild(lab('Shape', ss)); pop.appendChild(lab('Colour', cc)); pop.appendChild(row);
        del.addEventListener('click', function () { if (fresh) cancelNew(); else { D.nodes = D.nodes.filter(function (q) { return q.id !== n.id; }); D.links = D.links.filter(function (l) { return l.a !== n.id && l.b !== n.id; }); sel = null; closePop(); changed(); draw(); } });
        place(x, y); setTimeout(function () { nn.focus(); nn.select(); }, 0);
      } else {
        var l = D.links[sel.i]; if (!l) return closePop(); var a = byId(l.a), b = byId(l.b); x = (a.x + b.x) / 2; y = (a.y + b.y) / 2;
        var c2 = opt(el('select', { 'aria-label': 'Line colour' }), COLOR_OPTS, l.color); c2.addEventListener('change', function () { l.color = c2.value; lastLine.color = l.color; draw(); changed(); });
        var s2 = opt(el('select', { 'aria-label': 'Line style' }), STYLE_OPTS, l.style); s2.addEventListener('change', function () { l.style = s2.value; lastLine.style = l.style; draw(); changed(); });
        pop.appendChild(lab('Line colour', c2)); pop.appendChild(lab('Line style', s2)); pop.appendChild(el('div', { class: 'dgrow' }, [done, del]));
        del.textContent = 'Delete line';
        del.addEventListener('click', function () { D.links.splice(sel.i, 1); sel = null; closePop(); changed(); draw(); });
        place(x, y);
      }
      done.addEventListener('click', finish);
    }
    function finish() {
      if (sel && sel.type === 'n' && fresh) { var n = byId(sel.id); if (n && !n.name.trim()) { n.name = 'Unnamed'; changed(); } }
      sel = null; closePop(); draw();
    }
    function stopConnect() { connect = null; prev = null; hint.textContent = ''; draw(); }
    function draw() {
      svg.textContent = ''; prev = null;
      svg.appendChild(sv('rect', { x: 0, y: 0, width: DG_W, height: DG_H, class: 'dgbg' }));
      D.links.forEach(function (l, i) {
        var a = byId(l.a), b = byId(l.b); if (!a || !b) return;
        var on = sel && sel.type === 'l' && sel.i === i, g = sv('g', { class: 'dglink' });
        g.appendChild(sv('line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y, stroke: 'transparent', 'stroke-width': 18 }));
        g.appendChild(sv('line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y, stroke: DG_LINE[l.color], 'stroke-width': on ? 5 : 3, 'stroke-dasharray': dash(l.style), 'stroke-linecap': 'round' }));
        g.addEventListener('pointerdown', function (e) { e.stopPropagation(); if (connect) stopConnect(); sel = { type: 'l', i: i }; fresh = false; draw(); openPop(); });
        svg.appendChild(g);
      });
      if (connect) { var f = byId(connect); if (f) { prev = sv('line', { x1: f.x, y1: f.y, x2: ptr.x, y2: ptr.y, stroke: '#f2f2f2', 'stroke-width': 3, opacity: 0.35, 'stroke-linecap': 'round', 'pointer-events': 'none' }); svg.appendChild(prev); } }
      D.nodes.forEach(function (n) {
        var on = sel && sel.type === 'n' && sel.id === n.id, g = sv('g', { class: 'dgnode' + (connect === n.id ? ' from' : ''), 'data-id': n.id });
        var shape = n.shape === 'circle' ? sv('circle', { cx: n.x, cy: n.y, r: 48 }) : sv('polygon', { points: dgPoints(n.shape, n.x, n.y) });
        shape.setAttribute('fill', n.color); shape.setAttribute('stroke', on ? '#fff' : 'rgba(0,0,0,.55)'); shape.setAttribute('stroke-width', on ? 4 : 2);
        var t = sv('text', { x: n.x, y: n.y + (n.shape === 'triangle' ? 14 : 0), 'text-anchor': 'middle', 'dominant-baseline': 'middle', fill: dgInk(n.color), 'font-size': n.name.length > 14 ? 11 : n.name.length > 8 ? 13 : 15 });
        t.textContent = n.name;
        g.appendChild(shape); g.appendChild(t);
        g.addEventListener('pointerdown', function (e) {
          e.stopPropagation(); e.preventDefault(); var p = pt(e), now = Date.now();
          if (connect) {
            if (connect === n.id) return;
            var a = connect, dup = D.links.filter(function (l) { return (l.a === a && l.b === n.id) || (l.a === n.id && l.b === a); })[0];
            if (!dup && (D.links.length >= 150 || jsonSize(state) > SAVE_MAX - 1000)) { hint.textContent = 'No room for more lines (the character is at the cloud-save size limit or 150 lines).'; connect = null; draw(); return; }
            if (!dup) { dup = { a: a, b: n.id, color: lastLine.color, style: lastLine.style }; D.links.push(dup); changed(); }
            connect = null; hint.textContent = ''; sel = { type: 'l', i: D.links.indexOf(dup) }; fresh = false; draw(); openPop(); return;
          }
          if (tap && tap.id === n.id && now - tap.t < 400) { // double click / double tap on a shape: start a line from it
            tap = null; closePop(); sel = null; connect = n.id; ptr = p; hint.textContent = 'Click another shape to connect. Esc or click empty space to cancel.'; draw(); return;
          }
          tap = { id: n.id, t: now };
          sel = { type: 'n', id: n.id }; fresh = false; closePop(); drag = { id: n.id, dx: n.x - p.x, dy: n.y - p.y, moved: false };
          try { svg.setPointerCapture(e.pointerId); } catch (x) {}
          draw();
        });
        svg.appendChild(g);
      });
    }
    svg.addEventListener('pointermove', function (e) {
      var p = pt(e);
      if (connect) { ptr = p; if (prev) { prev.setAttribute('x2', p.x); prev.setAttribute('y2', p.y); } return; }
      if (!drag) return; var n = byId(drag.id); if (!n) return;
      n.x = Math.round(Math.max(50, Math.min(DG_W - 50, p.x + drag.dx))); n.y = Math.round(Math.max(50, Math.min(DG_H - 50, p.y + drag.dy))); drag.moved = true; draw();
    });
    function endDrag() { if (drag) { if (drag.moved) changed(); else if (sel && sel.type === 'n') { var d0 = drag; setTimeout(function () { if (tap && tap.id === d0.id && !connect && sel && sel.id === d0.id) openPop(); }, 0); } } drag = null; }
    svg.addEventListener('pointerup', endDrag); svg.addEventListener('pointercancel', endDrag);
    svg.addEventListener('pointerdown', function (e) {
      var p = pt(e), now = Date.now();
      if (connect) { stopConnect(); return; }
      if (fresh) { finish(); }
      var dbl = tap && tap.id === null && now - tap.t < 400 && Math.abs(tap.x - p.x) < 30 && Math.abs(tap.y - p.y) < 30;
      sel = null; closePop();
      if (dbl) { // double click on empty space: new grey shape with a popup for its details
        tap = null;
        if (D.nodes.length >= 60) { hint.textContent = 'At most 60 shapes.'; draw(); return; }
        if (jsonSize(state) > SAVE_MAX - 1000) { hint.textContent = 'The character is at the cloud-save size limit (the portrait takes most of it). Use a smaller picture to add more.'; draw(); return; }
        var n = { id: nid(), name: '', shape: 'circle', color: '#808080', x: Math.round(Math.max(50, Math.min(DG_W - 50, p.x))), y: Math.round(Math.max(50, Math.min(DG_H - 50, p.y))) };
        D.nodes.push(n); sel = { type: 'n', id: n.id }; fresh = true; changed(); draw(); openPop(); return;
      }
      tap = { id: null, t: now, x: p.x, y: p.y }; hint.textContent = ''; draw();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' || !svg.isConnected) return;
      if (connect) stopConnect(); else if (fresh) cancelNew(); else if (!pop.hidden) { sel = null; closePop(); draw(); }
    });
    draw();
    hint.textContent = '';
    return sec('Relationship map', [wrap, el('div', { class: 'dgfoot' }, [el('span', { class: 'dgmuted', text: 'Double-click empty space to add a shape. Double-click a shape, then click another, to draw a line. Click a shape or line to edit it. Drag shapes to move them.' }), hint])], 'dgsec');
  }

  // ---------- build ----------
  function build() {
    var root = document.getElementById('sheet'); root.textContent = ''; refreshers = [];
    // The header's Touchstones box is gone; touchstones now live per Integrity level (Touchstones toggle next to Integrity). Old saved touchstones text is kept in the data, not shown.
    // Experience/Beats strip under the identity fields; each label sits directly beside its pips.
    var xpstrip = el('div', { class: 'xpstrip' });
    var expInp = text(function () { return state.stats.experience; }, function (v) { state.stats.experience = v === '' ? '' : String(num(v, 0, 99)); expInp.value = state.stats.experience; }, { type: 'number', min: 0, max: 99, 'aria-label': 'Experience' });
    var expF = field('Experience', expInp);
    expF.insertBefore(helpBtn('Experience', 'Advancement', ADVANCEMENT_URL), expInp);
    xpstrip.appendChild(expF);
    [['beats', 'Beats']].forEach(function (b) {
      var bx = el('span', { class: 'boxes' });
      function p() { bx.textContent = ''; for (var i = 1; i <= 5; i++) (function (i) { var x = el('button', { type: 'button', class: 'box s1', text: state[b[0]] >= i ? 'X' : '', 'aria-label': b[1] + ' ' + i }); x.addEventListener('click', function () { state[b[0]] = state[b[0]] === i ? i - 1 : i; p(); changed(); }); bx.appendChild(x); })(i); }
      p(); refreshers.push(p);
      xpstrip.appendChild(el('div', { class: 'beatgrp' }, [el('span', { class: 'nm', text: b[1] }), bx]));
    });
    // header: all nine identity fields stay in their grid, narrowed to make room for the aspirations column on the right.
    var hdr = el('div', { class: 'grid hdr' });
    HEADER.forEach(function (h) {
      if (h[0] === 'chronicle') {
        state.header.chronicle = CHRONICLE.title;
        hdr.appendChild(el('div', { class: 'f' }, [el('span', { text: h[1] }), el('a', { class: 'val', href: SITE + CHRONICLE.url, text: CHRONICLE.title })]));
        return;
      }
      if (h[0] === 'cell') {
        state.header.cell = CELL.title;
        hdr.appendChild(el('div', { class: 'f' }, [el('span', { text: h[1] }), el('a', { class: 'val', href: SITE + CELL.url, text: CELL.title })]));
        return;
      }
      if (h[0] === 'conspiracy') {
        state.header.conspiracy = CONSPIRACY.title;
        // The status tracker sits on the value's line, right-aligned inside the same field, so the grid is unchanged.
        hdr.appendChild(el('div', { class: 'f' }, [el('span', { text: h[1] }), el('span', { class: 'valrow' }, [
          el('a', { class: 'val', href: SITE + CONSPIRACY.url, text: CONSPIRACY.title }),
          dots(5, function () { return state.conspiracyDots; }, function (v) { state.conspiracyDots = v; }, 'Conspiracy status')])]));
        return;
      }
      var inp = text(function () { return state.header[h[0]]; }, function (v) { state.header[h[0]] = v; });
      if (HEADER_LINKS[h[0]]) { hdr.appendChild(el('div', { class: 'f' }, [el('a', { class: 'lbl', href: SITE + HEADER_LINKS[h[0]], text: h[1] }), inp])); return; }
      hdr.appendChild(field(h[1], inp));
    });
    var hdrSec = sec('Hunter: The Vigil', [el('div', { class: 'hdrtop' }, [el('div', { class: 'hdrwrap' }, [hdr])])]);
    hdrSec.classList.add('hdrsec'); portraitNote(hdrSec);

    // Armor penalties are applied automatically and marked beside the stat they hit: a small
    // superscript with the amount, in red. Clicking it (or pressing Enter on it) opens the armor.
    function penMark(kind) {
      var a = el('a', { class: 'penmark', href: '#armor', title: 'Armor penalty applied here, go to the armor', 'aria-label': 'Armor penalty applied to ' + kind + ', go to the armor' });
      a.addEventListener('click', function (e) { e.preventDefault(); showArmor(); });
      return a;
    }
    function showArmor() {
      showPage(1);
      var t = document.getElementById('armor');
      if (!t) return;
      t.scrollIntoView({ block: 'center', behavior: 'smooth' });
      t.classList.add('flash');
      setTimeout(function () { t.classList.remove('flash'); }, 1400);
    }

    // attributes with their skills right under them, one column per category
    var attr = el('div', { class: 'attr' });
    for (var c = 0; c < 3; c++) (function (c) {
      var col = el('div');
      var ag = ATTRS[c], sg = SKILLS[c];
      col.appendChild(el('h3', { text: ag[0] }));
      ag[1].forEach(function (name) {
        var row = el('div', { class: 'row' }, [el('span', { class: 'nm', text: name }), dots(5, function () { return state.attributes[name]; }, function (v) { state.attributes[name] = Math.max(1, v); refresh(); }, name)]);
        if (name === 'Strength') {
          // Below the armor's minimum Strength, Brawl and Weaponry pools drop by one.
          var penStr = penMark('Strength');
          row.appendChild(penStr);
          refreshers.push(function () { var n = armorStrengthShort(); penStr.textContent = n ? '-' + n : ''; penStr.hidden = !n; });
        }
        col.appendChild(row);
      });
      var unsk = el('h3', { text: sg[0] + ' Skills' });
      // unskilled penalty (3 mental, 1 physical, 1 social): shown per skill, only while the skill has no dots
      var pen = parseInt(sg[1].match(/-(\d+)/)[1], 10);
      col.appendChild(unsk);
      sg[2].forEach(function (k) {
        // untrained skills (0 dots) get faded-crimson empty dots so they stand out
        var dd = dots(5, function () { return state.skills[k].dots; }, function (v) { state.skills[k].dots = v; paintUnt(); }, k);
        function paintUnt() { dd.classList.toggle('untrained', state.skills[k].dots === 0); }
        Array.prototype.forEach.call(dd.children, function (b, bi) { if (bi < pen) b.classList.add('pen'); });
        paintUnt();
        col.appendChild(el('div', { class: 'row' }, [el('span', { class: 'nm', text: k }), dd]));
      });
      attr.appendChild(col);
    })(c);
    var asSec = sec('Attributes & Skills', [attr]);
    // Aspirations: three single-line rows with 0-5 dots; the check button asks whether it was completed.
    // Yes adds the dots straight to Experience (cap 99); either answer empties the row.
    function awardExperience(n) {
      if (n <= 0) return;
      state.stats.experience = String(num((parseInt(state.stats.experience, 10) || 0) + n, 0, 99)); expInp.value = state.stats.experience;
    }
    var aspModal = null, aspIndex = -1, aspRows = [];
    function closeAspModal() { if (aspModal) aspModal.classList.remove('on'); aspIndex = -1; }
    function askAspiration(i) {
      if (!aspModal) {
        var q = el('p', { class: 'asp-q' }), yes = el('button', { type: 'button', class: 'btn primary', text: 'Yes' }), no = el('button', { type: 'button', class: 'btn', text: 'No' });
        function finish(award) {
          var i2 = aspIndex; if (i2 < 0) return;
          if (award) awardExperience(state.aspirationDots[i2]);
          state.aspirations[i2] = ''; state.aspirationDots[i2] = 0;
          closeAspModal(); aspRows.forEach(function (r) { r(); }); refresh(); changed();
        }
        yes.addEventListener('click', function () { finish(true); });
        no.addEventListener('click', function () { finish(false); });
        aspModal = el('div', { class: 'modal', id: 'asp-modal', role: 'dialog', 'aria-modal': 'true' }, [el('div', { class: 'dialog' }, [el('h2', { text: 'Aspiration' }), q, el('div', { class: 'actions' }, [yes, no])])]);
        aspModal.addEventListener('click', function (e) { if (e.target === aspModal) closeAspModal(); });
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && aspModal.classList.contains('on')) closeAspModal(); });
        document.body.appendChild(aspModal);
      }
      aspIndex = i;
      aspModal.querySelector('.asp-q').textContent = 'Did you complete "' + state.aspirations[i] + '"? Yes awards ' + state.aspirationDots[i] + ' Experience. No just empties it.';
      aspModal.classList.add('on');
      aspModal.querySelector('.btn.primary').focus();
    }
    aspRows = [];
    var aspSec = sec('Aspirations', [0, 1, 2].map(function (i) {
      var inp = text(function () { return state.aspirations[i]; }, function (v) { state.aspirations[i] = v; sync(); }, { 'aria-label': 'Aspiration ' + (i + 1), placeholder: 'Aspiration', maxlength: '120' });
      var dd = dots(5, function () { return state.aspirationDots[i]; }, function (v) { state.aspirationDots[i] = v; }, 'Aspiration ' + (i + 1) + ' dots');
      var done = el('button', { type: 'button', class: 'btn small asp-done', text: '\u2713', title: 'Mark as completed or dropped', 'aria-label': 'Resolve aspiration ' + (i + 1) });
      function sync() { done.disabled = !String(state.aspirations[i] || '').trim(); }
      done.addEventListener('click', function () { askAspiration(i); });
      aspRows.push(function () { inp.value = state.aspirations[i]; paintDots(dd, state.aspirationDots[i]); sync(); });
      sync();
      return el('div', { class: 'asprow' }, [inp, dd, done]);
    }));
    aspSec.firstChild.appendChild(helpBtn('Aspirations', 'Aspirations', ASPIRATIONS_URL));


    var other = el('section', { class: 'sec' }, [el('h2', {}, [document.createTextNode('Trademarks'), helpBtn('Trademarks', 'Trademarks', TRADEMARKS_URL)])]);
    var tmCol = el('div', { class: 'tmcols' });
    var tmLeft = el('div', { class: 'tmleft' }), tmRight = el('div', { class: 'tmright' });
    tmCol.appendChild(tmLeft); tmCol.appendChild(tmRight);
    var assocSels = [];
    function paintAssoc() {
      assocSels.forEach(function (r) {
        var sel = r.sel, cur = r.sub.assoc || 'me';
        sel.textContent = '';
        sel.appendChild(el('option', { value: 'me', text: 'Me' }));
        state.merits[0].subs.forEach(function (c, ci) { sel.appendChild(el('option', { value: String(ci), text: c.name || 'Cover ' + (ci + 1) })); });
        sel.appendChild(el('option', { value: 'none', text: 'Unassigned' }));
        // a contact whose cover is gone stays unassigned; it never falls back to Me
        if (cur !== 'me' && cur !== 'none' && (+cur >= state.merits[0].subs.length || isNaN(+cur))) cur = 'none';
        r.sub.assoc = cur; sel.value = cur;
      });
    }
    function subBlock(m, sub, kind, container, det2) {
      var nm = text(function () { return sub.name; }, function (v) { sub.name = v; paintAssoc(); }, { 'aria-label': kind + ' name', placeholder: kind + ' name' });
      nm.addEventListener('click', function (e) { e.stopPropagation(); });
      var dd = dots(5, function () { return sub.dots; }, function (v) {
        v = Math.max(1, Math.min(5, v));
        var delta = v - sub.dots;
        if (delta > m.dots) v = sub.dots + m.dots;
        delta = v - sub.dots;
        m.dots -= delta; sub.dots = v; paintPool(); changed();
      }, kind + ' dots');
      dd.addEventListener('click', function (e) { e.stopPropagation(); });
      var rm = el('button', { type: 'button', class: 'btn small danger', text: '\u2715', 'aria-label': 'Remove ' + kind });
      var det = el('details', { class: 'xm tm sub' });
      rm.addEventListener('click', function (e) {
        e.stopPropagation();
        var ix = m.subs.indexOf(sub); if (ix >= 0) m.subs.splice(ix, 1);
        m.dots = Math.min(5, m.dots + sub.dots); det.remove();
        if (kind === 'Cover' && ix >= 0) {
          // contacts tied to the removed cover become unassigned; contacts on later covers shift down one index
          state.merits.forEach(function (nm) {
            if (nm.kind !== 'network') return;
            nm.subs.forEach(function (c) {
              if (c.assoc === '' || c.assoc === 'me' || c.assoc === 'none') return;
              var ci = +c.assoc;
              if (isNaN(ci) || ci === ix) c.assoc = 'none';
              else if (ci > ix) c.assoc = String(ci - 1);
            });
          });
        }
        var ai = assocSels.findIndex(function (r) { return r.sub === sub; }); if (ai >= 0) assocSels.splice(ai, 1);
        paintPool(); paintAssoc(); changed();
      });
      var sumKids = [dd, nm];
      if (kind === 'Contact') {
        var sel = el('select', { class: 'assoc', 'aria-label': 'Contact associated with' });
        sel.addEventListener('click', function (e) { e.stopPropagation(); });
        sel.addEventListener('change', function () { sub.assoc = sel.value; changed(); });
        assocSels.push({ sel: sel, sub: sub });
        sumKids.push(el('span', { class: 'with', text: 'with' }), sel);
      }
      det.appendChild(el('summary', {}, sumKids.concat([rm])));
      det.appendChild(field('Description', area(function () { return sub.desc; }, function (v) { sub.desc = v; }, { rows: 3, 'aria-label': kind + ' description' })));
      if (sub.name || sub.desc) det.open = true;
      container.appendChild(det);
      if (kind === 'Contact') paintAssoc();
    }
    var paintPool = function () {};
    function specialTrademark(m, i, poolKind, subKind) {
      var nm = text(function () { return m.name; }, function (v) { m.name = v; }, { 'aria-label': 'Trademark ' + (i + 1) + ' name' });
      nm.addEventListener('click', function (e) { e.stopPropagation(); });
      var poolDots = dots(5, function () { return m.dots; }, function () {}, poolKind + ' points left');
      poolDots.addEventListener('click', function (e) { e.stopPropagation(); });
      var det = el('details', { class: 'xm tm' }, [el('summary', {}, [poolDots, nm])]);
      det.appendChild(el('div', { class: 'hint', text: 'Points left; each ' + subKind.toLowerCase() + ' takes points from the pool.' }));
      var subsC = el('div'); det.appendChild(subsC);
      var prevPaint = paintPool;
      paintPool = function () { prevPaint(); paintDots(poolDots, m.dots); addBtn.disabled = m.dots < 1; };
      m.subs.forEach(function (sub) { subBlock(m, sub, subKind, subsC, det); });
      var addBtn = el('button', { type: 'button', class: 'btn small addrow', text: '+ Add ' + subKind });
      addBtn.addEventListener('click', function () {
        if (m.dots < 1) return;
        m.dots -= 1;
        var sub = { name: '', desc: '', dots: 1, assoc: subKind === 'Contact' ? 'me' : '' };
        m.subs.push(sub); subBlock(m, sub, subKind, subsC, det); det.open = true; paintPool(); changed();
      });
      det.appendChild(addBtn);
      if (m.subs.length) det.open = true;
      return det;
    }
    // Ordinary trademarks: NCO-style blocks in a two-column grid; a block exists when added, x removes it.
    var tmGrid = el('div', { class: 'tmgrid' });
    function ordinaryBlock(m, i) {
      var nm = text(function () { return m.name; }, function (v) { m.name = v; }, { 'aria-label': 'Trademark ' + (i + 1) + ' name', placeholder: 'Trademark name' });
      nm.addEventListener('click', function (e) { e.stopPropagation(); });
      var dd = dots(5, function () { return m.dots; }, function (v) { m.dots = Math.max(1, v); }, 'Trademark ' + (i + 1) + ' dots');
      dd.addEventListener('click', function (e) { e.stopPropagation(); });
      var rm = el('button', { type: 'button', class: 'btn small danger', text: '\u2715', 'aria-label': 'Remove trademark' });
      var det = el('details', { class: 'xm tm' });
      rm.addEventListener('click', function (e) { e.stopPropagation(); var ix = state.merits.indexOf(m); if (ix >= 0) state.merits.splice(ix, 1); det.remove(); changed(); });
      det.appendChild(el('summary', {}, [dd, nm, rm]));
      det.appendChild(field('Description', area(function () { return m.desc; }, function (v) { m.desc = v; }, { rows: 3, 'aria-label': 'Trademark ' + (i + 1) + ' description' })));
      if (m.name || m.desc) det.open = true;
      tmGrid.appendChild(det);
    }
    state.merits.forEach(function (m, i) {
      if (m.kind === 'cover') { tmLeft.appendChild(specialTrademark(m, i, 'Cover', 'Cover')); return; }
      if (m.kind === 'network') { tmLeft.appendChild(specialTrademark(m, i, 'Network', 'Contact')); return; }
      ordinaryBlock(m, i);
    });
    tmRight.appendChild(tmGrid);
    // + Add Trademark opens a short list of title suggestions (the former Expanded Trademarks titles) plus a blank one.
    var addTm = el('button', { type: 'button', class: 'btn small addrow', text: '+ Add Trademark', 'aria-haspopup': 'true', 'aria-expanded': 'false' });
    var tmMenu = el('div', { class: 'tmmenu', role: 'menu' }); tmMenu.hidden = true;
    function addTrademark(name) {
      var m = { name: name, dots: 1, desc: '' };
      state.merits.push(m); ordinaryBlock(m, state.merits.length - 1);
      var det = tmGrid.lastChild; det.open = true; det.querySelector('input').focus(); changed();
    }
    function closeTmMenu() { tmMenu.hidden = true; addTm.setAttribute('aria-expanded', 'false'); }
    EXP_MERITS.map(function (m) { return m.replace(/Merit/g, 'Trademark'); }).concat(['']).forEach(function (n) {
      var b = el('button', { type: 'button', class: 'btn small', role: 'menuitem', text: n || 'Blank trademark' });
      b.addEventListener('click', function () { closeTmMenu(); addTrademark(n); });
      tmMenu.appendChild(b);
    });
    addTm.addEventListener('click', function () { tmMenu.hidden = !tmMenu.hidden; addTm.setAttribute('aria-expanded', String(!tmMenu.hidden)); });
    document.addEventListener('mousedown', function (e) { if (!tmMenu.hidden && !tmMenu.contains(e.target) && e.target !== addTm) closeTmMenu(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeTmMenu(); });
    tmRight.appendChild(el('div', { class: 'tmadd' }, [addTm, tmMenu]));
    other.appendChild(tmCol);
    var right = el('section', { class: 'sec' }, [el('h2', { text: 'Condition' })]);
    // health and willpower stacked on the left, combat stats on their right (compressed layout)
    var hwCol = el('div', { class: 'hwrow' }), hCol = el('div', { class: 'hwcol' }), wCol = el('div', { class: 'hwcol' }); hwCol.appendChild(hCol); hwCol.appendChild(wCol);
    var health = window.HunterHealth;
    var hpen = el('div', { class: 'hpen' });
    var editHealth = el('button', { type: 'button', class: 'btn small hedit', text: 'edit', 'aria-haspopup': 'dialog' });
    hCol.appendChild(el('div', { class: 'hhead' }, [el('h3', { text: 'Health' }), hpen, editHealth]));
    var GLYPH = ['', '/', 'X', '#'], NAMES = ['empty', 'bashing', 'lethal', 'aggravated'];
    var damageBtn = el('button', { type: 'button', class: 'btn small', text: 'Damage', 'aria-haspopup': 'dialog' });
    var healBtn = el('button', { type: 'button', class: 'btn small', text: 'Heal', 'aria-haspopup': 'dialog' });
    var hb = el('div', { class: 'boxes htrack', role: 'group', 'aria-label': 'Health boxes' });
    var hflag = el('div', { class: 'hflags', role: 'status', 'aria-live': 'polite' });
    [hb, el('div', { class: 'hdmg' }, [damageBtn, healBtn]), hflag].forEach(function (node) { hCol.appendChild(node); });

    function openHealthDialog(title, buildForm) {
      var heading = el('h2', { id: 'health-dialog-title', text: title });
      var dialog = el('dialog', { class: 'health-dialog', 'aria-labelledby': 'health-dialog-title' });
      var confirm = el('button', { type: 'submit', class: 'btn primary', text: 'Confirm' });
      var cancel = el('button', { type: 'button', class: 'btn', text: 'Cancel' });
      var form = el('form', { class: 'dialog' }, [heading]);
      var onConfirm = buildForm(form, confirm);
      form.appendChild(el('div', { class: 'actions' }, [confirm, cancel]));
      form.addEventListener('submit', function (e) { e.preventDefault(); onConfirm(); dialog.close(); });
      cancel.addEventListener('click', function () { dialog.close(); });
      dialog.addEventListener('close', function () { dialog.remove(); });
      dialog.appendChild(form);
      hCol.appendChild(dialog);
      dialog.showModal();
    }
    function setHealth(boxes) { state.health = boxes; paintHealth(); changed(); }

    damageBtn.addEventListener('click', function () {
      openHealthDialog('Damage', function (form) {
        var type = el('select', { id: 'health-damage-type' }, [
          el('option', { value: '1', text: 'Bashing (/)' }),
          el('option', { value: '2', text: 'Lethal (X)' }),
          el('option', { value: '3', text: 'Aggravated (#)' })
        ]);
        var points = el('input', { id: 'health-damage-points', type: 'range', min: '1', max: '10', step: '1', value: '1' });
        var amount = el('output', { for: 'health-damage-points', text: '1' });
        points.addEventListener('input', function () { amount.value = points.value; });
        form.appendChild(el('label', { for: 'health-damage-type', text: 'What kind of damage?' }));
        form.appendChild(type);
        form.appendChild(el('label', { for: 'health-damage-points', text: 'Damage points: ' }, [amount]));
        form.appendChild(points);
        return function () { setHealth(health.damage(state.health, derived().health, Number(type.value), Number(points.value))); };
      });
    });
    healBtn.addEventListener('click', function () {
      openHealthDialog('Heal', function (form, confirm) {
        var units = [['Minutes', 1], ['Hours', 60], ['Days', 1440], ['Weeks', 10080]];
        var unit = el('select', { 'aria-label': 'Time unit' }, units.map(function (u) { return el('option', { value: u[1], text: u[0] }); }));
        var time = el('input', { id: 'health-time-passed', type: 'number', min: '0', step: 'any', required: '' });
        var result = el('p', { class: 'heal-result', role: 'status' });
        function current() { return health.heal(state.health, derived().health, time.valueAsNumber * Number(unit.value)); }
        function preview() {
          confirm.disabled = !time.validity.valid || !(time.valueAsNumber > 0);
          if (confirm.disabled) { result.textContent = ''; return; }
          var n = current().cleared;
          result.textContent = n ? 'Clears ' + n + (n === 1 ? ' box.' : ' boxes.') : 'Not enough time to clear a box.';
        }
        time.addEventListener('input', preview); unit.addEventListener('change', preview);
        form.appendChild(el('label', { for: 'health-time-passed', text: 'How much time has passed?' }));
        form.appendChild(el('div', { class: 'health-time' }, [time, unit]));
        form.appendChild(el('p', { class: 'health-help', text: 'Rightmost first. The same elapsed time counts for each type: 15 min per bashing, 2 days per lethal, 1 week per aggravated. Unused time is not saved.' }));
        form.appendChild(result);
        preview();
        return function () { var healed = current(); if (healed.cleared) setHealth(healed.boxes); };
      });
    });
    function boxLabel(i, mark) { return 'Health box ' + (i + 1) + ': ' + NAMES[mark]; }
    editHealth.addEventListener('click', function () {
      openHealthDialog('Edit health', function (form) {
        var n = derived().health, draft = state.health.slice();
        var boxes = el('div', { class: 'boxes', role: 'group', 'aria-label': 'Editable health boxes' });
        form.appendChild(el('p', { class: 'health-help', text: 'Click a box to cycle through empty, bashing, lethal and aggravated. Confirm sorts the worst damage to the left.' }));
        for (var i = 0; i < n; i++) (function (i) {
          var b = el('button', { type: 'button' });
          function paint() {
            b.className = 'box s' + draft[i]; b.textContent = GLYPH[draft[i]];
            b.setAttribute('aria-label', boxLabel(i, draft[i]) + '. Click to change');
          }
          b.addEventListener('click', function () { draft[i] = (draft[i] + 1) % 4; paint(); });
          paint(); boxes.appendChild(b);
        })(i);
        form.appendChild(boxes);
        return function () { setHealth(health.ordered(draft, n)); };
      });
    });
    // The last three boxes carry the wound penalty, and the last box decides whether he is on his feet.
    function healthState() {
      var n = derived().health, h = state.health;
      var pen = h[n - 1] ? 3 : (h[n - 2] ? 2 : (h[n - 3] ? 1 : 0));
      var last = h[n - 1] || 0, flags = [];
      if (last === 3) flags.push('Dead');
      else if (last === 2) flags.push('Bleeding out', 'Unconscious');
      else if (last === 1) flags.push('Unconscious');
      return { pen: pen, flags: flags };
    }
    function paintHealth() {
      var n = derived().health; hb.textContent = '';
      state.health = health.ordered(state.health, n);
      for (var i = 0; i < n; i++) {
        var mark = state.health[i];
        hb.appendChild(el('span', { class: 'box s' + mark, role: 'img', text: GLYPH[mark], 'aria-label': boxLabel(i, mark) }));
      }
      var st = healthState();
      hpen.textContent = st.pen ? 'Wound penalty -' + st.pen : 'No wound penalty';
      hpen.className = st.pen ? 'hpen on' : 'hpen';
      hflag.textContent = st.flags.join(' \u00b7 ');
      hflag.hidden = !st.flags.length;
    }
    refreshers.push(paintHealth);
    // willpower
    wCol.appendChild(el('h3', { text: 'Willpower' }));
    var wd = el('div', { class: 'boxes' }); wCol.appendChild(wd);
    function paintWill() {
      var d = derived(); wd.textContent = ''; state.willpowerSpent = Math.min(state.willpowerSpent, d.willpower);
      for (var i = 0; i < d.willpower; i++) (function (i) {
        var spent = i >= d.willpower - state.willpowerSpent;
        var b = el('button', { type: 'button', class: 'box s1', text: spent ? '/' : '', 'aria-label': 'Willpower ' + (i + 1) + (spent ? ' spent' : ' available') });
        b.addEventListener('click', function () { state.willpowerSpent = spent ? d.willpower - i - 1 : d.willpower - i; paintWill(); changed(); });
        wd.appendChild(b);
      })(i);
    }
    refreshers.push(paintWill);
    var risk = el('input', { type: 'checkbox', class: 'spec', 'aria-label': 'Willpower risked' }); risk.checked = state.willpowerRisked; risk.addEventListener('change', function () { state.willpowerRisked = risk.checked; changed(); });
    wCol.appendChild(el('div', { class: 'row' }, [el('span', { class: 'nm', text: 'Risked' }), risk]));
    // derived stats: Speed, Defense and Initiative Mod are shown as their auto values; Size, Armor stay fillable
    var der = el('div', { class: 'derived' });
    var autos = {};
    function autoField(label, key, pen) { var v = el('span', { class: 'autoval' }); der.appendChild(field(label, pen ? el('span', { class: 'valpair' }, [v, pen]) : v)); autos[key] = v; }
    var sizeLab = field('Size', text(function () { return state.stats.size; }, function (v) { state.stats.size = v; refresh(); }, {}));
    var sizeAuto = el('span', { class: 'auto' }); sizeLab.appendChild(sizeAuto); der.appendChild(sizeLab);
    der.appendChild(field('Armor', text(function () { return state.stats.armor; }, function (v) { state.stats.armor = v; }, {})));
    var penSpeed = penMark('Speed');
    autoField('Speed', 'speed', penSpeed);
    autoField('Initiative Mod', 'init');
    // Defense: X / Y. Y is the auto value; X is the current defense after being attacked (typeable, never above Y).
    var defMax = el('span', { class: 'autoval' });
    var defNow = el('input', { type: 'number', min: 0, max: 99, 'aria-label': 'Current defense after being attacked' });
    var penDef = penMark('Defense');
    var defLab = field('Defense', el('span', { class: 'defpair' }, [defNow, el('span', { class: 'slash', text: '/' }), defMax, penDef])); defLab.classList.add('def'); autos.defense = defMax;
    function setDef(v) { var d = derived(); state.defenseAttacked = num(d.defense - num(v, 0, d.defense), 0, 99); refresh(); changed(); }
    defNow.addEventListener('change', function () { setDef(defNow.value); });
    defLab.appendChild(el('div', { class: 'defnote', text: 'current defense after being attacked' }));
    der.appendChild(defLab);
    refreshers.push(function () {
      var d = derived();
      sizeAuto.textContent = 'adult human: 5'; autos.speed.textContent = d.speed; autos.defense.textContent = d.defense;
      defNow.value = Math.max(0, d.defense - state.defenseAttacked); autos.init.textContent = d.init;
      penSpeed.textContent = d.armorSpeed ? String(d.armorSpeed) : ''; penSpeed.hidden = !d.armorSpeed;
      penDef.textContent = d.armorDefense ? String(d.armorDefense) : ''; penDef.hidden = !d.armorDefense;
    });
    right.appendChild(el('div', { class: 'condtop' }, [der]));
    // integrity
    right.appendChild(el('h3', { text: 'Integrity' }));
    // compact: a single 1-10 value with - / + and only the touchstone notes that are filled in; the "Touchstones" toggle shows the notes for the current level and the two below it, beside the controls
    var integVal = el('span', { class: 'integval', 'aria-live': 'polite' });
    var integMinus = el('button', { type: 'button', class: 'btn small', text: '\u2212', 'aria-label': 'Lower Integrity' });
    var integPlus = el('button', { type: 'button', class: 'btn small', text: '+', 'aria-label': 'Raise Integrity' });
    var integNotes = el('ul', { class: 'integnotes' });
    function setInteg(v) { state.integrity.value = Math.max(1, Math.min(10, v)); buildWindow(); paintInteg(); changed(); }
    integMinus.addEventListener('click', function () { setInteg(state.integrity.value - 1); });
    integPlus.addEventListener('click', function () { setInteg(state.integrity.value + 1); });
    var integ = el('div', { class: 'integ' });
    integ.hidden = true;
    var integTog = el('button', { type: 'button', class: 'btn small integtog', text: 'Touchstones', 'aria-expanded': 'false' });
    integTog.addEventListener('click', function () { integ.hidden = !integ.hidden; integTog.setAttribute('aria-expanded', integ.hidden ? 'false' : 'true'); integTog.classList.toggle('open', !integ.hidden); });
    right.appendChild(el('div', { class: 'integbar' }, [el('div', { class: 'integctl' }, [integMinus, integVal, el('span', { class: 'of', text: '/ 10' }), integPlus]), integTog]));
    right.appendChild(integ);
    right.appendChild(integNotes);
    // the touchstone window: the current level and the two below it, each with an empty note to fill in
    function buildWindow() {
      integ.textContent = '';
      for (var n = state.integrity.value; n >= Math.max(1, state.integrity.value - 2); n--) (function (n) {
        var noteInp = text(function () { return state.integrity.notes[n]; }, function (v) { state.integrity.notes[n] = v; paintInteg(); }, { 'aria-label': 'Integrity ' + n + ' touchstone' });
        integ.appendChild(el('div', { class: 'row' }, [el('span', { class: 'n', text: n }), noteInp]));
      })(n);
    }
    function paintInteg() {
      integVal.textContent = state.integrity.value;
      integNotes.textContent = '';
      for (var k = 10; k >= 1; k--) if (state.integrity.notes[k]) integNotes.appendChild(el('li', { text: k + ': ' + state.integrity.notes[k] }));
    }
    buildWindow(); paintInteg();
    // Order under Integrity: The Code, then Conditions
    right.appendChild(el('h3', { text: 'The Code' }));
    right.appendChild(strRows(state.code, '+ Add Precept', 'Precept'));
    var condSec = el('section', { class: 'sec' }, [el('h2', {}, [document.createTextNode('Conditions'), helpBtn('Conditions', 'Conditions', CONDITIONS_URL)]), strRows(state.conditions, '+ Add Condition', 'Condition')]);
    var vitSec = el('section', { class: 'sec vitsec' }, [el('div', { class: 'vitrow' }, [xpstrip, hwCol])]);

    var p1top = el('div', { class: 'page1top' }, [el('div', { class: 'vstack' }, [hdrSec, vitSec, asSec, other]), el('div', { class: 'vstack' }, [aspSec, condSec, right])]); root.appendChild(p1top);

    // endowments: start empty, + adds a row, x removes it
    var endow = el('div', { class: 'grid g1' });
    function endowRow(e) {
      var item;
      item = itemRow(e, 'endowment', text(function () { return e.name; }, function (v) { e.name = v; }, { 'aria-label': 'Endowment name' }),
        [dots(5, function () { return e.dots; }, function (v) { e.dots = v; }, 'Endowment dots')],
        function () { var i = state.endowments.indexOf(e); if (i >= 0) state.endowments.splice(i, 1); item.remove(); changed(); });
      return item;
    }
    state.endowments.forEach(function (e) { endow.appendChild(endowRow(e)); });
    var endowAdd = el('button', { type: 'button', class: 'btn small addrow', text: '+ Endowment' });
    endowAdd.addEventListener('click', function () { var e = { name: '', dots: 0, pool: '', desc: '' }; state.endowments.push(e); endow.appendChild(endowRow(e)); changed(); });
    var endowSec = collapsible(sec('Endowments', [endow, endowAdd]));

    // tactics: collapsible cards, added from the wiki's tactic pages or custom
    var tacSec = sec('Tactics', []);
    var tacList = el('div', { class: 'grid g1' });
    function tacticCard(t, open) {
      var item;
      item = itemRow(t, 'tactic', text(function () { return t.name; }, function (v) { t.name = v; }, { 'aria-label': 'Tactic name', placeholder: 'Tactic name' }), [],
        function () { var i = state.tactics.indexOf(t); if (i >= 0) state.tactics.splice(i, 1); item.remove(); changed(); });
      return item;
    }
    state.tactics.forEach(function (t) { tacList.appendChild(tacticCard(t, false)); });
    var sel = el('select', { class: 'tacadd', 'aria-label': 'Add a tactic' });
    sel.appendChild(el('option', { value: '', text: 'Add a tactic\u2026' }));
    TACTIC_PAGES.forEach(function (p, i) { sel.appendChild(el('option', { value: String(i), text: p[0] })); });
    sel.appendChild(el('option', { value: 'custom', text: 'Custom tactic' }));
    sel.addEventListener('change', function () {
      var v = sel.value; sel.value = '';
      if (!v) return;
      var t = { name: '', pool: '', desc: '' };
      if (v !== 'custom') t.name = TACTIC_PAGES[+v][0];
      state.tactics.push(t);
      var det = tacticCard(t, true); tacList.appendChild(det); det.querySelector('input').focus(); changed();
      // Description stays empty until the rule for which block of a tactic page to copy is defined.
    });
    tacSec.appendChild(tacList); tacSec.appendChild(sel);
    // Endowments and Tactics sit side by side (stacked on narrow screens)
    root.appendChild(el('div', { class: 'twocol et' }, [endowSec, collapsible(tacSec)]));

    // combat
    // opts.auto[key] makes a column computed instead of typed: it shows the returned value, never stores one.
    // opts.link[key] makes that column's label a link to the page that explains it.
    function table(cols, rows, keys, label, cls, opts) {
      opts = opts || {};
      var live = [];
      function paintAuto() { live.forEach(function (x) { x.v.textContent = opts.auto[x.k](x.row); }); }
      // The first field takes the whole card; the rest pair up two to a line, so an odd count
      // gives its last field the full width instead of leaving an empty half beside it.
      var wide = {};
      if (keys.length > 1 && (keys.length - 1) % 2 === 1) wide[keys[keys.length - 1]] = true;
      var t = el('table', { class: 't' + (cls ? ' ' + cls : '') }); t.appendChild(el('thead', {}, [el('tr', {}, cols.map(function (c) { return el('th', { text: c }); }).concat([el('th', {})]))]));
      var tb = el('tbody');
      function addTr(r) {
        var tr = el('tr', {}, keys.map(function (k, ci) {
          var td = el('td', { 'data-label': cols[ci], class: (ci === 0 || wide[k] || (opts.wide && opts.wide[k])) ? 'wide' : '' });
          if (opts.auto && opts.auto[k]) { var v = el('span', { class: 'autoval' }); live.push({ v: v, row: r, k: k }); td.appendChild(v); return td; }
          if (opts.link && opts.link[k]) { td.removeAttribute('data-label'); td.appendChild(el('span', { class: 'clbl' }, [el('a', { href: opts.link[k], text: cols[ci] })])); }
          if (opts.area && opts.area[k]) {
            td.appendChild(growArea(area(function () { return r[k]; }, function (v) { r[k] = v; }, { rows: opts.area[k].rows || 2, 'aria-label': cols[ci] })));
            return td;
          }
          var inp = text(function () { return r[k]; }, function (v) { r[k] = v; }, { 'aria-label': cols[ci] });
          if (opts.auto) inp.addEventListener('input', paintAuto);
          td.appendChild(inp);
          return td;
        }));
        var rm = el('button', { type: 'button', class: 'btn small danger', text: '\u2715', 'aria-label': 'Remove ' + label + ' row' });
        rm.addEventListener('click', function () { var i = rows.indexOf(r); if (i >= 0) rows.splice(i, 1); tr.remove(); changed(); });
        tr.appendChild(el('td', {}, [rm])); tb.appendChild(tr);
      }
      rows.forEach(addTr);
      t.appendChild(tb);
      var add = el('button', { type: 'button', class: 'btn small addrow', text: '+ ' + label });
      add.addEventListener('click', function () { var r = {}; keys.forEach(function (k) { if (!(opts.auto && opts.auto[k])) r[k] = ''; }); rows.push(r); addTr(r); changed(); });
      if (opts.auto) { paintAuto(); refreshers.push(paintAuto); }
      return el('div', { class: 'tbl-wrap' }, [t, add]);
    }
    // Armor: one flat type list. Picking a type fills in its rating (general/ballistic) and minimum
    // Strength; its Defense and Speed penalties are marked beside those stats rather than subtracted.
    var armorSel = el('select', { class: 'armorsel', 'aria-label': 'Armor type' });
    [['', 'No armor']].concat(ARMOR.map(function (r) { return [r[0], r[0]]; })).forEach(function (o) {
      var op = el('option', { value: o[0], text: o[1] }); if (o[0] === state.armor.type) op.selected = true; armorSel.appendChild(op);
    });
    armorSel.addEventListener('change', function () { state.armor.type = armorSel.value; refresh(); changed(); });
    // Everything the type decides is shown as one compact line of derived values, so the module keeps
    // only the choice and the player's own note.
    var armorLine = el('div', { class: 'armorline' });
    var aRating = el('b'), aStr = el('b'), aDef = el('b'), aSpd = el('b');
    [['Rating', aRating, 'Rating: general / ballistic'], ['Strength', aStr, 'Minimum Strength required'], ['Defense', aDef, 'Defense penalty'], ['Speed', aSpd, 'Speed penalty']].forEach(function (p) {
      armorLine.appendChild(el('span', { title: p[2] }, [document.createTextNode(p[0]), p[1]]));
    });
    refreshers.push(function () {
      var r = armorRow(state.armor.type);
      aRating.textContent = r ? r[1] : '';
      aStr.textContent = r ? String(r[2]) : '';
      aDef.textContent = r ? String(r[3]) : '';
      aSpd.textContent = r ? String(r[4]) : '';
    });
    var armorWrap = el('div', { id: 'armor' }, [el('h3', { text: 'Armor' }), field('Type', armorSel), armorLine, el('div', { class: 'hint armornote', text: 'Rating is general / ballistic. Strength is the minimum required.' }), field('Description', area(function () { return state.armor.desc; }, function (v) { state.armor.desc = v; }, { rows: 2 }))]);
    // Gear: Weapon, Armor and Equipment as three side-by-side columns (rows become small cards so every column is kept)
    // Damage reads as +N: the plus is shown, never stored.
    function plusInput(get, set) {
      var i = el('input', { type: 'text', autocomplete: 'off', 'aria-label': 'Damage' });
      function show() { var v = String(get() || '').replace(/^\s*\+/, '').trim(); i.value = v === '' ? '' : '+' + v; }
      show();
      i.addEventListener('input', function () { set(i.value.replace(/^\s*\+/, '').trim()); changed(); });
      i.addEventListener('blur', show);
      return i;
    }
    // Size carries the concealability note on a "?" beside it.
    function sizeQuestion() {
      var note = '1: concealable in anything. 2: concealable in a long coat. 3 or more: not concealable.';
      return el('span', { class: 'qmark', role: 'note', tabindex: '0', title: note, 'aria-label': 'Size. ' + note, text: '?' });
    }
    // A weapon card: pick Melee or Ranged, then the weapon from the rules list. Its Range, Damage, Size and
    // Strength come from that list and are read-only, so the card cannot drift from the rules; Clip, Ammo and
    // Mags stay editable underneath, then the four fire buttons and the notes box. A weapon typed by hand is
    // kept as Custom, with every field editable.
    function weaponRow(r) {
      var tr = el('tr', r.legacy ? { class: 'wlegacy', title: 'Saved before the weapon list: pick a weapon to replace it' } : {});
      function lab(t) { return el('span', { class: 'clbl', text: t }); }
      function wide(kids) { return el('td', { class: 'wide', 'data-label': '' }, kids); }
      function field2(label, control) { return el('label', { class: 'wf' }, [lab(label), control]); }
      var listed = !!weaponByName(r.pick);
      // A stat the list decides: read-only once a listed weapon is chosen.
      function stat(get, set, label) {
        var i = text(get, set, { 'aria-label': label });
        if (listed) { i.readOnly = true; i.title = label + ': from the weapon list'; }
        return i;
      }
      var typeSel = el('select', { class: 'wtype', 'aria-label': 'Weapon type' });
      [['melee', 'Melee'], ['ranged', 'Ranged']].forEach(function (o) { var op = el('option', { value: o[0], text: o[1] }); if (o[0] === r.type) op.selected = true; typeSel.appendChild(op); });
      var pickSel = el('select', { class: 'wtype wpicksel', 'aria-label': 'Weapon' });
      [['', 'Pick a weapon\u2026']].concat(WEAPONS.filter(function (w) { return w[0] === r.type; }).map(function (w) { return [w[1], w[1]]; })).concat([['__custom', 'Custom / typed']]).forEach(function (o) {
        var op = el('option', { value: o[0], text: o[1] });
        if (o[0] === r.pick) op.selected = true;
        var w = weaponByName(o[0]);
        if (w && w[7]) op.title = w[7];
        pickSel.appendChild(op);
      });
      tr.appendChild(wide([el('div', { class: 'wpick' }, [field2('Type', typeSel), field2('Weapon', pickSel)])]));
      if (!listed) tr.appendChild(wide([field2('Name', text(function () { return r.name; }, function (v) { r.name = v; }, { 'aria-label': 'Weapon name' }))]));
      // Damage reads as +N; a listed weapon can also carry a worded value ("max 4"), shown as it is.
      var dmg = el('input', { type: 'text', autocomplete: 'off', 'aria-label': 'Damage' });
      function paintDmg() { var v = String(r.damage || '').replace(/^\s*\+/, '').trim(); dmg.value = v === '' ? '' : (/^-?\d+$/.test(v) ? '+' + v : v); }
      paintDmg();
      if (listed) { dmg.readOnly = true; dmg.title = 'Damage: from the weapon list'; }
      else {
        dmg.addEventListener('input', function () { r.damage = dmg.value.replace(/^\s*\+/, '').trim(); changed(); });
        dmg.addEventListener('blur', paintDmg);
      }
      // Ranged keeps all four stats on one row; melee has no Range, so three.
      var statsKids = (r.type === 'ranged' ? [el('label', { class: 'wf' }, [el('span', { class: 'clbl' }, [document.createTextNode('Range'), el('span', { class: 'unit', text: 'yards / meters' })]), stat(function () { return r.range; }, function (v) { r.range = v; }, 'Range, yards / meters')])] : []).concat([
        field2('Damage', dmg),
        el('label', { class: 'wf' }, [lab('Size'), el('div', { class: 'wsize' }, [stat(function () { return r.size; }, function (v) { r.size = v; }, 'Size'), sizeQuestion()])]),
        field2('Strength', stat(function () { return r.strength; }, function (v) { r.strength = v; }, 'Strength'))]);
      var stats = el('div', { class: r.type === 'ranged' ? 'w4' : 'w3' }, statsKids);
      if (r.type !== 'ranged') {
        tr.appendChild(wide([stats]));
      } else {
        // Ammo lives with the weapon and is saved with the character, so a reload mid-session survives a
        // save and a page reload. The full clip is the first number in the Clip field ("17+1" -> 17).
        var clipMax = function () { var n = parseInt(String(r.clip || ''), 10); return isNaN(n) || n < 0 ? null : n; };
        var ammoNow = function () { var max = clipMax(); var n = parseInt(r.ammo, 10); return isNaN(n) ? (max === null ? 0 : max) : Math.max(0, n); };
        var cur = el('button', { type: 'button', class: 'btn small wcur', 'aria-live': 'polite', title: 'Ammo left: click to set' });
        var refill = el('button', { type: 'button', class: 'btn small wref', text: '\u21bb', 'aria-label': 'Fill the clip', title: 'Fill the clip' });
        var fireBlock = el('div', { class: 'wfireblock' });
        function setAmmo(n) { r.ammo = String(Math.max(0, n)); paintAmmo(); changed(); }
        [['Single fire', 1], ['Short burst', 3], ['Medium burst', 10], ['Long burst', 20]].forEach(function (b) {
          var fire = el('button', { type: 'button', class: 'btn small wfire', text: b[0], title: 'Fire: ' + b[1] + ' round' + (b[1] > 1 ? 's' : '') });
          fire.addEventListener('click', function () { if (clipMax() !== null) setAmmo(ammoNow() - b[1]); });
          fireBlock.appendChild(fire);
        });
        // A clip with no number in it (pepper spray's "n/a") carries no ammo, so the strip says so instead of
        // flashing RELOAD at a weapon that never reloads.
        function paintAmmo() {
          var off = clipMax() === null;
          cur.disabled = off; refill.disabled = off;
          paintRefill();
          [].forEach.call(fireBlock.children, function (b) { b.disabled = off; });
          if (off) { cur.textContent = 'Ammo n/a'; cur.classList.remove('empty'); cur.setAttribute('aria-label', 'Ammo not tracked for this weapon'); return; }
          var n = ammoNow(), out = n <= 0;
          cur.textContent = out ? 'RELOAD' : 'Ammo ' + n;
          cur.classList.toggle('empty', out);
          cur.setAttribute('aria-label', out ? 'Out of ammo, reload. Click to set the rounds' : 'Ammo ' + n + '. Click to set the rounds');
        }
        cur.addEventListener('click', function () {
          var v = window.prompt('Ammo left in ' + (r.name || r.pick || 'this weapon'), String(ammoNow()));
          if (v === null) return;
          var n = parseInt(v, 10);
          if (!isNaN(n)) setAmmo(n);
        });
        // The reload loads a fresh magazine: it fills the clip and takes one magazine off Mags. With none
        // left it does nothing, so the card stays in the RELOAD state until a magazine is added.
        refill.addEventListener('click', function () {
          if (clipMax() === null) return;
          var m = parseInt(r.mags, 10);
          if (isNaN(m) || m <= 0) return;
          r.mags = String(m - 1);
          magsInp.value = r.mags;
          setAmmo(clipMax());
        });
        function paintRefill() {
          var m = parseInt(r.mags, 10), none = isNaN(m) || m <= 0;
          refill.title = none ? 'No magazines left to load' : 'Load a fresh magazine (' + m + ' left)';
          refill.setAttribute('aria-label', none ? 'Reload: no magazines left' : 'Reload, uses one magazine');
        }
        var clipInp = text(function () { return r.clip; }, function (v) { r.clip = v; }, { 'aria-label': 'Clip' });
        clipInp.addEventListener('input', paintAmmo);
        // Mags is a count of spare magazines, capped at three.
        var magsInp = el('input', { type: 'number', min: '0', max: '3', step: '1', 'aria-label': 'Mags' });
        magsInp.value = r.mags === '' ? '' : String(Math.min(3, Math.max(0, parseInt(r.mags, 10) || 0)));
        magsInp.addEventListener('input', function () {
          var v = String(magsInp.value).replace(/[^0-9]/g, '');
          if (v !== '' && parseInt(v, 10) > 3) { v = '3'; magsInp.value = v; }
          r.mags = v; paintRefill(); changed();
        });
        magsInp.addEventListener('blur', function () {
          if (magsInp.value !== '') magsInp.value = String(Math.min(3, Math.max(0, parseInt(magsInp.value, 10) || 0)));
          r.mags = magsInp.value; paintRefill(); changed();
        });
        paintAmmo();
        tr.appendChild(wide([stats]));
        tr.appendChild(wide([el('div', { class: 'w3 wammorow' }, [
          field2('Clip', clipInp),
          el('label', { class: 'wf' }, [lab('Ammo'), el('div', { class: 'wammo-b' }, [cur, refill])]),
          field2('Mags', magsInp)])]));
        tr.appendChild(wide([fireBlock]));
      }
      tr.appendChild(wide([field2('Notes', area(function () { return r.notes; }, function (v) { r.notes = v; }, { rows: 2, 'aria-label': 'Weapon notes' }))]));
      var rm = el('button', { type: 'button', class: 'btn small danger', text: '\u2715', 'aria-label': 'Remove Weapon row' });
      rm.addEventListener('click', function () { var i = state.weapons.indexOf(r); if (i >= 0) state.weapons.splice(i, 1); tr.remove(); changed(); });
      tr.appendChild(el('td', {}, [rm]));
      typeSel.addEventListener('change', function () {
        r.type = typeSel.value;
        // a weapon belongs to its own list, so switching type drops the pick and keeps whatever is typed
        r.pick = '';
        tr.replaceWith(weaponRow(r)); changed();
      });
      pickSel.addEventListener('change', function () {
        var v = pickSel.value, w = weaponByName(v);
        // choosing anything from the picker settles a legacy row
        r.legacy = '';
        if (w) { r.pick = w[1]; r.name = w[1]; r.damage = w[2]; r.range = w[3]; r.clip = w[4]; r.size = w[5]; r.strength = w[6]; r.ammo = ''; r.mags = ''; }
        else r.pick = v;
        tr.replaceWith(weaponRow(r)); changed();
      });
      return tr;
    }
    function weaponTable() {
      var t = el('table', { class: 't cards' }), tb = el('tbody');
      state.weapons.forEach(function (r) { tb.appendChild(weaponRow(r)); });
      t.appendChild(tb);
      var add = el('button', { type: 'button', class: 'btn small addrow', text: '+ Weapon' });
      add.addEventListener('click', function () {
        var r = { name: '', type: 'melee', pick: '', damage: '', range: '', clip: '', size: '', strength: '', ammo: '', mags: '', notes: '' };
        state.weapons.push(r); tb.appendChild(weaponRow(r)); changed();
      });
      return el('div', { class: 'tbl-wrap' }, [t, add]);
    }
    var wcol = el('div', { class: 'gcol' }, [el('h3', { text: 'Weapons' }), weaponTable()]);
    armorWrap.className = 'gcol';
    // Equipment cards are packed tighter than the weapon ones: the module carries six short items and
    // reads as a list, so each card keeps one label over one value with no spare padding between them.
    // Durability and Size sit side by side because Structure is worked out from the two of them; Structure
    // comes after them and Notes runs the full width as a box that grows with what is typed.
    var eqTable = table(['Name', 'Durability', 'Size', 'Structure', 'Notes'], state.equipment, ['name', 'durability', 'size', 'structure', 'notes'], 'Item', 'cards eqcards', {
      link: { durability: DURABILITY_URL },
      // Structure is not typed: an object's Structure is its Size plus its Durability.
      auto: { structure: function (r) { var sz = numOrNull(r.size), du = numOrNull(r.durability); return sz === null || du === null ? '' : String(sz + du); } },
      wide: { notes: true },
      area: { notes: { rows: 3 } }
    });
    eqTable.className = 'tbl-wrap eqwrap';
    var ecol = el('div', { class: 'gcol' }, [el('h3', { text: 'Equipment' }), eqTable]);
    root.appendChild(sec('Gear', [el('div', { class: 'gear3' }, [wcol, armorWrap, ecol])]));
    // pages, as in the original 2-page sheet: page 1 = identity, attributes/skills, vitals, traits; page 2 = endowments, tactics, combat, equipment, notes; page 3 = description, personality, history; page 4 = safehouse
    // page 1 ends after the Trademarks block (the stat formula line lives inside the Condition section now)
    var p3 = el('div', { class: 'cols3' }, [
      sec('Description', [area(function () { return state.descText; }, function (v) { state.descText = v; }, { rows: 30, 'aria-label': 'Description' })]),
      sec('Personality', [area(function () { return state.personality; }, function (v) { state.personality = v; }, { rows: 30, 'aria-label': 'Personality' })]),
      sec('History', [area(function () { return state.history; }, function (v) { state.history = v; }, { rows: 30, 'aria-label': 'History' })])
    ]);
    // Page 4: Safehouse (link to its pin on the Rome map, plus a description)
    // The map link stays inactive until a safehouse pin exists on the Rome map: set SAFEHOUSE_MAP_PIN to the pin's name to turn it on.
    var mapBase = location.pathname.replace(/[^\/]*\/?$/, '');
    var mapLink = SAFEHOUSE_MAP_PIN
      ? el('a', { class: 'btn maplink', href: mapBase + 'map/?pin=' + encodeURIComponent(SAFEHOUSE_MAP_PIN), text: 'Open the safehouse on the map' })
      : el('button', { type: 'button', class: 'btn maplink', disabled: 'disabled', title: 'No safehouse on the map yet', text: 'Open the safehouse on the map' });
    var shSec = sec('Safehouse', [el('div', { class: 'maprow' }, [mapLink, SAFEHOUSE_MAP_PIN ? el('span') : el('span', { class: 'mapnote', text: 'No safehouse yet' })]), area(function () { return state.safehouseText; }, function (v) { state.safehouseText = v; }, { rows: 16, 'aria-label': 'Safehouse description' })]);
    var p4 = el('div', { class: 'p4grid' }, [shSec, diagramSec()]);
    var kids = Array.prototype.slice.call(root.children), cut = kids.indexOf(p1top) + 1;
    var pg1 = el('div', { class: 'page', id: 'page-1' }, kids.slice(0, cut)), pg2 = el('div', { class: 'page', id: 'page-2' }, kids.slice(cut)), pg3 = el('div', { class: 'page', id: 'page-3' }, [p3]), pg4 = el('div', { class: 'page', id: 'page-4' }, [p4]);
    var tabs = el('div', { class: 'pagetabs', role: 'tablist' });
    [['Substance', pg1], ['Tactics & Gear', pg2], ['Identity', pg3], ['Exterior', pg4]].forEach(function (t, i) {
      var b = el('button', { type: 'button', class: 'btn pagetab', role: 'tab', text: t[0] });
      b.addEventListener('click', function () { showPage(i); });
      tabs.appendChild(b);
    });
    function showPage(i) {
      pg1.hidden = i !== 0; pg2.hidden = i !== 1; pg3.hidden = i !== 2; pg4.hidden = i !== 3;
      Array.prototype.forEach.call(tabs.children, function (b, j) { b.classList.toggle('primary', j === i); b.setAttribute('aria-selected', j === i ? 'true' : 'false'); });
    }
    root.textContent = ''; root.appendChild(tabs); root.appendChild(pg1); root.appendChild(pg2); root.appendChild(pg3); root.appendChild(pg4); showPage(0);
    refresh();
  }

  // ---------- storage ----------
  var loadedId = null, loadedRevision = null, clean = '', busy = false, timer = null;
  var $ = function (id) { return document.getElementById(id); };
  function snap() { return JSON.stringify(state); }
  function dirty() { return clean !== snap(); }
  function setStatus(msg, err) { var s = $('io-status'); s.textContent = msg; s.className = err ? 'err' : ''; }
  function setClean(s) { clean = s || snap(); $('edit-status').textContent = 'No unsaved changes'; try { localStorage.removeItem(RECOVERY); } catch (e) {} }
  function changed() {
    if (!clean) return; $('edit-status').textContent = dirty() ? 'Unsaved changes' : 'No unsaved changes';
    clearTimeout(timer); timer = setTimeout(function () { if (!dirty()) return; try { localStorage.setItem(RECOVERY, JSON.stringify({ data: state, id: loadedId, revision: loadedRevision })); } catch (e) { $('edit-status').textContent = 'Unsaved changes (no recovery storage). Export JSON.'; } }, 250);
  }
  function mayReplace() { return !dirty() || window.confirm('Replace unsaved changes? Export JSON first if you need a backup.'); }
  window.addEventListener('beforeunload', function (e) { if (dirty()) { e.preventDefault(); e.returnValue = ''; } });
  function slug(id) { return String(id || '').trim().toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, ''); }
  function apiUrl() { return window.HUNTER_API_BASE ? window.HUNTER_API_BASE.replace(/\/$/, '') + '/hunter-character' : ''; }

  var action = '';
  function openModal(a) {
    action = a; $('modal-title').textContent = a === 'load' ? 'Load Character' : 'Save Character';
    var cloud = $('m-cloud'); cloud.textContent = a === 'load' ? '\u2601 From Cloud' : '\u2601 To Cloud';
    cloud.disabled = !apiUrl(); cloud.title = apiUrl() ? '' : 'Cloud save is not set up yet';
    $('m-json').textContent = a === 'load' ? '\u25A3 From JSON' : '\u25A3 To JSON';
    $('modal').classList.add('on'); (apiUrl() ? cloud : $('m-json')).focus();
  }
  function closeModal() { $('modal').classList.remove('on'); }
  function exportJSON() {
    var nm = (state.header.name || 'hunter').replace(/\s+/g, '_').replace(/[^a-zA-Z0-9_]/g, '') || 'hunter';
    var a = el('a', { href: URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })), download: nm + '_hunter.json' });
    document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(a.href);
  }
  async function saveCloud(id) {
    if (busy) return; busy = true; setStatus('Saving...');
    try {
      var sent = snap(), exp = slug(id) === loadedId ? loadedRevision : null;
      var r = await fetch(apiUrl(), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: id, data: state, expectedRevision: exp }) });
      var j = await r.json().catch(function () { return {}; });
      if (!r.ok) throw new Error(j.error || 'Server error ' + r.status);
      loadedId = j.id || slug(id); loadedRevision = j.revision; setClean(sent); setStatus('Saved "' + loadedId + '" at ' + new Date().toLocaleTimeString());
    } catch (e) { setStatus('Save failed: ' + e.message, true); } finally { busy = false; changed(); }
  }
  async function loadCloud(id) {
    if (busy || !mayReplace()) return; busy = true; setStatus('Loading...');
    try {
      var r = await fetch(apiUrl() + '?id=' + encodeURIComponent(id));
      if (r.status === 404) { setStatus('No save found for "' + id + '"', true); return; }
      var j = await r.json().catch(function () { return {}; });
      if (!r.ok) throw new Error(j.error || 'Server error ' + r.status);
      state = validate(j.data); build(); loadedId = j.id || slug(id); loadedRevision = j.revision; setClean(); setStatus('Loaded "' + loadedId + '"');
    } catch (e) { setStatus('Load failed: ' + e.message, true); } finally { busy = false; }
  }
  $('btn-load').addEventListener('click', function () { openModal('load'); });
  $('btn-save').addEventListener('click', function () { openModal('save'); });
  $('btn-new').addEventListener('click', function () { if (!mayReplace()) return; state = blank(); build(); loadedId = null; loadedRevision = null; setClean(); setStatus(''); });
  $('m-cancel').addEventListener('click', closeModal);
  $('modal').addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); });
  $('m-json').addEventListener('click', function () { var a = action; closeModal(); if (a === 'load') $('importFile').click(); else exportJSON(); });
  $('m-cloud').addEventListener('click', function () {
    var a = action; closeModal(); var id = window.prompt('Character ID:'); if (!id || !id.trim()) return;
    if (a === 'load') loadCloud(id.trim()); else saveCloud(id.trim());
  });
  $('importFile').addEventListener('change', function (e) {
    var f = e.target.files[0]; if (!f) return; var rd = new FileReader();
    rd.onload = function (ev) {
      try { var s = validate(JSON.parse(ev.target.result)); if (!mayReplace()) return; state = s; build(); loadedId = null; loadedRevision = null; clean = ''; clean = JSON.stringify(blank()); changed(); setStatus('JSON loaded. Save to cloud or keep a JSON backup.'); }
      catch (err) { window.alert('Import failed: ' + err.message + '. Current character was kept.'); }
    };
    rd.readAsText(f); e.target.value = '';
  });

  // ---------- start ----------
  state = blank();
  try { var rec = JSON.parse(localStorage.getItem(RECOVERY) || 'null'); if (rec && rec.data) { state = validate(rec.data); loadedId = rec.id || null; loadedRevision = rec.revision || null; build(); clean = JSON.stringify(blank()); changed(); setStatus('Recovery draft restored. Check it, then save or export JSON.'); } else build(); }
  catch (e) { state = blank(); build(); }
  if (!clean) setClean();
  window.__hunterSheet = { get: function () { return state; }, validate: validate, blank: blank };
})();
