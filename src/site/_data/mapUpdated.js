// When the Rome map last changed.
//
// Read from git: the newest commit that touched the map's data or its viewer,
// so the date printed on the map page cannot drift from the map itself. In a
// checkout without history (a shallow CI clone) it falls back to the newest
// file mtime; deploy-pages.yml fetches full history so the real date is used.
const { execFileSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "../../..");
const WATCHED = [
  "src/site/_data/romePins.json",
  "src/site/map.njk",
  "src/site/styles/map.scss",
  "src/site/scripts/rome-map.js",
  "src/site/scripts/rome-overlays.js",
  "src/site/scripts/rome-neighbourhoods.js",
  "src/site/scripts/data",
];

function ddMMyy(value) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(value || ""));
  if (!m) return "";
  return m[3] + "/" + m[2] + "/" + m[1].slice(2);
}

function newestMtime(target) {
  let newest = 0;
  let stat;
  try {
    stat = fs.statSync(path.join(ROOT, target));
  } catch (e) {
    return 0;
  }
  if (stat.isDirectory()) {
    fs.readdirSync(path.join(ROOT, target)).forEach(function (entry) {
      newest = Math.max(newest, newestMtime(path.join(target, entry)));
    });
    return newest;
  }
  return stat.mtimeMs;
}

module.exports = function () {
  try {
    const out = execFileSync(
      "git",
      ["log", "-1", "--format=%cs", "--"].concat(WATCHED),
      { cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }
    ).trim();
    if (ddMMyy(out)) return ddMMyy(out);
  } catch (e) {}
  let newest = 0;
  WATCHED.forEach(function (target) {
    newest = Math.max(newest, newestMtime(target));
  });
  return ddMMyy(new Date(newest || Date.now()).toISOString());
};
