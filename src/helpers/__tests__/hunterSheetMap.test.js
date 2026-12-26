import { describe, it, expect } from "vitest";
import fs from "node:fs";
import health from "../../site/scripts/hunter-health.js";

const read = (p) => fs.readFileSync(new URL("../../../" + p, import.meta.url), "utf8");
const sheet = read("src/site/scripts/hunter-sheet.js");
const map = read("src/site/scripts/rome-map.js");
const pins = JSON.parse(read("src/site/_data/romePins.json"));

describe("Safehouse map link", () => {
  it("points at a pin that exists in romePins.json, or is empty while there is no safehouse", () => {
    const m = /var SAFEHOUSE_MAP_PIN = '([^']*)'/.exec(sheet);
    expect(m).toBeTruthy();
    if (!m[1]) return; // empty constant: the button is inactive and there is no pin to check
    expect(pins.pins.some((p) => p.name === m[1])).toBe(true);
  });
  it("map reads ?pin= outside edit mode and opens the popup", () => {
    expect(map).toMatch(/pin=\(\[\^&\]\*\)/);
    expect(map).toMatch(/focusMarker\.openPopup\(\)/);
  });
});

describe("help buttons", () => {
  it.each(["ASPIRATIONS_URL", "CONDITIONS_URL", "TRADEMARKS_URL"])("%s is wired to a helpBtn", (n) => {
    expect(sheet).toMatch(new RegExp("helpBtn\\([^)]*" + n + "\\)"));
  });
  it("Conditions heading is no longer a link", () => {
    expect(sheet).not.toMatch(/el\('a', \{ href: SITE \+ '\/rules\/character-features\/conditions\/'/);
  });
});

describe("Notes panel removed", () => {
  it("has no Notes section or notes state", () => {
    expect(sheet).not.toMatch(/sec\('Notes'/);
    expect(sheet).not.toMatch(/state\.notes\b/);
  });
});

describe("Map of Rome button", () => {
  it("sits under Character sheet in the sidebar, mobile bar and Board", () => {
    const ft = read("src/plugins/dg-filetree/templates/filetree.njk");
    expect((ft.match(/href="\/map\/">Map of Rome/g) || []).length).toBe(2);
    expect(read("generate-board.js")).toMatch(/id="maplink"/);
  });
});

describe("Fixed cell and conspiracy links", () => {
  const permalink = (p) => {
    const m = /"permalink":"([^"]+)"/.exec(read(p));
    return m && m[1];
  };
  it("cell shows the Figbirds as a link to its page", () => {
    const m = /var CELL = \{ title: '([^']*)', url: '([^']*)' \}/.exec(sheet);
    expect(m).toBeTruthy();
    expect(m[1]).toBe("the Figbirds");
    expect(m[2]).toBe(permalink("src/site/notes/Core/Lore (Hunter)/Organizations/Cells/The Figbirds.md"));
  });
  it("conspiracy shows Hototogisu as a link to its page", () => {
    const m = /var CONSPIRACY = \{ title: '([^']*)', url: '([^']*)' \}/.exec(sheet);
    expect(m).toBeTruthy();
    expect(m[1]).toBe("Hototogisu");
    expect(m[2]).toBe(permalink("src/site/notes/Core/Lore (Hunter)/Organizations/Conspiracies/Hototogisu.md"));
  });
  it("keeps a 0-5 conspiracy status tracker on the conspiracy line", () => {
    expect(sheet).toMatch(/conspiracyDots: 0/);
    expect(sheet).toMatch(/s\.conspiracyDots = num\(d\.conspiracyDots, 0, 5\)/);
    expect(sheet).toMatch(/dots\(5, function \(\) \{ return state\.conspiracyDots; \}/);
  });
});

describe("Gear without Cost", () => {
  it("has no Cost field left in the sheet script", () => {
    expect(sheet).not.toMatch(/cost/i);
  });
  it("equipment Structure is computed as Size plus Durability, never typed", () => {
    expect(sheet).toMatch(/auto: \{ structure: function \(r\)/);
    expect(sheet).toMatch(/String\(sz \+ du\)/);
    expect(sheet).not.toMatch(/\['equipment', \{[^}]*structure/);
    expect(sheet).toMatch(/'name', 'durability', 'size', 'structure', 'notes'\], 'Item', 'cards eqcards', \{/);
  });
  it("equipment cards carry the compact card class and the tight wrapper", () => {
    expect(sheet).toMatch(/eqTable\.className = 'tbl-wrap eqwrap'/);
    const css = read("src/site/styles/hunter-sheet.scss");
    expect(css).toMatch(/table\.t\.cards\.eqcards tr\{[^}]*gap:1px 6px[^}]*padding:3px 4px[^}]*margin-bottom:4px\}/);
    expect(css).toMatch(/\.eqwrap \.addrow\{margin-top:4px/);
  });
  it("puts Durability and Size together with Structure after them, and Notes as a growing box", () => {
    expect(sheet).toMatch(/\['Name', 'Durability', 'Size', 'Structure', 'Notes'\]/);
    expect(sheet).toMatch(/wide: \{ notes: true \}/);
    expect(sheet).toMatch(/area: \{ notes: \{ rows: 3 \} \}/);
    expect(sheet).toMatch(/function growArea\(i\)/);
    expect(sheet).toMatch(/i\.style\.height = i\.scrollHeight \+ 2 \+ 'px'/);
    expect(read("src/site/styles/hunter-sheet.scss")).toMatch(/table\.t\.cards\.eqcards textarea\{min-height:48px;resize:vertical\}/);
  });
  it("keeps no Availability field on equipment", () => {
    expect(sheet).not.toMatch(/Availability/i);
    expect(sheet).not.toMatch(/'name', 'durability',[^\]]*'availability'/i);
  });
  it("Durability label links to the durability rules page", () => {
    const m = /var DURABILITY_URL = SITE \+ '([^']*)'/.exec(sheet);
    expect(m).toBeTruthy();
    const p = /"permalink":"([^"]+)"/.exec(read("src/site/notes/Core/Systems/HTV/Durability.md"));
    expect(p).toBeTruthy();
    expect(m[1]).toBe(p[1]);
    expect(sheet).toMatch(/link: \{ durability: DURABILITY_URL \}/);
  });
  it("recomputes Structure while Size or Durability is typed", () => {
    expect(sheet).toMatch(/inp\.addEventListener\('input', paintAuto\)/);
  });
});

describe("Armor types", () => {
  const names = ["Reinforced clothing", "Kevlar vest", "Flak jacket", "Full riot gear", "Leather (hard)", "Chainmail", "Plate"];
  it("lists the seven armor types in one flat list, with no Modern or Archaic split", () => {
    expect(sheet).toMatch(/var ARMOR = \[/);
    names.forEach((n) => expect(sheet).toContain("['" + n + "'"));
    expect((sheet.match(/'\d\/\d', \d+, -?\d+, -?\d+\]/g) || []).length).toBe(7);
  });
  it("shows rating as ballistic/general and Strength as the minimum", () => {
    expect(sheet).toMatch(/\['Reinforced clothing', '0\/1', 1, 0, 0\]/);
    expect(sheet).toMatch(/\['Plate', '2\/4', 3, -2, -3\]/);
    expect(sheet).not.toMatch(/Availability/);
    expect(sheet).not.toMatch(/Coverage/);
    expect(sheet).toMatch(/'Rating', aRating, 'Rating: general \/ ballistic'/);
    expect(sheet).toMatch(/'Strength', aStr, 'Minimum Strength required'/);
    expect(sheet).toMatch(/Rating is general \/ ballistic\. Strength is the minimum required\./);
  });
  it("keeps the displayed Defense and Speed unlowered, marking the penalty beside them", () => {
    expect(sheet).toMatch(/defense: Math\.min\(a\.Dexterity, a\.Wits\) \+ sk\.Athletics\.dots, init:/);
    expect(sheet).toMatch(/speed: a\.Strength \+ a\.Dexterity \+ 5,/);
    expect(sheet).toMatch(/armorDefense: ar \? ar\[3\] : 0, armorSpeed: ar \? ar\[4\] : 0/);
  });
  it("drops Brawl and Weaponry by one while Strength is under the armor's minimum", () => {
    expect(sheet).toMatch(/function armorStrengthShort\(\)/);
    expect(sheet).toMatch(/if \(armorStrengthShort\(\)\) \{ vals\.brawl -= 1; vals\.weaponry -= 1; \}/);
  });
  it("marks each applied penalty as a small red superscript that opens the armor", () => {
    expect(sheet).toMatch(/function penMark\(kind\)/);
    expect(sheet).toMatch(/penSpeed\.hidden = !d\.armorSpeed/);
    expect(sheet).toMatch(/penDef\.hidden = !d\.armorDefense/);
    expect(sheet).toMatch(/penStr\.hidden = !n/);
    expect(sheet).toMatch(/function showArmor\(\) \{\s*showPage\(1\);/);
    expect(sheet).toMatch(/id: 'armor'/);
    expect(sheet).not.toMatch(/classList\.toggle\('pen'/);
  });
  it("saves only the chosen type and description", () => {
    expect(sheet).toMatch(/s\.armor = \{ type: str\(\(d\.armor \|\| \{\}\)\.type\), desc: str\(\(d\.armor \|\| \{\}\)\.desc\) \}/);
  });
});

describe("Weapon card", () => {
  const css = () => read("src/site/styles/hunter-sheet.scss");
  it("picks the type first, then the weapon from the rules list", () => {
    expect(sheet).toMatch(/var WEAPONS = \[/);
    expect(sheet).toMatch(/function weaponByName\(n\)/);
    expect(sheet).toMatch(/\['melee', 'Melee'\], \['ranged', 'Ranged'\]/);
    expect(sheet).toMatch(/class: 'wpick'/);
    expect(sheet).toMatch(/WEAPONS\.filter\(function \(w\) \{ return w\[0\] === r\.type; \}\)/);
    expect(sheet).toMatch(/\['__custom', 'Custom \/ typed'\]/);
  });
  it("keeps the rules list in one table, both types", () => {
    expect(sheet).toMatch(/\['ranged', 'Rifle', '4', '200\/400\/800', '5', '2', '-5', ''\]/);
    expect(sheet).toMatch(/\['melee', 'Fire Axe', '3', '', '', '3', '3', '9-again, two-handed'\]/);
    expect((sheet.match(/^    \['melee', '/gm) || []).length).toBe(18);
    expect((sheet.match(/^    \['ranged', '/gm) || []).length).toBe(16);
  });
  it("fills Range, Damage, Size and Strength from the chosen weapon, on one row", () => {
    expect(sheet).toMatch(/r\.pick = w\[1\]; r\.name = w\[1\]; r\.damage = w\[2\]; r\.range = w\[3\]; r\.clip = w\[4\]; r\.size = w\[5\]; r\.strength = w\[6\]/);
    expect(sheet).toMatch(/class: r\.type === 'ranged' \? 'w4' : 'w3'/);
    expect(css()).toMatch(/\.w4\{display:grid;grid-template-columns:minmax\(0,1\.3fr\) repeat\(3,minmax\(0,1fr\)\)/);
    expect(sheet).toMatch(/document\.createTextNode\('Range'\), el\('span', \{ class: 'unit', text: 'yards \/ meters' \}\)/);
  });
  it("shows a listed weapon's stats read-only so the card cannot drift from the rules", () => {
    expect(sheet).toMatch(/var listed = !!weaponByName\(r\.pick\)/);
    expect(sheet).toMatch(/if \(listed\) \{ i\.readOnly = true; i\.title = label \+ ': from the weapon list'; \}/);
    expect(sheet).toMatch(/if \(listed\) \{ dmg\.readOnly = true;/);
    expect(css()).toMatch(/table\.t\.cards input\[readonly\]\{color:#c6cec9;border-color:#2f3a36;cursor:default\}/);
  });
  it("keeps Clip, Ammo and Mags editable under the stats, then the fire buttons", () => {
    expect(sheet).toMatch(/field2\('Clip', clipInp\)/);
    expect(sheet).toMatch(/lab\('Ammo'\)/);
    expect(sheet).toMatch(/field2\('Mags', magsInp\)/);
    expect(sheet).toMatch(/class: 'w3 wammorow'/);
    expect(sheet).toMatch(/\[\['Single fire', 1\], \['Short burst', 3\], \['Medium burst', 10\], \['Long burst', 20\]\]/);
  });
  it("still turns an empty clip into a flashing RELOAD", () => {
    expect(sheet).toMatch(/cur\.textContent = out \? 'RELOAD' : 'Ammo ' \+ n/);
    expect(sheet).toMatch(/cur\.classList\.toggle\('empty', out\)/);
    expect(sheet).toMatch(/r\.ammo = String\(Math\.max\(0, n\)\)/);
  });
  it("spends one magazine on a reload, and does nothing at zero", () => {
    expect(sheet).toMatch(/var m = parseInt\(r\.mags, 10\);\s*if \(isNaN\(m\) \|\| m <= 0\) return;/);
    expect(sheet).toMatch(/r\.mags = String\(m - 1\);/);
    expect(sheet).toMatch(/magsInp\.value = r\.mags;/);
    expect(sheet).toMatch(/setAmmo\(clipMax\(\)\);/);
    expect(sheet).toMatch(/refill\.title = none \? 'No magazines left to load'/);
  });
  it("does not track ammo for a weapon whose clip is not a number", () => {
    expect(sheet).toMatch(/cur\.textContent = 'Ammo n\/a'/);
    expect(sheet).toMatch(/cur\.disabled = off; refill\.disabled = off/);
  });
  it("caps Mags at three", () => {
    expect(sheet).toMatch(/min: '0', max: '3', step: '1', 'aria-label': 'Mags'/);
    expect(sheet).toMatch(/if \(v !== '' && parseInt\(v, 10\) > 3\) \{ v = '3'; magsInp\.value = v; \}/);
  });
  it("keeps a hand-typed weapon as Custom, with a name field and every stat editable", () => {
    expect(sheet).toMatch(/if \(!listed\) tr\.appendChild\(wide\(\[field2\('Name'/);
    expect(sheet).toMatch(/r\.type = typeSel\.value;/);
    expect(sheet).toMatch(/r\.pick = '';/);
  });
  it("leaves melee with Damage, Size and Strength only, and notes on both types", () => {
    expect(sheet).toMatch(/if \(r\.type !== 'ranged'\) \{\s*tr\.appendChild\(wide\(\[stats\]\)\);/);
    expect(sheet).toMatch(/field2\('Notes', area/);
    expect(sheet).toMatch(/notes: ''/);
    expect(sheet).toMatch(/mags: ''/);
  });
  it("keeps Size with its concealability question mark", () => {
    expect(sheet).toMatch(/1: concealable in anything\. 2: concealable in a long coat\. 3 or more: not concealable\./);
    expect(sheet).toMatch(/class: 'qmark'/);
  });
  it("gives old weapon saves a type: N/A range and clip mean melee", () => {
    expect(sheet).toMatch(/w\.type = plain\(w\.range\) && plain\(w\.clip\) \? 'melee' : 'ranged'/);
  });
  it("keeps a weapon saved before the picker exactly as saved, flagged rather than mapped", () => {
    expect(sheet).toMatch(/if \(key === 'weapons' && !\('pick' in x\)\) o\.legacy = '1';/);
    expect(sheet).toMatch(/if \(w\.legacy\) \{ w\.pick = ''; return; \}/);
    expect(sheet).not.toMatch(/weaponByName\(w\.pick \|\| w\.name\)/);
  });
  it("marks a legacy weapon with a red glow and clears it once a weapon is picked", () => {
    expect(sheet).toMatch(/var tr = el\('tr', r\.legacy \? \{ class: 'wlegacy'/);
    expect(sheet).toMatch(/r\.legacy = '';/);
    expect(read("src/site/styles/hunter-sheet.scss")).toMatch(/table\.t\.cards tr\.wlegacy\{box-shadow:0 0 0 1px rgba\(181,82,74,\.6\)/);
  });
  it("keeps the fire block on the card's own width: 1x4 narrow, 2x2 wide", () => {
    expect(css()).toMatch(/\.wfireblock\{display:grid;grid-auto-flow:row;grid-template-columns:repeat\(4,auto\)/);
    expect(css()).toMatch(/@container \(min-width:400px\)\{\.wfireblock\{grid-auto-flow:column;grid-template-rows:repeat\(2,auto\)/);
  });
});


describe("Field labels", () => {
  const css = read("src/site/styles/hunter-sheet.scss");
  it("uses one label style everywhere: 11px, regular weight, sentence case, no tracking", () => {
    const block = /\.f,\n\.derived \.f,\n\.condtop \.derived \.f,\ntable\.t\.cards td::before,\ntable\.t\.cards \.clbl,\n\.armorline,[\s\S]*?\}/.exec(css);
    expect(block).toBeTruthy();
    const rule = block[0];
    expect(rule).toMatch(/font-size: 11px/);
    expect(rule).toMatch(/font-weight: 400/);
    expect(rule).toMatch(/letter-spacing: 0/);
    expect(rule).toMatch(/text-transform: none/);
    expect(rule).toMatch(/font-family: "EB Garamond"/);
  });
  it("leaves no uppercase transform or small-caps font on a label", () => {
    expect(css).not.toMatch(/\.armorline\{[^}]*text-transform:uppercase/);
    expect(css).not.toMatch(/^\.f\{[^}]*text-transform:uppercase/m);
    expect(css).not.toMatch(/table\.t\.cards (?:td::before|\.clbl)\{[^}]*"Marcellus SC"/);
    expect(css).not.toMatch(/\.vitrow \.beatgrp \.nm\{font:[^}]*Marcellus/);
  });
  it("keeps the three gear headings in caps", () => {
    expect(css).toMatch(/\.gcol>h3\{text-transform:uppercase\}/);
  });
  it("keeps the armor values at their own size", () => {
    expect(css).toMatch(/\.armorline b \{ font: 400 15px\/1\.3 "EB Garamond"/);
  });
  it("names the three gear columns Weapons, Armor and Equipment", () => {
    expect(sheet).toMatch(/el\('h3', \{ text: 'Weapons' \}\)/);
    expect(sheet).toMatch(/el\('h3', \{ text: 'Armor' \}\)/);
    expect(sheet).toMatch(/el\('h3', \{ text: 'Equipment' \}\)/);
  });
});

describe("Health track", () => {
  const css = read("src/site/styles/hunter-sheet.scss");
  it("renders the health marks and keeps the edit button beside the heading", () => {
    expect(sheet).toMatch(/var GLYPH = \['', '\/', 'X', '#'\]/);
    expect(sheet).toContain("[el('h3', { text: 'Health' }), hpen, editHealth]");
    expect(sheet).toContain("[hb, el('div', { class: 'hdmg' }, [damageBtn, healBtn]), hflag]");
    expect(sheet).toContain("hb.appendChild(el('span', { class: 'box s'");
  });
  it("packs visible damage to the left with the highest severity first", () => {
    const boxes = [1, 0, 3, 2, 1];
    expect(health.ordered(boxes, 4)).toEqual([3, 2, 1, 0, 1]);
    expect(health.ordered(boxes, 7)).toEqual([3, 2, 1, 1, 0, 0, 0]);
    expect(boxes).toEqual([1, 0, 3, 2, 1]);
  });
  it("applies the old overwrite and overflow rules for each point in a batch", () => {
    expect(health.damage([], 4, 1, 10)).toEqual([1, 1, 1, 1]);
    expect(health.damage([1, 1], 4, 2, 3)).toEqual([2, 2, 2, 0]);
    expect(health.damage([2, 2, 2, 2], 4, 2, 2)).toEqual([3, 3, 2, 2]);
    expect(health.damage([0, 1, 2, 2], 4, 3, 1)).toEqual([3, 2, 1, 0]);
    expect(health.damage([0, 1, 2, 2], 4, 3, 3)).toEqual([3, 3, 3, 0]);
    expect(health.damage([3, 3, 3, 3], 4, 3, 10)).toEqual([3, 3, 3, 3]);
  });
  it("heals right to left with the full elapsed time counted separately for each type", () => {
    const boxes = [3, 2, 1, 1, 0];
    const twoDays = 2 * 24 * 60;
    const oneWeek = 7 * 24 * 60;
    expect(health.heal([1, 1, 1, 1, 0], 5, 45)).toEqual({ boxes: [1, 0, 0, 0, 0], cleared: 3 });
    expect(health.heal(boxes, 5, NaN)).toEqual({ boxes, cleared: 0 });
    expect(health.heal(boxes, 5, 14)).toEqual({ boxes, cleared: 0 });
    expect(health.heal(boxes, 5, 15)).toEqual({ boxes: [3, 2, 1, 0, 0], cleared: 1 });
    expect(health.heal(boxes, 5, twoDays - 1)).toEqual({ boxes: [3, 2, 0, 0, 0], cleared: 2 });
    expect(health.heal(boxes, 5, twoDays)).toEqual({ boxes: [3, 0, 0, 0, 0], cleared: 3 });
    expect(health.heal([3, 2, 2, 2, 1, 1], 6, 2 * twoDays)).toEqual({ boxes: [3, 2, 0, 0, 0, 0], cleared: 4 });
    expect(health.heal([3], 1, oneWeek - 1)).toEqual({ boxes: [3], cleared: 0 });
    expect(health.heal(boxes, 5, oneWeek)).toEqual({ boxes: [0, 0, 0, 0, 0], cleared: 4 });
    expect(health.heal([1, 0, 1], 2, 100)).toEqual({ boxes: [0, 0, 1], cleared: 1 });
  });
  it("puts the wound penalty on the last three boxes", () => {
    expect(sheet).toMatch(/var pen = h\[n - 1\] \? 3 : \(h\[n - 2\] \? 2 : \(h\[n - 3\] \? 1 : 0\)\)/);
    expect(sheet).toMatch(/Wound penalty -' \+ st\.pen/);
  });
  it("flags unconscious, bleeding out and dead from the last box", () => {
    expect(sheet).toMatch(/if \(last === 3\) flags\.push\('Dead'\);/);
    expect(sheet).toMatch(/else if \(last === 2\) flags\.push\('Bleeding out', 'Unconscious'\);/);
    expect(sheet).toMatch(/else if \(last === 1\) flags\.push\('Unconscious'\);/);
  });
  it("pulses the wound penalty in red and holds it still under reduced motion", () => {
    expect(sheet).toMatch(/hpen\.className = st\.pen \? 'hpen on' : 'hpen'/);
    expect(css).toMatch(/\.hpen\.on\{color:#e08b83;animation:penpulse 1\.6s ease-in-out infinite\}/);
    expect(css).toMatch(/@media \(prefers-reduced-motion:reduce\)\{\.hpen\.on\{animation:none;color:#e08b83\}\}/);
  });
  it("prints the marks in black with the damage buttons hidden", () => {
    expect(css).toMatch(/@media print\{\.hdmg,\.hedit,\.health-dialog\{display:none\}/);
    expect(css).toMatch(/\.box\{color:#000;border-color:#000\}/);
  });
  it("keeps saved health values on load", () => {
    expect(sheet).toMatch(/if \(Array\.isArray\(d\.health\)\) s\.health = d\.health\.slice\(0, 30\)\.map\(function \(v\) \{ return num\(v, 0, 3\); \}\);/);
  });
});
