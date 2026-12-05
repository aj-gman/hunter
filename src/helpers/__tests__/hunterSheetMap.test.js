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
