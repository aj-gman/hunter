/**
 * Raw Advanced JSON Canvas data, keyed by published permalink.
 *
 * Files live in src/canvas-data/ and mirror the site path:
 *   src/canvas-data/rules/combat.canvas.json  ->  /rules/combat.canvas/
 *
 * A published .canvas is HTML by the time it reaches the repo (the Digital
 * Garden plugin compiles it in Obsidian and drops the style attributes), so
 * this folder is the only place the site can read them from. Canvases with no
 * file here render exactly as before: the plugin's own HTML, unstyled.
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..", "..", "canvas-data");

function walk(dir, prefix, out) {
  let entries;
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch (e) {
    return out;
  }
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full, `${prefix}${entry.name}/`, out);
    } else if (entry.name.endsWith(".json")) {
      const key = `/${prefix}${entry.name.replace(/\.json$/, "")}/`;
      try {
        // Escape "</" so the JSON can sit inside a <script> tag safely.
        out[key] = fs.readFileSync(full, "utf8").replace(/<\//g, "<\\/");
      } catch (e) {
        console.warn(`[canvas-data] could not read ${full}: ${e.message}`);
      }
    }
  }
  return out;
}

module.exports = () => walk(ROOT, "", {});
