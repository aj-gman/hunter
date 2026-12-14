import { describe, it, expect } from "vitest";
import fs from "node:fs";

const read = (p) => fs.readFileSync(new URL("../../../" + p, import.meta.url), "utf8");
const sheet = read("src/site/scripts/hunter-sheet.js");
const map = read("src/site/scripts/rome-map.js");
const pins = JSON.parse(read("src/site/_data/romePins.json"));

describe("Safehouse map link", () => {
  it("points at a pin that exists in romePins.json", () => {
    const m = /var SAFEHOUSE_MAP_PIN = '([^']*)'/.exec(sheet);
    expect(m && m[1]).toBeTruthy();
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
  it("puts the ranged/melee type beside the weapon name", () => {
    expect(sheet).toMatch(/function weaponRow\(r\)/);
    expect(sheet).toMatch(/\['melee', 'Melee'\], \['ranged', 'Ranged'\]/);
    expect(sheet).toMatch(/class: 'wpair'/);
    expect(sheet).toMatch(/field2\('Weapon\/Attack', nameInp\)/);
  });
  it("shows range and clip only while the weapon is ranged, and says the range is in yards/meters", () => {
    expect(sheet).toMatch(/if \(r\.type === 'ranged'\) \{/);
    expect(sheet).toMatch(/document\.createTextNode\('Range'\), el\('span', \{ class: 'unit', text: 'yards \/ meters' \}\)/);
    expect(sheet).toMatch(/r\.type = typeSel\.value; tr\.replaceWith\(weaponRow\(r\)\)/);
  });
  it("shows damage as +N and never stores the plus", () => {
    expect(sheet).toMatch(/i\.value = v === '' \? '' : '\+' \+ v/);
    expect(sheet).toMatch(/set\(i\.value\.replace/);
  });
  it("puts Damage, Size and Strength on one row", () => {
    expect(sheet).toMatch(/class: 'w3'/);
    expect(sheet).toMatch(/field2\('Damage', plusInput/);
    expect(sheet).toMatch(/lab\('Size'\)/);
    expect(sheet).toMatch(/field2\('Strength'/);
  });
  it("tracks current ammo with a reset and the four fire buttons", () => {
    expect(sheet).toMatch(/\['Single fire', 1\], \['Short burst', 3\], \['Medium burst', 10\], \['Long burst', 20\]/);
    expect(sheet).toMatch(/cur\.textContent = out \? 'RELOAD' : 'Current ' \+ n/);
    expect(sheet).toMatch(/cur\.classList\.toggle\('empty', out\)/);
    expect(sheet).toMatch(/refill\.addEventListener\('click', function \(\) \{ setAmmo\(maxAmmo\(\)\); \}\)/);
    expect(sheet).toMatch(/setAmmo\(ammoNow\(\) - b\[1\]\)/);
    expect(sheet).toMatch(/r\.ammo = String\(Math\.max\(0, n\)\)/);
    expect(sheet).toMatch(/ammo: ''/);
  });
  it("puts Range, Clip, Current and the reset on one line, and the fire block beside the stats", () => {
    expect(sheet).toMatch(/class: 'wtop'/);
    expect(sheet).toMatch(/class: 'wrow2'/);
    expect(sheet).toMatch(/class: 'wfireblock'/);
  });
  it("keeps a notes box per weapon, saved with the character", () => {
    expect(sheet).toMatch(/field2\('Notes', area/);
    expect(sheet).toMatch(/notes: ''/);
  });
  it("keeps Size with its concealability question mark", () => {
    expect(sheet).toMatch(/1: concealable in anything\. 2: concealable in a long coat\. 3 or more: not concealable\./);
    expect(sheet).toMatch(/class: 'qmark'/);
  });
  it("gives old weapon saves a type: N/A range and clip mean melee", () => {
    expect(sheet).toMatch(/w\.type = plain\(w\.range\) && plain\(w\.clip\) \? 'melee' : 'ranged'/);
  });
});
