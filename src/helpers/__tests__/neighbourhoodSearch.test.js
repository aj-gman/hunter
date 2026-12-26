import { describe, it, expect } from "vitest";
import fs from "node:fs";
import search from "../../site/scripts/rome-neighbourhoods.js";

const read = (p) => fs.readFileSync(new URL("../../../" + p, import.meta.url), "utf8");
const raw = JSON.parse(read("src/site/scripts/data/rioni-quartieri.json"));
const items = raw.map((d) => {
  const p = search.prepare(d.n);
  return { name: d.n, type: d.t === "r" ? "Rione" : "Quartiere", code: d.c, bbox: d.b, rings: d.rings, key: p.key, at: p.at };
});

describe("rioni and quartieri data", () => {
  it("carries the city's 22 rioni and 332 quartieri", () => {
    expect(raw.filter((d) => d.t === "r")).toHaveLength(22);
    expect(raw.filter((d) => d.t === "q")).toHaveLength(332);
  });
  it("has a code, a bounding box and at least one closed ring for every entry", () => {
    raw.forEach((d) => {
      expect(typeof d.n).toBe("string");
      expect(d.n.length).toBeGreaterThan(1);
      expect(d.c).toMatch(/^(R|QU)\./);
      expect(d.b).toHaveLength(4);
      expect(d.rings.length).toBeGreaterThan(0);
      d.rings.forEach((ring) => {
        expect(ring.length).toBeGreaterThan(3);
        expect(ring[0]).toEqual(ring[ring.length - 1]);
        ring.forEach(([lat, lng]) => {
          expect(lat).toBeGreaterThan(41.6);
          expect(lat).toBeLessThan(42.1);
          expect(lng).toBeGreaterThan(12.2);
          expect(lng).toBeLessThan(12.9);
        });
      });
    });
  });
});

describe("matching", () => {
  it("finds Trastevere for 'tras' and puts names that start with the query first", () => {
    const { list, total } = search.match(items, "tras");
    expect(total).toBeGreaterThan(0);
    expect(list[0].item.name).toBe("Trastevere");
    const keys = list.map((h) => h.item.key);
    const firstInside = keys.findIndex((k) => !k.startsWith("tras"));
    if (firstInside > -1) expect(keys.slice(firstInside).every((k) => !k.startsWith("tras"))).toBe(true);
  });
  it("ignores case, accents, apostrophes and spaces", () => {
    const has = (q, name) => search.match(items, q).list.some((h) => h.item.name === name);
    expect(has("SANT'EUSTACHIO", "Sant'Eustachio")).toBe(true);
    expect(has("santeustachio", "Sant'Eustachio")).toBe(true);
    expect(has("cinecitta", "Cinecitta' Est")).toBe(true);
    expect(has("tor de cenci", "Tor de' Cenci")).toBe(true);
  });
  it("returns nothing for an empty query", () => {
    expect(search.match(items, "   ")).toEqual({ list: [], total: 0 });
  });
});

describe("bold fragment", () => {
  it("wraps only the typed letters, keeping the original casing and punctuation", () => {
    const item = items.find((i) => i.name === "Trastevere");
    expect(search.boldMatch(item, "tras")).toBe("<strong>Tras</strong>tevere");
    const eust = items.find((i) => i.name === "Sant'Eustachio");
    expect(search.boldMatch(eust, "eust")).toBe("Sant&#39;<strong>Eust</strong>achio");
  });
  it("escapes the name", () => {
    expect(search.boldMatch({ name: "<b>x</b>", key: "bx", at: [1, 4] }, "b")).toContain("&lt;");
  });
});

describe("map wiring", () => {
  it("loads the search after the overlays, on the map page only", () => {
    const njk = read("src/site/map.njk");
    expect(njk.indexOf("rome-overlays.js")).toBeLessThan(njk.indexOf("rome-neighbourhoods.js"));
  });
  it("draws the border as a white line over the green stroke, with a shifted glow", () => {
    const js = read("src/site/scripts/rome-neighbourhoods.js");
    expect(js).toMatch(/var STROKE = "#3F5A53"/);
    expect(js).toMatch(/color: "#ffffff", weight: 2\.4/);
    expect(js).toMatch(/nb-glow/);
  });
});
