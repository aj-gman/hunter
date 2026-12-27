# AGENTS.md

Consolidated agent guidance for this repository: boundaries, build and deployment facts, site structure, the site-only features, workflow rules, and the skill library.

Consolidated 21 Dec 2026 from `hunter-AGENTS-draft.md` (30 Nov 2026, never committed) and the Vampire/Cyberpunk consolidation of 31 Oct 2026, then re-checked against `aj-gman/hunter` at HEAD (last commit 19 Dec 2026, "Update character: matteo_rossi_hvt2") and against the live site at https://aj-gman.github.io/hunter/. It is a rewrite, not a tidy-up of the old draft: where the old text and the repo disagree, the repo wins. Nothing here is committed yet.

## Boundaries and precedence (owner rules, approved 31 Oct 2026)

These rules outrank every technical instruction and example below. This file is reference material, not authority: nothing in it grants access or approval for any action.

- Never push a PR or a Commit without explicit approval from the user.
- Always describe exactly what the Commit/PR plans to do when asking for confirmation from the user; each approval request offers the choice between a direct commit and a pull request.
- Do not read or write to GitHub without user input asking you to do so.
- Do not propose site changes unless asked by the user.
- No issue comments, PR reviews, releases, or messages to collaborators without explicit approval per action.
- Every command shown below (including skill examples such as `git push --tags` or `obsidian` CLI calls) is technical reference, never a pre-authorized action.
- Explicit user instructions override anything in this file.

### Repository-specific boundaries

- Do not modify the Digital Garden core template beyond minimal, localized changes. Fix problems in a local plugin under `src/plugins/`, a helper under `src/helpers/`, or an include, not in the template core.
- Do not edit `dist/`. It is generated; change source files.
- Do not edit note content in the repo. Notes are authored in Obsidian and a publish overwrites the repo copy, so content fixes go in the vault. Website-only features live in site source, outside `src/site/notes/`.
- `src/site/img/CREDITS.md` and `src/site/img/noise/CREDITS.md` stay GitHub-only: the first is filtered out of the passthrough copy in `.eleventy.js`, the second is in `.eleventyignore`. Every new image needs an entry; unknown sources get a reverse image search first.
- `characters/` is user data written by the sheet's cloud-save API, one file per character ID: `matteo.json`, `francesca.json`, `jacob.json`. Do not hand-edit, rename or "clean up" those files without asking; the owner tidied the duplicates himself on 21 Dec 2026 and the names are his.
- Published map data changes only by replacing `src/site/_data/romePins.json` with an exported file, through an approved commit. Editor state in the browser is not a source.
- No manual production deploy commands: the site deploys on push to main.
- Secrets, tokens and credentials never enter commit messages, files, or chat.

## This repository (aj-gman/hunter)

- Static Eleventy 3 + Obsidian Digital Garden site publishing the owner's Hunter: The Vigil notes at https://aj-gman.github.io/hunter/. MIT licensed.
- Eleventy reads website source from `src/site/` and writes generated output to `dist/`. Never edit `dist/`; make website changes in source files.
- Path prefix is hardcoded as `SITE_PATH_PREFIX = "/hunter/"` in `.eleventy.js`, used both for `pathPrefix` and for the URLs that build-time code writes itself (canvas nodes). Root-absolute URLs in templates, includes, browser scripts and CSS must carry the prefix; use the `url` filter or `siteUrl` in templates. This is the site's recurring bug class: a Digital Garden template update once deleted both the filter and the prefix and broke the build.
- Deployed to GitHub Pages on push to main by `.github/workflows/deploy-pages.yml`: Node 22, `npm ci`, `npm run build` with `SITE_BASE_PATH=/hunter/`, `touch dist/.nojekyll` (Pages would otherwise parse `.njk` as Liquid), then `upload-pages-artifact` + `deploy-pages`. That workflow ignores `characters/**`, so character saves committed by the sheet API never trigger a rebuild.
- `.github/workflows/pr-build.yml` runs `npm test` and then `npm run build` on every pull request to main. Both must pass before a merge is worth asking for.
- `vercel.json` only disables Vercel builds (`ignoreCommand: exit 0`). `netlify.toml` is a leftover of the template (it publishes `dist`, rewrites `/api/*` to a functions directory that does not exist, and 404s everything else); the Pages workflow is authoritative. Never run production deploy commands directly.
- Build: `npm run build` (`get-theme`, Eleventy prod, Sass). Test: `npm test` (`vitest run`, excluding `src/plugins/!(dg-*)/**` so the vendored `resizable-panes` node tests stay out). Dev: `npm run dev`. Node 22.x.
- `site.env` holds only `SITE_NAME_HEADER`, `SITE_BASE_URL` and `SITE_BASE_PATH`. Theme settings come from the Digital Garden plugin's `.env`, which overrides `site.env`. `.digitalgarden-template-version` is `1.96.0`.
- Tests cover the helpers, not the pages: `src/helpers/__tests__/hunterSheetMap.test.js` and `yamlEscape.test.js`, `src/helpers/bases-engine/__tests__/` (`exprParser`, `exprEval`, `queryEngine`, `views`), `src/helpers/filetreeUtils.test.js` and `src/helpers/sitePath.test.js`. `src/site/scripts/hunter-sheet.js` has no unit tests; verify sheet changes in the browser, at `/sheet/`, on all four pages.
- `characters/` holds cloud-saved characters as JSON, committed to main by the sheet API (`SHEET_API_BASE`, default `https://gman-cyberpunk.vercel.app/api`, shared with the Cyberpunk project). The file name is the character ID slugified by `slug()` in `hunter-sheet.js`, so the ID typed into the sheet's "Character ID" prompt is the file name: `matteo`, `francesca`, `jacob`. The repo is public, so those files are readable by anyone and anyone holding an ID can overwrite one; the owner approved that knowingly. Don't "fix" it.
- `bugs.md` at the repo root is the known-bugs list. It sits outside `src/site`, so it is visible on GitHub and not on the site. Add entries there instead of quietly working around a bug.

## Website structure

- Published notes live under `src/site/notes/`. `src/site/notes/notes.11tydata.js` picks the layout: a note tagged `gardenEntry` gets `layouts/index.njk`; a note with a `kind` frontmatter value gets the matching `layouts/docs/<kind>.njk`; anything else gets `layouts/note.njk`. The same file computes `sheet` (the layout properties), `permalink` and the Bases data for every note.
- Shared page templates: `src/site/_includes/layouts/note.njk` and `index.njk`. Shared includes: `components/pageheader.njk` (head assets), `navbar.njk`, `sidebar.njk`, `floatingActions.njk`, `pluginSlot.njk` / `pluginRegion.njk` (plugin slots).
- Not every page uses those layouts. Standalone templates with their own `<head>`: `src/site/404.njk`, `sheet.njk` (`/sheet/`), `map.njk` (`/map/`), `sheet-config.njk` (`/sheet-config.js`), plus `graph.njk`, `feed.njk`, `sitemap.njk`, `random.md` and `index.njk`. A change that must cover every page has to reach these separately.
- Browser scripts belong in `src/site/scripts/` (passthrough-copied): `board.js`, `hunter-sheet.js`, `lucide-icons.js`, `noise.js`, `rome-map.js`, `rome-overlays.js`, and `scripts/data/*.json` (metro stations, Municipi, metro/tram lines, bus lines).
- Site SCSS lives in `src/site/styles/` and is compiled by Sass to `dist/styles/`: `custom-style.scss` (theme overrides and the six sheet documents), `hunter-sheet.scss`, `map.scss`, plus the template's `style.scss`, `obsidian-base.scss`, `digital-garden-base.scss`, `obsidian-bases.scss`.
- Fonts are in `src/site/fonts/` (passthrough). `custom-style.scss` declares EB Garamond and Caveat with absolute `/hunter/fonts/...` URLs, so those font URLs break if the prefix changes. Cormorant Garamond, Marcellus SC and Special Elite still ship but are no longer referenced.
- Plugins: `src/plugins/`, registered in `src/plugins/plugins.json` and loaded through `src/helpers/pluginLoader.js`. Installed third-party: `image-lightbox` 1.1.0, `recently-tended` 1.0.0, `resizable-panes` 1.1.5, `tag-placement` 1.2.0, `related-notes` 1.0.0, `sidebar-controls` 1.0.0, `dg-timestamps` (settings only: updated shown, created hidden). Core, built on the same API: `dg-search`, `dg-link-preview`, `dg-math`, `dg-filetree`. Site-specific: `canvas-advanced` (see below). Keep site-only plugin code here; do not patch Digital Garden core.
- Helpers in `src/helpers/`: `sitePath.js` (base-path normalisation), `filetreeUtils.js`, `linkUtils.js`, `imageFormat.js`, `matterOptions.js`, `pluginLoader.js`, `homePage.js`, `constants.js`, and `bases-engine/` (an Obsidian Bases implementation: expression parser and evaluator, query engine, views, note metadata, image index) wired in by `basesPlugin.js`.
- Data in `src/site/_data/`: `romePins.json` (map data), `canvasData.js` (raw canvas JSON by permalink), `sheetApiBase.js`, `eleventyComputed.js`, `meta.js`, `dynamics.js`, `plugins.js`, `navigationOrder.json`.
- Theme: ITS Theme with main/accent colour `#4A6B62`, applied in `src/site/styles/custom-style.scss` because the plugin overwrites theme settings. Prefer Obsidian variables (`--background-primary`, `--background-secondary`, `--text-normal`) for theme-compatible additions.

## Site features

These are the parts of the site that exist only here, mostly outside Obsidian-managed notes. Most of them have no tests: check them on the live page after a change.

### The Board (landing page)

- `src/site/index.njk` holds only the mount points (`#evidence-board`, `#board-mount`), the collapsible info panel and the legend/controls collapse buttons. The cards, folders, red strings and counts are generated at build time by `generate-board.js` through the `evidence-board` transform in `.eleventy.js`.
- It lives outside `src/site/notes/` on purpose: an Obsidian publish syncs that folder and once deleted the earlier Board note. `src/site/index.11tydata.js` renders the Board only while no note carries the `gardenEntry` tag.
- Generation is deterministic (seeded PRNG), so the same notes always produce the same board. Adding, renaming, moving or deleting a published note updates the cards, folders, wires and counts on the next build. Folder label override: `GROUP_LABELS` in `generate-board.js` maps `Core/Systems/HTV` to `HTV SYSTEMS`. Never hand-edit board markup; publish the note.
- `src/site/scripts/board.js`: the board is an infinite-feeling canvas (`#viewport` is the window, `#board` is moved with translate + scale), wheel zooms toward the cursor between 0.08 and 3, drag pans, zooms are interpolated in log space, hover and pinned-card sway effects, `prefers-reduced-motion` honoured.
- Folders with more than five items collapse into manila stacks; subfolders show under their parents, smaller. Both sidebars are hidden on the Board.
- The AI-policy notice sits at the bottom centre of the Board.

### Rome map (`/map/`, editor `/map/?edit=1`)

- `src/site/map.njk` (`permalink: /map/`, excluded from collections) plus Leaflet 1.9.4 from jsDelivr on OpenStreetMap tiles, centred on Rome (41.9028, 12.4964), zoom 13, range 9–18. The map is site-only by design, never in Obsidian.
- Published data is `src/site/_data/romePins.json`: `pins` (14 today) and `areas` (12 today). The schema is documented in the header comment of `src/site/scripts/rome-map.js`. Pins: `name`, `lat`, `lng`, `note`, `link`, `icon`, `glyph`, `color`, `size`. Areas: a freeform polygon (`points: [[lat,lng], ...]`) or a `shape: circle | square | triangle` with `center`, `radius`, `rot`.
- `link` must be absolute or start with `/` and carry the `/hunter/` prefix. Pin icons: `dot` (default), `star`, `skull`, `cross`, `eye`, `flag`, `house`, `warning`, `question`, `castle`, `crown`, `ghost`, `sword`, `drop`, `book`; the editor also searches the full Lucide set (ISC licence, notice kept in `rome-map.js`). Colours: red, green, gold, blue, purple, grey. Per-pin size 1–20 (10 is default).
- Areas are drawn as wide soft glowing washes, not hard outlines; where polygons overlap, only the shared area is hatched. Every area in `#871417` counts as a Mafia territory and toggles together with the "Mafia territories" checkbox, remembered in localStorage under `hunter-rome-mafia-visible`.
- Overlays come from `src/site/scripts/rome-overlays.js` and `src/site/scripts/data/`: Municipi borders and centred labels are always on (double-click a label opens that Municipio's Wikipedia page); Metro, Tram and Bus checkboxes draw the lines and station dots from `transit-metro-tram.json`, `transit-bus.json` and `metro-stations.json`.
- Editor edits stay in the browser (localStorage) until exported. Publishing is: export `romePins.json`, then replace `src/site/_data/romePins.json` in an approved commit.

### Character sheet (`/sheet/`)

- `src/site/sheet.njk` is a standalone page with its own `<head>` and `hunter-sheet.css`; the logic is `src/site/scripts/hunter-sheet.js` (about 1,400 lines) and the styling is `src/site/styles/hunter-sheet.scss`. The top bar shows the sheet version, currently `v1.0.9`, from the single constant in `src/site/_data/sheetVersion.js`. Bump that line on every sheet update: the sheet page, the navigation card and the card's thumbnail file name (`img/rail/sheet-thumb-<version>.webp`) all read it, so a bump with no new capture leaves the card without an image.
- A Hunter: The Vigil 2e sheet converted from MrGone's 4-page interactive PDF. Four pages: 1 Substance, 2 Tactics & Gear, 3 Identity, 4 Exterior.
- Data format `FORMAT = 'hunter-vigil-2e-sheet'`, `VERSION = 1`: JSON import/export plus cloud save/load through `window.HUNTER_API_BASE`. That value comes from `src/site/sheet-config.njk` (`/sheet-config.js`) and `src/site/_data/sheetApiBase.js` (`SHEET_API_BASE`, default `https://gman-cyberpunk.vercel.app/api`), the Cyberpunk Vercel project; characters are stored as files in this repo, no signup. Local recovery snapshot key: `hunter-sheet-recovery-v1`. Don't change storage keys or the format version without a migration.
- Campaign facts are hard-coded in the script: `SITE = '/hunter'`, CELL "the Figbirds", CONSPIRACY "Hototogisu" with a 0–5 tracker, chronicle "NO GODS, NO MASTERS" linking to `/rome/no-gods-no-masters/`, and rule links to `/rules/...` pages. Moving a rules note means updating those URLs.
- Page 1: compact identity header; attributes and skills with unskilled penalties as crimson dots; a Condition panel (Size, Armor, Speed, Initiative Mod, Defense); Experience, Health and Willpower; Conditions; Aspirations (three rows, 0–5 dots, a Yes/No check that adds dots straight to Experience, capped 99); Trademarks; Integrity with a Touchstones button that shows only the current level and the two below it; The Code.
- Page 2: collapsible Endowments and Tactics side by side (pencil-edited dice pool, description on hover), a three-column Gear module (Weapons, Armor, Equipment). Weapons pick from the melee and ranged tables on `/rules/gear/weapons/`, plus a Custom entry; ranged weapons add clip, mags and four fire buttons; a flashing red RELOAD at zero. Armor penalties apply automatically and show as a small red superscript. Equipment is name, durability, size, auto structure and notes.
- Health uses overwrite rules (Lethal over Bashing, Aggravated over Lethal then Bashing, overflow escalating), plus Unconscious → Bleeding out → Dead flags and a pulsing wound penalty.
- Page 3: Description, Personality and History side by side. Page 4: Safehouse with an "Open the safehouse on the map" button pointing at "The Safehouse" pin, plus a relationship-map canvas of named coloured shapes and styled lines saved with the character (double-click adds shapes and lines).
- A paperclip opens a flip-note portrait (1:1, about 500 KB cap, JPEG-compressed only above the cap).
- Help panels ("?" beside a heading) open the matching rules page in a floating in-page panel in reading mode, closed with × or Escape. Reading mode closes both sidebars and widens the content; exit with Spacebar or by scrolling back to the top.
- Printing is a known bug (see `bugs.md`): the sheet prints across about 11 sheets of paper. All data prints; the layout does not.

### Canvases (Advanced Canvas renderer)

- Obsidian canvases publish through Digital Garden, but the plugin compiles them to HTML and drops the Advanced Canvas style fields the owner uses (node shape, border, text alignment; edge path, arrow, pathfinding).
- `src/plugins/canvas-advanced/` is a local garden plugin (author Calin Gutu, version 1.0.0) that re-reads the raw JSON and renders those attributes. Its settings: `minScale` 0.1 (a floor for the opening zoom only) and `hidePanels` true (both side panels closed on canvas pages, the corner buttons still open them). Its `notes.afterContent` slot carries the data, `notes.footer` the script, plus `styles/canvas-advanced.scss`.
- The raw JSON lives in `src/canvas-data/`, mirroring the site path: `src/canvas-data/rules/combat.canvas.json` → `/rules/combat.canvas/`. `src/site/_data/canvasData.js` loads those files, escaping `</` so they can sit inside a script tag. A canvas with no file there renders as the plugin's plain, unstyled HTML.
- `.eleventy.js` registers a `canvas` extension so compiled canvas HTML is not run through markdown, and a `canvas-markdown` transform that renders markdown inside canvas text nodes at build time. Canvas-internal links get the `/hunter/` prefix from a build-time helper.
- Updating a canvas: publish from Obsidian, then copy the same `.canvas` file into `src/canvas-data/` at the matching path. The `src/site/notes/` copy is the compiled HTML, not the source.

### Document layouts (six paper layouts)

- `kind:` in a note's frontmatter picks one of six layouts in `src/site/_includes/layouts/docs/`: `letter`, `memo`, `report`, `note`, `article`, `board`. No `kind` means the standard `layouts/note.njk`.
- Shared fields: `paper`, `tilt`, `footer: {left, right}`. Letter: `letterhead`, `letter_date`, `to: {name, address: [...]}`, `from: {signature, name}`. Memo: `memo_title`, `memo_fields: [{k, v}]`, `stamp`. Report: `report_title`, `report_fields: [{k, v, style}]`, `incident`, `stamp_conf`, `paperclip`, `coffee`. Article: `masthead`, `art_running: [...]`, `headline`, `byline`. Note: `footer` only. Board: `kind` only; every `#` or `##` heading starts a new column and text before the first heading sits above the grid.
- Properties are read from `dg-note-properties` first, then from the top level (`SHEET_KEYS` in `notes.11tydata.js`). Obsidian's Properties panel cannot hold a list of objects, so `memo_fields` and `report_fields` must be typed as lists in source mode; a flattened string renders as rows of empty cells.
- Images inside these layouts render as polaroids (`components/user/polaroidScript.njk`): frame, caption from the image's alt text with the filename and size suffix stripped, font size shrinking as the caption grows, a stable pseudo-random tilt either way. Obsidian embed syntax for alt and size: `![[img.png|alt text|400]]`, alt first.
- Memo and report field rows are left-aligned. The Article body's justify is deliberate.
- Every note page ends with the AI-policy footer (`components/user/common/footer/ai-policy.njk`).

### Notes, frontmatter and links

- Note frontmatter is a single-line JSON object written by the Digital Garden plugin: `dg-publish`, `dg-path`, `permalink`, `updated`, `dg-note-properties`. The published URL is `permalink`, not the folder path (`Core/Systems/HTV/Character Features/Advancement.md` → `/rules/character-features/advancement/`).
- Wiki-links use full vault paths, e.g. `[[Core/Systems/HTV/Hunter (HUB)\|Hunter (HUB)]]`. The site resolves them at build time; a dead one links to `/404`.
- Language is English throughout, including interface labels and controls.
- Site-only pages (Board, sheet, map) live outside `src/site/notes/` because a publish can delete files there.

### Noise, reading mode, search and the rest

- Noise backgrounds: 30 webp overlays in `src/site/img/noise/` (`1-n01.webp` … `30-n30.webp`), tinted with the accent and drawn under page text by `src/site/scripts/noise.js`. New images need a `CREDITS.md` entry; unknown sources get a reverse image search.
- Sidebars: the `sidebar-controls` plugin provides the collapse buttons (top corners or the floating stack) and remembers the state per reader. The Board hides both sidebars entirely; note pages keep them.
- Navigation on note pages is a bar across the top, not a column: `scripts/sidebar-nav.js` builds it from the published tree and `styles/user/sidebar-nav.scss` places it, with a panel dropping below the bar and deeper levels opening beside their own row. `scripts/left-rail.js` keeps the slim left column (site title, search, the sheet and map cards, the note's page index) and moves it back into the plugin's sidebar on narrow screens. The right column keeps the mentions list; the Reading mode button sits at the bottom centre.
- File tree: `dg-filetree` plus `src/helpers/filetreeUtils.js`, loading `/hunter/filetree.html`. Fix the plugin, not Digital Garden core.
- Search: `dg-search`. Search results and canvas links need the `/hunter/` prefix.
- Bases: notes can carry Bases queries through `src/helpers/bases-engine/` and `basesPlugin.js` (filters, formulas, views), with tests in `bases-engine/__tests__/`.
- AI policy: `src/site/notes/z-SITE/AI Policy.md` publishes to `/ai-policy/`. It is linked from note and Board footers and the sheet top bar, and excluded from Board cards. All prose is written by the owner; AI is credited only for interface text and decorative art.

## Notes tree (as of 21 Dec 2026)

The vault folder structure under `src/site/notes/` (each folder's published URLs come from its notes' `permalink`, not from these paths):

```
CITIES/Rome/
  Locations/            Rome, The Safehouse, Vatican City
  Sessions/             Session Zero, In The Pines
  NO GODS, NO MASTERS   the campaign hub
Core/Lore (Hunter)/
  Hunted/               Monsters, The Slasher, The Vampire
  Organizations/
    Cells/              Cell, The Figbirds
    Compacts/           Compact, Network Zero, Utopia Now
    Conspiracies/       Ascelpion, Cainite Heresy, Cheiron Group, Conspiracy,
                        Enigmatics, Hototogisu, Knights of Saint George,
                        Malleus Maleficarum, Order of Malta, VALKYRIE
    Guardia di Finanzia
Core/Systems/HTV/
  Hunter (HUB)
  Character Features/   Advancement, Aspirations, Conditions, Tilt, Trademarks
  Combat.canvas         the combat canvas (raw JSON in src/canvas-data/rules/)
  Damage, Durability
  Gear/                 Weapons
  Hunted Abilities/     Bygone, Dread Power, Nest, Sentient Place, Tainted Place
  Hunter Abilities/     Endowments (Endowments, Setto), Tactics (Teamwork,
                        Mental Tactics: Identification, Monster Lore, Profiling, Sweep)
z-SITE/                 AI Policy, To Do List
```

This is not the old draft's "notes live under Core/Systems/HTV": the tree now covers the campaign, the lore and the rules, and the old three-folder description is wrong.

## Workflow rules

Carried over from the Vampire/Cyberpunk `.clinerules/agent-instructions.md` (this repo has no `.clinerules` of its own), adapted where hunter differs.

### Content ownership (creative)
- Do not modify user-facing creative content - prose, lore, notes, character sheets/data, names, flavor text, artwork, or any other authored material - unless explicitly asked to.
- If you have a suggestion touching such content, propose it and ask first. Never implement creative/content changes unprompted, whether in source notes or generated output.

### Context scope
- Never scan `dist/`, `node_modules/`, `.vercel/`, or `.cache/`; these are generated/dependency folders (targeted reads of built output are fine when build verification needs them).
- Never scan the full `src/site/notes/` tree unless the task explicitly requires it (bulk find/replace, site-wide tag audit). For a single note, open only that note.
- Skip `package-lock.json` and `src/plugins/resizable-panes/package-lock.json` unless debugging a dependency issue.
- Don't re-read `.eleventy.js` or `generate-board.js` on every task - only when the task involves build config, collections, filters, transforms or the Board.

### Build and terminal output
- Use quiet/minimal flags when running builds and pipe long output through `tail`; summarize only errors and warnings that block the build.
- On build failure, extract the file, line and message, not the full stack trace.

### Workflow
- Plan first for anything touching more than one file, `.eleventy.js`, `generate-board.js`, or deployment config; act only after the plan is confirmed.
- Build locally before asking for a commit; after the deploy, check the change on the live page.
- When publishing through the GitHub web upload UI, upload one file first and verify its landed name before uploading the rest; after committing, diff the branch against main for unintended files.
- After editing a markdown note, don't re-summarize its content back - just confirm what changed.
- For CSS/layout changes, prefer editing the existing partials and includes over adding new ones.

### Deployment
- Never run production deploy commands directly - deployment is automatic on push to main.
- `vercel.json` only disables Vercel builds; it configures no redirects, headers or build settings. `netlify.toml` is template residue, not the deploy path.

### Style
- Keep commit messages and change summaries short (one line, imperative mood), with the `Co-authored-by: Instinct` trailer.
- Don't restate the request before doing it - do the task and report the diff or result.

## Skills

Hunter's own repo carries one skill, `skills/garden-plugin-author/SKILL.md`, the open Agent Skills package for building Digital Garden plugins (also the skill the README points at). The skill texts below are the shared library from the Vampire/Cyberpunk consolidation of 31 Oct 2026, kept whole so an agent working here does not have to fetch them: Obsidian-flavoured markdown, Bases, the Obsidian CLI, JSON Canvas, Defuddle, and the garden plugin authoring guide. The five Obsidian skills are pinned upstream to kepano/obsidian-skills in those repos' `skills-lock.json`; refresh this section from there if the upstream skills change.

### digitalgarden

<!-- Tip: Use /create-skill in chat to generate content with agent assistance -->

npx skills add oleeskild/digitalgarden

### Obsidian Flavored Markdown Skill

Create and edit valid Obsidian Flavored Markdown. Obsidian extends CommonMark and GFM with wikilinks, embeds, callouts, properties, comments, and other syntax. This skill covers only Obsidian-specific extensions -- standard Markdown (headings, bold, italic, lists, quotes, code blocks, tables) is assumed knowledge.

#### Workflow: Creating an Obsidian Note

1. **Add frontmatter** with properties (title, tags, aliases) at the top of the file. See [Properties reference](#properties-frontmatter-reference) for all property types.
2. **Write content** using standard Markdown for structure, plus Obsidian-specific syntax below.
3. **Link related notes** using wikilinks (`[[Note]]`) for internal vault connections, or standard Markdown links for external URLs.
4. **Embed content** from other notes, images, or PDFs using the `![[embed]]` syntax. See [Embeds reference](#embeds-reference) for all embed types.
5. **Add callouts** for highlighted information using `> [!type]` syntax. See [Callouts reference](#callouts-reference) for all callout types.
6. **Verify** the note renders correctly in Obsidian's reading view.

> When choosing between wikilinks and Markdown links: use `[[wikilinks]]` for notes within the vault (Obsidian tracks renames automatically) and `[text](url)` for external URLs only.

#### Internal Links (Wikilinks)

```markdown
[[Note Name]]                          Link to note
[[Note Name|Display Text]]             Custom display text
[[Note Name#Heading]]                  Link to heading
[[Note Name#^block-id]]                Link to block
[[#Heading in same note]]              Same-note heading link
```

Define a block ID by appending `^block-id` to any paragraph:

```markdown
This paragraph can be linked to. ^my-block-id
```

For lists and quotes, place the block ID on a separate line after the block:

```markdown
> A quote block

^quote-id
```

#### Embeds

Prefix any wikilink with `!` to embed its content inline:

```markdown
![[Note Name]]                         Embed full note
![[Note Name#Heading]]                 Embed section
![[image.png]]                         Embed image
![[image.png|300]]                     Embed image with width
![[document.pdf#page=3]]               Embed PDF page
```

See [Embeds reference](#embeds-reference) for audio, video, search embeds, and external images.

#### Callouts

```markdown
> [!note]
> Basic callout.

> [!warning] Custom Title
> Callout with a custom title.

> [!faq]- Collapsed by default
> Foldable callout (- collapsed, + expanded).
```

Common types: `note`, `tip`, `warning`, `info`, `example`, `quote`, `bug`, `danger`, `success`, `failure`, `question`, `abstract`, `todo`.

See [Callouts reference](#callouts-reference) for the full list with aliases, nesting, and custom CSS callouts.

#### Properties (Frontmatter)

```yaml
---
title: My Note
date: 2024-01-15
tags:
  - project
  - active
aliases:
  - Alternative Name
cssclasses:
  - custom-class
---
```

Default properties: `tags` (searchable labels), `aliases` (alternative note names for link suggestions), `cssclasses` (CSS classes for styling).

See [Properties reference](#properties-frontmatter-reference) for all property types, tag syntax rules, and advanced usage.

#### Tags

```markdown
#tag                    Inline tag
#nested/tag             Nested tag with hierarchy
```

Tags can contain letters, numbers (not first character), underscores, hyphens, and forward slashes. Tags can also be defined in frontmatter under the `tags` property.

#### Comments

```markdown
This is visible %%but this is hidden%% text.

%%
This entire block is hidden in reading view.
%%
```

#### Obsidian-Specific Formatting

```markdown
==Highlighted text==                   Highlight syntax
```

#### Math (LaTeX)

```markdown
Inline: $e^{i\pi} + 1 = 0$

Block:
$$
\frac{a}{b} = c
$$
```

#### Diagrams (Mermaid)

````markdown
```mermaid
graph TD
    A[Start] --> B{Decision}
    B -->|Yes| C[Do this]
    B -->|No| D[Do that]
```
````

To link Mermaid nodes to Obsidian notes, add `class NodeName internal-link;`.

#### Footnotes

```markdown
Text with a footnote[^1].

[^1]: Footnote content.

Inline footnote.^[This is inline.]
```

#### Complete Example

````markdown
---
title: Project Alpha
date: 2024-01-15
tags:
  - project
  - active
status: in-progress
---

### Project Alpha

This project aims to [[improve workflow]] using modern techniques.

> [!important] Key Deadline
> The first milestone is due on ==January 30th==.

#### Tasks

- [x] Initial planning
- [ ] Development phase
  - [ ] Backend implementation
  - [ ] Frontend design

#### Notes

The algorithm uses $O(n \log n)$ sorting. See [[Algorithm Notes#Sorting]] for details.

![[Architecture Diagram.png|600]]

Reviewed in [[Meeting Notes 2024-01-10#Decisions]].
````

#### References

- [Obsidian Flavored Markdown](https://help.obsidian.md/obsidian-flavored-markdown)
- [Internal links](https://help.obsidian.md/links)
- [Embed files](https://help.obsidian.md/embeds)
- [Callouts](https://help.obsidian.md/callouts)
- [Properties](https://help.obsidian.md/properties)

### Callouts Reference

#### Basic Callout

```markdown
> [!note]
> This is a note callout.

> [!info] Custom Title
> This callout has a custom title.

> [!tip] Title Only
```

#### Foldable Callouts

```markdown
> [!faq]- Collapsed by default
> This content is hidden until expanded.

> [!faq]+ Expanded by default
> This content is visible but can be collapsed.
```

#### Nested Callouts

```markdown
> [!question] Outer callout
> > [!note] Inner callout
> > Nested content
```

#### Supported Callout Types

| Type | Aliases | Color / Icon |
|------|---------|-------------|
| `note` | - | Blue, pencil |
| `abstract` | `summary`, `tldr` | Teal, clipboard |
| `info` | - | Blue, info |
| `todo` | - | Blue, checkbox |
| `tip` | `hint`, `important` | Cyan, flame |
| `success` | `check`, `done` | Green, checkmark |
| `question` | `help`, `faq` | Yellow, question mark |
| `warning` | `caution`, `attention` | Orange, warning |
| `failure` | `fail`, `missing` | Red, X |
| `danger` | `error` | Red, zap |
| `bug` | - | Red, bug |
| `example` | - | Purple, list |
| `quote` | `cite` | Gray, quote |

#### Custom Callouts (CSS)

```css
.callout[data-callout="custom-type"] {
  --callout-color: 255, 0, 0;
  --callout-icon: lucide-alert-circle;
}
```

### Embeds Reference

#### Embed Notes

```markdown
![[Note Name]]
![[Note Name#Heading]]
![[Note Name#^block-id]]
```

#### Embed Images

```markdown
![[image.png]]
![[image.png|640x480]]    Width x Height
![[image.png|300]]        Width only (maintains aspect ratio)
```

#### External Images

```markdown
![Alt text](https://example.com/image.png)
![Alt text|300](https://example.com/image.png)
```

#### Embed Audio

```markdown
![[audio.mp3]]
![[audio.ogg]]
```

#### Embed PDF

```markdown
![[document.pdf]]
![[document.pdf#page=3]]
![[document.pdf#height=400]]
```

#### Embed Bases

```markdown
![[BaseFile.base]]
![[BaseFile.base#View Name]]
```

#### Embed Lists

```markdown
![[Note#^list-id]]
```

Where the list has a block ID:

```markdown
- Item 1
- Item 2
- Item 3

^list-id
```

#### Embed Search Results

````markdown
```query
tag:#project status:done
```
````

### Properties (Frontmatter) Reference

Properties use YAML frontmatter at the start of a note:

```yaml
---
title: My Note Title
date: 2024-01-15
tags:
  - project
  - important
aliases:
  - My Note
  - Alternative Name
cssclasses:
  - custom-class
status: in-progress
rating: 4.5
completed: false
due: 2024-02-01T14:30:00
---
```

#### Property Types

| Type | Example |
|------|---------|
| Text | `title: My Title` |
| Number | `rating: 4.5` |
| Checkbox | `completed: true` |
| Date | `date: 2024-01-15` |
| Date & Time | `due: 2024-01-15T14:30:00` |
| List | `tags: [one, two]` or YAML list |
| Links | `related: "[[Other Note]]"` |

#### Default Properties

- `tags` - Note tags (searchable, shown in graph view)
- `aliases` - Alternative names for the note (used in link suggestions)
- `cssclasses` - CSS classes applied to the note in reading/editing view

#### Tags

```markdown
#tag
#nested/tag
#tag-with-dashes
#tag_with_underscores
```

Tags can contain: letters (any language), numbers (not first character), underscores `_`, hyphens `-`, forward slashes `/` (for nesting).

In frontmatter:

```yaml
---
tags:
  - tag1
  - nested/tag2
---
```

### Obsidian Bases Skill

#### Workflow

1. **Create the file**: Create a `.base` file in the vault with valid YAML content
2. **Define scope**: Add `filters` to select which notes appear (by tag, folder, property, or date)
3. **Add formulas** (optional): Define computed properties in the `formulas` section
4. **Configure views**: Add one or more views (`table`, `cards`, `list`, or `map`) with `order` specifying which properties to display
5. **Validate**: Verify the file is valid YAML with no syntax errors. Check that all referenced properties and formulas exist. Common issues: unquoted strings containing special YAML characters, mismatched quotes in formula expressions, referencing `formula.X` without defining `X` in `formulas`
6. **Test in Obsidian**: Open the `.base` file in Obsidian to confirm the view renders correctly. If it shows a YAML error, check quoting rules below

#### Schema

Base files use the `.base` extension and contain valid YAML.

```yaml
### Global filters apply to ALL views in the base
filters:
  # Can be a single filter string
  # OR a recursive filter object with exactly ONE key: and, or, or not
  and:
    - 'status == "active"'
    - not:
        - 'file.hasTag("archived")'

### Define formula properties that can be used across all views
formulas:
  formula_name: 'expression'

### Configure display names and settings for properties
properties:
  property_name:
    displayName: "Display Name"
  formula.formula_name:
    displayName: "Formula Display Name"
  file.ext:
    displayName: "Extension"

### Define custom summary formulas
summaries:
  custom_summary_name: 'values.mean().round(3)'

### Define one or more views
views:
  - type: table | cards | list | map
    name: "View Name"
    limit: 10                    # Optional: limit results
    groupBy:                     # Optional: group results
      property: property_name
      direction: ASC | DESC
    filters:                     # View-specific filters follow the same rules
      and:
        - 'status == "active"'
    order:                       # Properties to display in order
      - file.name
      - property_name
      - formula.formula_name
    summaries:                   # Map properties to summary formulas
      property_name: Average
```

#### Filter Syntax

Filters narrow down results. They can be applied globally or per-view.

##### Filter Structure

```yaml
### Single filter
filters: 'status == "done"'

### AND - all conditions must be true
filters:
  and:
    - 'status == "done"'
    - 'priority > 3'

### OR - any condition can be true
filters:
  or:
    - 'file.hasTag("book")'
    - 'file.hasTag("article")'

### NOT - exclude matching items
filters:
  not:
    - 'file.hasTag("archived")'

### Nested filters
filters:
  or:
    - file.hasTag("tag")
    - and:
        - file.hasTag("book")
        - file.hasLink("Textbook")
    - not:
        - file.hasTag("book")
        - file.inFolder("Required Reading")
```

##### Filter Operators

| Operator | Description |
|----------|-------------|
| `==` | equals |
| `!=` | not equal |
| `>` | greater than |
| `<` | less than |
| `>=` | greater than or equal |
| `<=` | less than or equal |
| `&&` | logical and |
| `\|\|` | logical or |
| <code>!</code> | logical not |

#### Properties

##### Three Types of Properties

1. **Note properties** - From frontmatter: `note.author` or just `author`
2. **File properties** - File metadata: `file.name`, `file.mtime`, etc.
3. **Formula properties** - Computed values: `formula.my_formula`

##### File Properties Reference

| Property | Type | Description |
|----------|------|-------------|
| `file.name` | String | File name |
| `file.basename` | String | File name without extension |
| `file.path` | String | Full path to file |
| `file.folder` | String | Parent folder path |
| `file.ext` | String | File extension |
| `file.size` | Number | File size in bytes |
| `file.ctime` | Date | Created time |
| `file.mtime` | Date | Modified time |
| `file.tags` | List | All tags in file |
| `file.links` | List | Internal links in file |
| `file.backlinks` | List | Files linking to this file |
| `file.embeds` | List | Embeds in the note |
| `file.properties` | Object | All frontmatter properties |

##### The `this` Keyword

- In main content area: refers to the base file itself
- When embedded: refers to the embedding file
- In sidebar: refers to the active file in main content

#### Formula Syntax

Formulas compute values from properties. Defined in the `formulas` section.

```yaml
formulas:
  # Simple arithmetic
  total: "price * quantity"

  # Conditional logic
  status_icon: 'if(done, "✅", "⏳")'

  # String formatting
  formatted_price: 'if(price, price.toFixed(2) + " dollars")'

  # Date formatting
  created: 'file.ctime.format("YYYY-MM-DD")'

  # Calculate days since created (use .days for Duration)
  days_old: '(now() - file.ctime).days'

  # Calculate days until due date
  days_until_due: 'if(due_date, (date(due_date) - today()).days, "")'
```

#### Key Functions

Most commonly used functions. For the complete reference of all types (Date, String, Number, List, File, Link, Object, RegExp), see [Functions reference](#functions-reference).

| Function | Signature | Description |
|----------|-----------|-------------|
| `date()` | `date(string): date` | Parse string to date (`YYYY-MM-DD HH:mm:ss`) |
| `now()` | `now(): date` | Current date and time |
| `today()` | `today(): date` | Current date (time = 00:00:00) |
| `if()` | `if(condition, trueResult, falseResult?)` | Conditional |
| `duration()` | `duration(string): duration` | Parse duration string |
| `file()` | `file(path): file` | Get file object |
| `link()` | `link(path, display?): Link` | Create a link |

##### Duration Type

When subtracting two dates, the result is a **Duration** type (not a number).

**Duration Fields:** `duration.days`, `duration.hours`, `duration.minutes`, `duration.seconds`, `duration.milliseconds`

**IMPORTANT:** Duration does NOT support `.round()`, `.floor()`, `.ceil()` directly. Access a numeric field first (like `.days`), then apply number functions.

```yaml
### CORRECT: Calculate days between dates
"(date(due_date) - today()).days"                    # Returns number of days
"(now() - file.ctime).days"                          # Days since created
"(date(due_date) - today()).days.round(0)"           # Rounded days

### WRONG - will cause error:
### "((date(due) - today()) / 86400000).round(0)"      # Duration doesn't support division then round
```

##### Date Arithmetic

```yaml
### Duration units: y/year/years, M/month/months, d/day/days,
###                 w/week/weeks, h/hour/hours, m/minute/minutes, s/second/seconds
"now() + \"1 day\""       # Tomorrow
"today() + \"7d\""        # A week from today
"now() - file.ctime"      # Returns Duration
"(now() - file.ctime).days"  # Get days as number
```

#### View Types

##### Table View

```yaml
views:
  - type: table
    name: "My Table"
    order:
      - file.name
      - status
      - due_date
    summaries:
      price: Sum
      count: Average
```

##### Cards View

```yaml
views:
  - type: cards
    name: "Gallery"
    order:
      - file.name
      - cover_image
      - description
```

##### List View

```yaml
views:
  - type: list
    name: "Simple List"
    order:
      - file.name
      - status
```

##### Map View

Requires latitude/longitude properties and the Maps community plugin.

```yaml
views:
  - type: map
    name: "Locations"
    # Map-specific settings for lat/lng properties
```

#### Default Summary Formulas

| Name | Input Type | Description |
|------|------------|-------------|
| `Average` | Number | Mathematical mean |
| `Min` | Number | Smallest number |
| `Max` | Number | Largest number |
| `Sum` | Number | Sum of all numbers |
| `Range` | Number | Max - Min |
| `Median` | Number | Mathematical median |
| `Stddev` | Number | Standard deviation |
| `Earliest` | Date | Earliest date |
| `Latest` | Date | Latest date |
| `Range` | Date | Latest - Earliest |
| `Checked` | Boolean | Count of true values |
| `Unchecked` | Boolean | Count of false values |
| `Empty` | Any | Count of empty values |
| `Filled` | Any | Count of non-empty values |
| `Unique` | Any | Count of unique values |

#### Complete Examples

##### Task Tracker Base

```yaml
filters:
  and:
    - file.hasTag("task")
    - 'file.ext == "md"'

formulas:
  days_until_due: 'if(due, (date(due) - today()).days, "")'
  is_overdue: 'if(due, date(due) < today() && status != "done", false)'
  priority_label: 'if(priority == 1, "🔴 High", if(priority == 2, "🟡 Medium", "🟢 Low"))'

properties:
  status:
    displayName: Status
  formula.days_until_due:
    displayName: "Days Until Due"
  formula.priority_label:
    displayName: Priority

views:
  - type: table
    name: "Active Tasks"
    filters:
      and:
        - 'status != "done"'
    order:
      - file.name
      - status
      - formula.priority_label
      - due
      - formula.days_until_due
    groupBy:
      property: status
      direction: ASC
    summaries:
      formula.days_until_due: Average

  - type: table
    name: "Completed"
    filters:
      and:
        - 'status == "done"'
    order:
      - file.name
      - completed_date
```

##### Reading List Base

```yaml
filters:
  or:
    - file.hasTag("book")
    - file.hasTag("article")

formulas:
  reading_time: 'if(pages, (pages * 2).toString() + " min", "")'
  status_icon: 'if(status == "reading", "📖", if(status == "done", "✅", "📚"))'
  year_read: 'if(finished_date, date(finished_date).year, "")'

properties:
  author:
    displayName: Author
  formula.status_icon:
    displayName: ""
  formula.reading_time:
    displayName: "Est. Time"

views:
  - type: cards
    name: "Library"
    order:
      - cover
      - file.name
      - author
      - formula.status_icon
    filters:
      not:
        - 'status == "dropped"'

  - type: table
    name: "Reading List"
    filters:
      and:
        - 'status == "to-read"'
    order:
      - file.name
      - author
      - pages
      - formula.reading_time
```

##### Daily Notes Index

```yaml
filters:
  and:
    - file.inFolder("Daily Notes")
    - '/^\d{4}-\d{2}-\d{2}$/.matches(file.basename)'

formulas:
  word_estimate: '(file.size / 5).round(0)'
  day_of_week: 'date(file.basename).format("dddd")'

properties:
  formula.day_of_week:
    displayName: "Day"
  formula.word_estimate:
    displayName: "~Words"

views:
  - type: table
    name: "Recent Notes"
    limit: 30
    order:
      - file.name
      - formula.day_of_week
      - formula.word_estimate
      - file.mtime
```

#### Embedding Bases

Embed in Markdown files:

```markdown
![[MyBase.base]]

<!-- Specific view -->
![[MyBase.base#View Name]]
```

#### YAML Quoting Rules

- Use single quotes for formulas containing double quotes: `'if(done, "Yes", "No")'`
- Use double quotes for simple strings: `"My View Name"`
- Escape nested quotes properly in complex expressions

#### Troubleshooting

##### YAML Syntax Errors

**Unquoted special characters**: Strings containing `:`, `{`, `}`, `[`, `]`, `,`, `&`, `*`, `#`, `?`, `|`, `-`, `<`, `>`, `=`, `!`, `%`, `@`, `` ` `` must be quoted.

```yaml
### WRONG - colon in unquoted string
displayName: Status: Active

### CORRECT
displayName: "Status: Active"
```

**Mismatched quotes in formulas**: When a formula contains double quotes, wrap the entire formula in single quotes.

```yaml
### WRONG - double quotes inside double quotes
formulas:
  label: "if(done, "Yes", "No")"

### CORRECT - single quotes wrapping double quotes
formulas:
  label: 'if(done, "Yes", "No")'
```

##### Common Formula Errors

**Duration math without field access**: Subtracting dates returns a Duration, not a number. Always access `.days`, `.hours`, etc.

```yaml
### WRONG - Duration is not a number
"(now() - file.ctime).round(0)"

### CORRECT - access .days first, then round
"(now() - file.ctime).days.round(0)"
```

**Missing null checks**: Properties may not exist on all notes. Use `if()` to guard.

```yaml
### WRONG - crashes if due_date is empty
"(date(due_date) - today()).days"

### CORRECT - guard with if()
'if(due_date, (date(due_date) - today()).days, "")'
```

**Referencing undefined formulas**: Ensure every `formula.X` in `order` or `properties` has a matching entry in `formulas`.

```yaml
### This will fail silently if 'total' is not defined in formulas
order:
  - formula.total

### Fix: define it
formulas:
  total: "price * quantity"
```

#### References

- [Bases Syntax](https://help.obsidian.md/bases/syntax)
- [Functions](https://help.obsidian.md/bases/functions)
- [Views](https://help.obsidian.md/bases/views)
- [Formulas](https://help.obsidian.md/formulas)
- [Complete Functions Reference](#functions-reference)

### Functions Reference

#### Global Functions

| Function | Signature | Description |
|----------|-----------|-------------|
| `date()` | `date(string): date` | Parse string to date. Format: `YYYY-MM-DD HH:mm:ss` |
| `duration()` | `duration(string): duration` | Parse duration string |
| `now()` | `now(): date` | Current date and time |
| `today()` | `today(): date` | Current date (time = 00:00:00) |
| `if()` | `if(condition, trueResult, falseResult?)` | Conditional |
| `min()` | `min(n1, n2, ...): number` | Smallest number |
| `max()` | `max(n1, n2, ...): number` | Largest number |
| `number()` | `number(any): number` | Convert to number |
| `link()` | `link(path, display?): Link` | Create a link |
| `list()` | `list(element): List` | Wrap in list if not already |
| `file()` | `file(path): file` | Get file object |
| `image()` | `image(path): image` | Create image for rendering |
| `icon()` | `icon(name): icon` | Lucide icon by name |
| `html()` | `html(string): html` | Render as HTML |
| `escapeHTML()` | `escapeHTML(string): string` | Escape HTML characters |

#### Any Type Functions

| Function | Signature | Description |
|----------|-----------|-------------|
| `isTruthy()` | `any.isTruthy(): boolean` | Coerce to boolean |
| `isType()` | `any.isType(type): boolean` | Check type |
| `toString()` | `any.toString(): string` | Convert to string |

#### Date Functions & Fields

**Fields:** `date.year`, `date.month`, `date.day`, `date.hour`, `date.minute`, `date.second`, `date.millisecond`

| Function | Signature | Description |
|----------|-----------|-------------|
| `date()` | `date.date(): date` | Remove time portion |
| `format()` | `date.format(string): string` | Format with Moment.js pattern |
| `time()` | `date.time(): string` | Get time as string |
| `relative()` | `date.relative(): string` | Human-readable relative time |
| `isEmpty()` | `date.isEmpty(): boolean` | Always false for dates |

#### Duration Type

When subtracting two dates, the result is a **Duration** type (not a number). Duration has its own properties and methods.

**Duration Fields:**
| Field | Type | Description |
|-------|------|-------------|
| `duration.days` | Number | Total days in duration |
| `duration.hours` | Number | Total hours in duration |
| `duration.minutes` | Number | Total minutes in duration |
| `duration.seconds` | Number | Total seconds in duration |
| `duration.milliseconds` | Number | Total milliseconds in duration |

**IMPORTANT:** Duration does NOT support `.round()`, `.floor()`, `.ceil()` directly. You must access a numeric field first (like `.days`), then apply number functions.

```yaml
### CORRECT: Calculate days between dates
"(date(due_date) - today()).days"                    # Returns number of days
"(now() - file.ctime).days"                          # Days since created

### CORRECT: Round the numeric result if needed
"(date(due_date) - today()).days.round(0)"           # Rounded days
"(now() - file.ctime).hours.round(0)"                # Rounded hours

### WRONG - will cause error:
### "((date(due) - today()) / 86400000).round(0)"      # Duration doesn't support division then round
```

#### Date Arithmetic

```yaml
### Duration units: y/year/years, M/month/months, d/day/days,
###                 w/week/weeks, h/hour/hours, m/minute/minutes, s/second/seconds

### Add/subtract durations
"date + \"1M\""           # Add 1 month
"date - \"2h\""           # Subtract 2 hours
"now() + \"1 day\""       # Tomorrow
"today() + \"7d\""        # A week from today

### Subtract dates returns Duration type
"now() - file.ctime"                    # Returns Duration
"(now() - file.ctime).days"             # Get days as number
"(now() - file.ctime).hours"            # Get hours as number

### Complex duration arithmetic
"now() + (duration('1d') * 2)"
```

#### String Functions

**Field:** `string.length`

| Function | Signature | Description |
|----------|-----------|-------------|
| `contains()` | `string.contains(value): boolean` | Check substring |
| `containsAll()` | `string.containsAll(...values): boolean` | All substrings present |
| `containsAny()` | `string.containsAny(...values): boolean` | Any substring present |
| `startsWith()` | `string.startsWith(query): boolean` | Starts with query |
| `endsWith()` | `string.endsWith(query): boolean` | Ends with query |
| `isEmpty()` | `string.isEmpty(): boolean` | Empty or not present |
| `lower()` | `string.lower(): string` | To lowercase |
| `title()` | `string.title(): string` | To Title Case |
| `trim()` | `string.trim(): string` | Remove whitespace |
| `replace()` | `string.replace(pattern, replacement): string` | Replace pattern |
| `repeat()` | `string.repeat(count): string` | Repeat string |
| `reverse()` | `string.reverse(): string` | Reverse string |
| `slice()` | `string.slice(start, end?): string` | Substring |
| `split()` | `string.split(separator, n?): list` | Split to list |

#### Number Functions

| Function | Signature | Description |
|----------|-----------|-------------|
| `abs()` | `number.abs(): number` | Absolute value |
| `ceil()` | `number.ceil(): number` | Round up |
| `floor()` | `number.floor(): number` | Round down |
| `round()` | `number.round(digits?): number` | Round to digits |
| `toFixed()` | `number.toFixed(precision): string` | Fixed-point notation |
| `isEmpty()` | `number.isEmpty(): boolean` | Not present |

#### List Functions

**Field:** `list.length`

| Function | Signature | Description |
|----------|-----------|-------------|
| `contains()` | `list.contains(value): boolean` | Element exists |
| `containsAll()` | `list.containsAll(...values): boolean` | All elements exist |
| `containsAny()` | `list.containsAny(...values): boolean` | Any element exists |
| `filter()` | `list.filter(expression): list` | Filter by condition (uses `value`, `index`) |
| `map()` | `list.map(expression): list` | Transform elements (uses `value`, `index`) |
| `reduce()` | `list.reduce(expression, initial): any` | Reduce to single value (uses `value`, `index`, `acc`) |
| `flat()` | `list.flat(): list` | Flatten nested lists |
| `join()` | `list.join(separator): string` | Join to string |
| `reverse()` | `list.reverse(): list` | Reverse order |
| `slice()` | `list.slice(start, end?): list` | Sublist |
| `sort()` | `list.sort(): list` | Sort ascending |
| `unique()` | `list.unique(): list` | Remove duplicates |
| `isEmpty()` | `list.isEmpty(): boolean` | No elements |

#### File Functions

| Function | Signature | Description |
|----------|-----------|-------------|
| `asLink()` | `file.asLink(display?): Link` | Convert to link |
| `hasLink()` | `file.hasLink(otherFile): boolean` | Has link to file |
| `hasTag()` | `file.hasTag(...tags): boolean` | Has any of the tags |
| `hasProperty()` | `file.hasProperty(name): boolean` | Has property |
| `inFolder()` | `file.inFolder(folder): boolean` | In folder or subfolder |

#### Link Functions

| Function | Signature | Description |
|----------|-----------|-------------|
| `asFile()` | `link.asFile(): file` | Get file object |
| `linksTo()` | `link.linksTo(file): boolean` | Links to file |

#### Object Functions

| Function | Signature | Description |
|----------|-----------|-------------|
| `isEmpty()` | `object.isEmpty(): boolean` | No properties |
| `keys()` | `object.keys(): list` | List of keys |
| `values()` | `object.values(): list` | List of values |

#### Regular Expression Functions

| Function | Signature | Description |
|----------|-----------|-------------|
| `matches()` | `regexp.matches(string): boolean` | Test if matches |

### Obsidian CLI

Use the `obsidian` CLI to interact with a running Obsidian instance. Requires Obsidian to be open.

#### Command reference

Run `obsidian help` to see all available commands. This is always up to date. Full docs: https://help.obsidian.md/cli

#### Syntax

**Parameters** take a value with `=`. Quote values with spaces:

```bash
obsidian create name="My Note" content="Hello world"
```

**Flags** are boolean switches with no value:

```bash
obsidian create name="My Note" silent overwrite
```

For multiline content use `\n` for newline and `\t` for tab.

#### File targeting

Many commands accept `file` or `path` to target a file. Without either, the active file is used.

- `file=<name>` — resolves like a wikilink (name only, no path or extension needed)
- `path=<path>` — exact path from vault root, e.g. `folder/note.md`

#### Vault targeting

Commands target the most recently focused vault by default. Use `vault=<name>` as the first parameter to target a specific vault:

```bash
obsidian vault="My Vault" search query="test"
```

#### Common patterns

```bash
obsidian read file="My Note"
obsidian create name="New Note" content="# Hello" template="Template" silent
obsidian append file="My Note" content="New line"
obsidian search query="search term" limit=10
obsidian daily:read
obsidian daily:append content="- [ ] New task"
obsidian property:set name="status" value="done" file="My Note"
obsidian tasks daily todo
obsidian tags sort=count counts
obsidian backlinks file="My Note"
```

Use `--copy` on any command to copy output to clipboard. Use `silent` to prevent files from opening. Use `total` on list commands to get a count.

#### Plugin development

##### Develop/test cycle

After making code changes to a plugin or theme, follow this workflow:

1. **Reload** the plugin to pick up changes:
   ```bash
   obsidian plugin:reload id=my-plugin
   ```
2. **Check for errors** — if errors appear, fix and repeat from step 1:
   ```bash
   obsidian dev:errors
   ```
3. **Verify visually** with a screenshot or DOM inspection:
   ```bash
   obsidian dev:screenshot path=screenshot.png
   obsidian dev:dom selector=".workspace-leaf" text
   ```
4. **Check console output** for warnings or unexpected logs:
   ```bash
   obsidian dev:console level=error
   ```

##### Additional developer commands

Run JavaScript in the app context:

```bash
obsidian eval code="app.vault.getFiles().length"
```

Inspect CSS values:

```bash
obsidian dev:css selector=".workspace-leaf" prop=background-color
```

Toggle mobile emulation:

```bash
obsidian dev:mobile on
```

Run `obsidian help` to see additional developer commands including CDP and debugger controls.

### JSON Canvas Skill

#### File Structure

A canvas file (`.canvas`) contains two top-level arrays following the [JSON Canvas Spec 1.0](https://jsoncanvas.org/spec/1.0/):

```json
{
  "nodes": [],
  "edges": []
}
```

- `nodes` (optional): Array of node objects
- `edges` (optional): Array of edge objects connecting nodes

#### Common Workflows

##### 1. Create a New Canvas

1. Create a `.canvas` file with the base structure `{"nodes": [], "edges": []}`
2. Generate unique 16-character hex IDs for each node (e.g., `"6f0ad84f44ce9c17"`)
3. Add nodes with required fields: `id`, `type`, `x`, `y`, `width`, `height`
4. Add edges referencing valid node IDs via `fromNode` and `toNode`
5. **Validate**: Parse the JSON to confirm it is valid. Verify all `fromNode`/`toNode` values exist in the nodes array

##### 2. Add a Node to an Existing Canvas

1. Read and parse the existing `.canvas` file
2. Generate a unique ID that does not collide with existing node or edge IDs
3. Choose position (`x`, `y`) that avoids overlapping existing nodes (leave 50-100px spacing)
4. Append the new node object to the `nodes` array
5. Optionally add edges connecting the new node to existing nodes
6. **Validate**: Confirm all IDs are unique and all edge references resolve to existing nodes

##### 3. Connect Two Nodes

1. Identify the source and target node IDs
2. Generate a unique edge ID
3. Set `fromNode` and `toNode` to the source and target IDs
4. Optionally set `fromSide`/`toSide` (top, right, bottom, left) for anchor points
5. Optionally set `label` for descriptive text on the edge
6. Append the edge to the `edges` array
7. **Validate**: Confirm both `fromNode` and `toNode` reference existing node IDs

##### 4. Edit an Existing Canvas

1. Read and parse the `.canvas` file as JSON
2. Locate the target node or edge by `id`
3. Modify the desired attributes (text, position, color, etc.)
4. Write the updated JSON back to the file
5. **Validate**: Re-check all ID uniqueness and edge reference integrity after editing

#### Nodes

Nodes are objects placed on the canvas. Array order determines z-index: first node = bottom layer, last node = top layer.

##### Generic Node Attributes

| Attribute | Required | Type | Description |
|-----------|----------|------|-------------|
| `id` | Yes | string | Unique 16-char hex identifier |
| `type` | Yes | string | `text`, `file`, `link`, or `group` |
| `x` | Yes | integer | X position in pixels |
| `y` | Yes | integer | Y position in pixels |
| `width` | Yes | integer | Width in pixels |
| `height` | Yes | integer | Height in pixels |
| `color` | No | canvasColor | Preset `"1"`-`"6"` or hex (e.g., `"#FF0000"`) |

##### Text Nodes

| Attribute | Required | Type | Description |
|-----------|----------|------|-------------|
| `text` | Yes | string | Plain text with Markdown syntax |

```json
{
  "id": "6f0ad84f44ce9c17",
  "type": "text",
  "x": 0,
  "y": 0,
  "width": 400,
  "height": 200,
  "text": "# Hello World\n\nThis is **Markdown** content."
}
```

**Newline pitfall**: Use `\n` for line breaks in JSON strings. Do **not** use the literal `\\n` -- Obsidian renders that as the characters `\` and `n`.

##### File Nodes

| Attribute | Required | Type | Description |
|-----------|----------|------|-------------|
| `file` | Yes | string | Path to file within the system |
| `subpath` | No | string | Link to heading or block (starts with `#`) |

```json
{
  "id": "a1b2c3d4e5f67890",
  "type": "file",
  "x": 500,
  "y": 0,
  "width": 400,
  "height": 300,
  "file": "Attachments/diagram.png"
}
```

##### Link Nodes

| Attribute | Required | Type | Description |
|-----------|----------|------|-------------|
| `url` | Yes | string | External URL |

```json
{
  "id": "c3d4e5f678901234",
  "type": "link",
  "x": 1000,
  "y": 0,
  "width": 400,
  "height": 200,
  "url": "https://obsidian.md"
}
```

##### Group Nodes

Groups are visual containers for organizing other nodes. Position child nodes inside the group's bounds.

| Attribute | Required | Type | Description |
|-----------|----------|------|-------------|
| `label` | No | string | Text label for the group |
| `background` | No | string | Path to background image |
| `backgroundStyle` | No | string | `cover`, `ratio`, or `repeat` |

```json
{
  "id": "d4e5f6789012345a",
  "type": "group",
  "x": -50,
  "y": -50,
  "width": 1000,
  "height": 600,
  "label": "Project Overview",
  "color": "4"
}
```

#### Edges

Edges connect nodes via `fromNode` and `toNode` IDs.

| Attribute | Required | Type | Default | Description |
|-----------|----------|------|---------|-------------|
| `id` | Yes | string | - | Unique identifier |
| `fromNode` | Yes | string | - | Source node ID |
| `fromSide` | No | string | - | `top`, `right`, `bottom`, or `left` |
| `fromEnd` | No | string | `none` | `none` or `arrow` |
| `toNode` | Yes | string | - | Target node ID |
| `toSide` | No | string | - | `top`, `right`, `bottom`, or `left` |
| `toEnd` | No | string | `arrow` | `none` or `arrow` |
| `color` | No | canvasColor | - | Line color |
| `label` | No | string | - | Text label |

```json
{
  "id": "0123456789abcdef",
  "fromNode": "6f0ad84f44ce9c17",
  "fromSide": "right",
  "toNode": "a1b2c3d4e5f67890",
  "toSide": "left",
  "toEnd": "arrow",
  "label": "leads to"
}
```

#### Colors

The `canvasColor` type accepts either a hex string or a preset number:

| Preset | Color |
|--------|-------|
| `"1"` | Red |
| `"2"` | Orange |
| `"3"` | Yellow |
| `"4"` | Green |
| `"5"` | Cyan |
| `"6"` | Purple |

Preset color values are intentionally undefined -- applications use their own brand colors.

#### ID Generation

Generate 16-character lowercase hexadecimal strings (64-bit random value):

```
"6f0ad84f44ce9c17"
"a3b2c1d0e9f8a7b6"
```

#### Layout Guidelines

- Coordinates can be negative (canvas extends infinitely)
- `x` increases right, `y` increases down; position is the top-left corner
- Space nodes 50-100px apart; leave 20-50px padding inside groups
- Align to grid (multiples of 10 or 20) for cleaner layouts

| Node Type | Suggested Width | Suggested Height |
|-----------|-----------------|------------------|
| Small text | 200-300 | 80-150 |
| Medium text | 300-450 | 150-300 |
| Large text | 400-600 | 300-500 |
| File preview | 300-500 | 200-400 |
| Link preview | 250-400 | 100-200 |

#### Validation Checklist

After creating or editing a canvas file, verify:

1. All `id` values are unique across both nodes and edges
2. Every `fromNode` and `toNode` references an existing node ID
3. Required fields are present for each node type (`text` for text nodes, `file` for file nodes, `url` for link nodes)
4. `type` is one of: `text`, `file`, `link`, `group`
5. `fromSide`/`toSide` values are one of: `top`, `right`, `bottom`, `left`
6. `fromEnd`/`toEnd` values are one of: `none`, `arrow`
7. Color presets are `"1"` through `"6"` or valid hex (e.g., `"#FF0000"`)
8. JSON is valid and parseable

If validation fails, check for duplicate IDs, dangling edge references, or malformed JSON strings (especially unescaped newlines in text content).

#### Complete Examples

See [complete examples](#json-canvas-complete-examples) for full canvas examples including mind maps, project boards, research canvases, and flowcharts.

#### References

- [JSON Canvas Spec 1.0](https://jsoncanvas.org/spec/1.0/)
- [JSON Canvas GitHub](https://github.com/obsidianmd/jsoncanvas)

### JSON Canvas Complete Examples

#### Simple Canvas with Text and Connections

```json
{
  "nodes": [
    {
      "id": "8a9b0c1d2e3f4a5b",
      "type": "text",
      "x": 0,
      "y": 0,
      "width": 300,
      "height": 150,
      "text": "# Main Idea\n\nThis is the central concept."
    },
    {
      "id": "1a2b3c4d5e6f7a8b",
      "type": "text",
      "x": 400,
      "y": -100,
      "width": 250,
      "height": 100,
      "text": "## Supporting Point A\n\nDetails here."
    },
    {
      "id": "2b3c4d5e6f7a8b9c",
      "type": "text",
      "x": 400,
      "y": 100,
      "width": 250,
      "height": 100,
      "text": "## Supporting Point B\n\nMore details."
    }
  ],
  "edges": [
    {
      "id": "3c4d5e6f7a8b9c0d",
      "fromNode": "8a9b0c1d2e3f4a5b",
      "fromSide": "right",
      "toNode": "1a2b3c4d5e6f7a8b",
      "toSide": "left"
    },
    {
      "id": "4d5e6f7a8b9c0d1e",
      "fromNode": "8a9b0c1d2e3f4a5b",
      "fromSide": "right",
      "toNode": "2b3c4d5e6f7a8b9c",
      "toSide": "left"
    }
  ]
}
```

#### Project Board with Groups

```json
{
  "nodes": [
    {
      "id": "5e6f7a8b9c0d1e2f",
      "type": "group",
      "x": 0,
      "y": 0,
      "width": 300,
      "height": 500,
      "label": "To Do",
      "color": "1"
    },
    {
      "id": "6f7a8b9c0d1e2f3a",
      "type": "group",
      "x": 350,
      "y": 0,
      "width": 300,
      "height": 500,
      "label": "In Progress",
      "color": "3"
    },
    {
      "id": "7a8b9c0d1e2f3a4b",
      "type": "group",
      "x": 700,
      "y": 0,
      "width": 300,
      "height": 500,
      "label": "Done",
      "color": "4"
    },
    {
      "id": "8b9c0d1e2f3a4b5c",
      "type": "text",
      "x": 20,
      "y": 50,
      "width": 260,
      "height": 80,
      "text": "## Task 1\n\nImplement feature X"
    },
    {
      "id": "9c0d1e2f3a4b5c6d",
      "type": "text",
      "x": 370,
      "y": 50,
      "width": 260,
      "height": 80,
      "text": "## Task 2\n\nReview PR #123",
      "color": "2"
    },
    {
      "id": "0d1e2f3a4b5c6d7e",
      "type": "text",
      "x": 720,
      "y": 50,
      "width": 260,
      "height": 80,
      "text": "## Task 3\n\n~~Setup CI/CD~~"
    }
  ],
  "edges": []
}
```

#### Research Canvas with Files and Links

```json
{
  "nodes": [
    {
      "id": "1e2f3a4b5c6d7e8f",
      "type": "text",
      "x": 300,
      "y": 200,
      "width": 400,
      "height": 200,
      "text": "# Research Topic\n\n## Key Questions\n\n- How does X affect Y?\n- What are the implications?",
      "color": "5"
    },
    {
      "id": "2f3a4b5c6d7e8f9a",
      "type": "file",
      "x": 0,
      "y": 0,
      "width": 250,
      "height": 150,
      "file": "Literature/Paper A.pdf"
    },
    {
      "id": "3a4b5c6d7e8f9a0b",
      "type": "file",
      "x": 0,
      "y": 200,
      "width": 250,
      "height": 150,
      "file": "Notes/Meeting Notes.md",
      "subpath": "#Key Insights"
    },
    {
      "id": "4b5c6d7e8f9a0b1c",
      "type": "link",
      "x": 0,
      "y": 400,
      "width": 250,
      "height": 100,
      "url": "https://example.com/research"
    },
    {
      "id": "5c6d7e8f9a0b1c2d",
      "type": "file",
      "x": 750,
      "y": 150,
      "width": 300,
      "height": 250,
      "file": "Attachments/diagram.png"
    }
  ],
  "edges": [
    {
      "id": "6d7e8f9a0b1c2d3e",
      "fromNode": "2f3a4b5c6d7e8f9a",
      "fromSide": "right",
      "toNode": "1e2f3a4b5c6d7e8f",
      "toSide": "left",
      "label": "supports"
    },
    {
      "id": "7e8f9a0b1c2d3e4f",
      "fromNode": "3a4b5c6d7e8f9a0b",
      "fromSide": "right",
      "toNode": "1e2f3a4b5c6d7e8f",
      "toSide": "left",
      "label": "informs"
    },
    {
      "id": "8f9a0b1c2d3e4f5a",
      "fromNode": "4b5c6d7e8f9a0b1c",
      "fromSide": "right",
      "toNode": "1e2f3a4b5c6d7e8f",
      "toSide": "left",
      "toEnd": "arrow",
      "color": "6"
    },
    {
      "id": "9a0b1c2d3e4f5a6b",
      "fromNode": "1e2f3a4b5c6d7e8f",
      "fromSide": "right",
      "toNode": "5c6d7e8f9a0b1c2d",
      "toSide": "left",
      "label": "visualized by"
    }
  ]
}
```

#### Flowchart

```json
{
  "nodes": [
    {
      "id": "a0b1c2d3e4f5a6b7",
      "type": "text",
      "x": 200,
      "y": 0,
      "width": 150,
      "height": 60,
      "text": "**Start**",
      "color": "4"
    },
    {
      "id": "b1c2d3e4f5a6b7c8",
      "type": "text",
      "x": 200,
      "y": 100,
      "width": 150,
      "height": 60,
      "text": "Step 1:\nGather data"
    },
    {
      "id": "c2d3e4f5a6b7c8d9",
      "type": "text",
      "x": 200,
      "y": 200,
      "width": 150,
      "height": 80,
      "text": "**Decision**\n\nIs data valid?",
      "color": "3"
    },
    {
      "id": "d3e4f5a6b7c8d9e0",
      "type": "text",
      "x": 400,
      "y": 200,
      "width": 150,
      "height": 60,
      "text": "Process data"
    },
    {
      "id": "e4f5a6b7c8d9e0f1",
      "type": "text",
      "x": 0,
      "y": 200,
      "width": 150,
      "height": 60,
      "text": "Request new data",
      "color": "1"
    },
    {
      "id": "f5a6b7c8d9e0f1a2",
      "type": "text",
      "x": 400,
      "y": 320,
      "width": 150,
      "height": 60,
      "text": "**End**",
      "color": "4"
    }
  ],
  "edges": [
    {
      "id": "a6b7c8d9e0f1a2b3",
      "fromNode": "a0b1c2d3e4f5a6b7",
      "fromSide": "bottom",
      "toNode": "b1c2d3e4f5a6b7c8",
      "toSide": "top"
    },
    {
      "id": "b7c8d9e0f1a2b3c4",
      "fromNode": "b1c2d3e4f5a6b7c8",
      "fromSide": "bottom",
      "toNode": "c2d3e4f5a6b7c8d9",
      "toSide": "top"
    },
    {
      "id": "c8d9e0f1a2b3c4d5",
      "fromNode": "c2d3e4f5a6b7c8d9",
      "fromSide": "right",
      "toNode": "d3e4f5a6b7c8d9e0",
      "toSide": "left",
      "label": "Yes",
      "color": "4"
    },
    {
      "id": "d9e0f1a2b3c4d5e6",
      "fromNode": "c2d3e4f5a6b7c8d9",
      "fromSide": "left",
      "toNode": "e4f5a6b7c8d9e0f1",
      "toSide": "right",
      "label": "No",
      "color": "1"
    },
    {
      "id": "e0f1a2b3c4d5e6f7",
      "fromNode": "e4f5a6b7c8d9e0f1",
      "fromSide": "top",
      "fromEnd": "none",
      "toNode": "b1c2d3e4f5a6b7c8",
      "toSide": "left",
      "toEnd": "arrow"
    },
    {
      "id": "f1a2b3c4d5e6f7a8",
      "fromNode": "d3e4f5a6b7c8d9e0",
      "fromSide": "bottom",
      "toNode": "f5a6b7c8d9e0f1a2",
      "toSide": "top"
    }
  ]
}
```

### Defuddle

Use Defuddle CLI to extract clean readable content from web pages. Prefer over WebFetch for standard web pages — it removes navigation, ads, and clutter, reducing token usage.

If not installed: `npm install -g defuddle`

#### Usage

Always use `--md` for markdown output:

```bash
defuddle parse <url> --md
```

Save to file:

```bash
defuddle parse <url> --md -o content.md
```

Extract specific metadata:

```bash
defuddle parse <url> -p title
defuddle parse <url> -p description
defuddle parse <url> -p domain
```

#### Output formats

| Flag | Format |
|------|--------|
| `--md` | Markdown (default choice) |
| `--json` | JSON with both HTML and markdown |
| (none) | HTML |
| `-p <name>` | Specific metadata property |

### Authoring a Digital Garden plugin

A garden plugin is a directory that extends a Digital Garden site: markup
injected into named layout slots, site-wide styles/scripts, and build-time
Eleventy/markdown-it hooks. Plugins are distributed as public GitHub repos
with a `garden-plugin.json` manifest at the repo root, and installed into
`src/plugins/<id>/` of a garden repo. Follow this skill end to end; do not
invent extension points that are not listed here.

#### Where to work

- **Inside a garden or template checkout** (a repo with `.eleventy.js` and
  `src/site/`): create your plugin directly at `src/plugins/<id>/` and it
  runs immediately.
- **Standalone plugin repo**: develop the plugin as its own directory, and
  for testing clone https://github.com/oleeskild/digitalgarden, run
  `npm install`, and symlink or copy your plugin into `src/plugins/<id>/`.

The plugin id must match `^[a-z0-9][a-z0-9-]*$`, must equal the directory
name, and must NOT start with `dg-` (reserved for first-party plugins).

#### Minimal viable plugin

```
src/plugins/reading-time/
  garden-plugin.json
  templates/badge.njk
```

```json
{
  "id": "reading-time",
  "name": "Reading Time",
  "version": "1.0.0",
  "description": "Shows an estimated reading time under the note title.",
  "author": "Your Name",
  "slots": { "notes.header": "templates/badge.njk" },
  "noteSettings": ["dgReadingTime"]
}
```

```njk
{% if settings.dgReadingTime === true %}
<div class="reading-time">{{ ((content | striptags).split(" ").length / 200) | round }} min read</div>
{% endif %}
```

`id`, `name`, `version`, `description`, `author` are required. Everything
else is optional. All declared paths must be relative, use `/`, and
contain no `..` — a violation makes the loader (and installers) reject
the plugin.

#### Slots

Slot templates are plain Nunjucks fragments (no front matter). They are
rendered with the **full Eleventy data cascade** — `meta`, `settings`,
`title`, `tags`, `created`, `updated`, `content`, `collections`, `graph`,
`filetree`, `page` — plus `pluginSettings` (this plugin's resolved
settings). Always self-gate on your own setting: every enabled plugin's
slots render unconditionally.

| Slot | Renders |
|---|---|
| `common.head` / `notes.head` / `index.head` | in `<head>` (all pages / notes / home page) |
| `common.header` / `notes.header` / `index.header` | in `<header>` after title and tags |
| `common.beforeContent` / `notes.beforeContent` / `index.beforeContent` | in `<main>` before the content |
| `common.afterContent` / `notes.afterContent` / `index.afterContent` | in `<main>` after the content |
| `common.footer` / `notes.footer` / `index.footer` | end of `<body>` (scripts, overlays, tooltips) |
| `navbar.actions` | navbar, where the search button sits |
| `filetree.actions` | filetree sidebar below the site title |
| `filetree.beforeTitle` / `filetree.afterTitle` | around the filetree site title |
| `sidebar.top` / `sidebar.bottom` | right-hand sidebar |
| `floating.bottomRight` | fixed stack in the bottom-right corner, filled from the corner upward; core's page panel toggle sits nearest the corner. Render **one element** per template (a button or link), it becomes a flex item and stacks above the previous one |

Manifest form: `"slots": { "<slot>": "file.njk" }` or a list of files.
Use `common.footer` for anything with a `<script>` or overlay markup.

Render order within a slot is the site owner's call, not the plugin's:
plugins render by the `order` number on their entry in
`src/plugins/plugins.json` (lower first, default 0), then by id. In
`floating.bottomRight` a lower order sits nearer the corner. Example:
`{"plugins": {"theme-switcher": {"order": 10}, "random-note": {"order": 20}}}`.

#### Regions (exclusive replacement)

A region replaces a core UI area instead of adding to it — at most one
enabled plugin provides each region (first by id wins; conflicts warn).
Currently: `navigation` (default: the core navbar; the shipped
`dg-filetree` plugin claims it to render the folder-tree sidebar).

```jsonc
"regions": { "navigation": "templates/my-nav.njk" }
```

A custom navigation plugin gets the full data cascade, including the
core-computed `filetree` data structure, and may include core components
(e.g. fall back to `{% include "components/navbar.njk" %}`) and render
sub-slots via `components/pluginSlot.njk`. Users switch navigations by
disabling `dg-filetree` and enabling yours. Read
`src/plugins/dg-filetree/` in the template as the reference.

A navigation plugin MUST render the surfaces other extensions rely on,
in its own markup: the `navbar.actions` and `filetree.actions` plugin
slots (the search button lives there), and the site owner's custom
filetree components —
`{% for imp in dynamics.filetree.beforeTitle %}{% include imp %}{% endfor %}`
plus the same for `dynamics.filetree.afterTitle`. `dg-filetree` does
both; copy its template as the starting point.

#### Build hooks (`"hooks": "index.js"`)

```js
module.exports = {
  // Both optional. context = { settings, manifest, pluginDir }
  setupMarkdown(md, context) { md.use(require("markdown-it-footnote")); },
  setupEleventy(eleventyConfig, context) {
    eleventyConfig.addFilter("myFilter", (v) => v);
    // To emit a page (needs collections), register a virtual template:
    // eleventyConfig.addTemplate("my-page.njk",
    //   require("fs").readFileSync(require("path").join(context.pluginDir, "templates/page.njk"), "utf8"),
    //   { permalink: "/my-page.json", eleventyExcludeFromCollections: true });
  },
};
```

Rules: hooks run at config time in Node; they may only `require` packages
the template already ships (check the template's `package.json`) or pure
JS files vendored inside the plugin dir — plugins cannot add npm
dependencies. Hook changes need a dev-server restart. Thrown errors are
caught and the hook is skipped with a `[plugins]` warning.

#### Settings and per-note flags

```json
"settings": [
  { "key": "label", "name": "Label", "description": "…",
    "type": "text",              // text | boolean | number | select
    "default": "Hello",
    "options": ["a", "b"],       // select only
    "env": "MY_ENV_VAR" }        // optional env fallback
],
"noteSettings": ["dgMyFlag"]
```

- Setting resolution: stored value in `src/plugins/plugins.json` → env var
  (`env` or the key) from the garden's `.env` → `default`. Read them as
  `pluginSettings.<key>` in templates, `context.settings.<key>` in hooks.
- `noteSettings` keys (camelCase, `dg`-prefixed by convention) resolve
  like core note settings: env var of the same name is the global default,
  a note's frontmatter `dg-my-flag: true/false` overrides per note. Read
  as `settings.<key>` in templates.

#### Styles, scripts, assets

- `"styles": ["styles/x.scss"]` — `.scss` compiled per file (`_partials`
  skipped) to `/plugins/<id>/styles/x.css` and linked in `<head>`; plain
  `.css` copied and linked as-is. Prefer the garden's `--dg-*` CSS
  variables for colors/spacing so themes keep working.
- `"scripts": ["assets/client.js"]` — copied and loaded via
  `<script defer>` in `<head>`.
- `"assets": ["assets/"]` — copied to `/plugins/<id>/…`, referenced only
  by your own code.

#### Test before publishing

From the template/garden checkout:

1. `npm install` once, then `npm run dev` — slot template, style, and
   `plugins.json` edits hot-reload; restart after hook or manifest
   changes.
2. Watch for `[plugins] …` warnings in the build log — each one is a
   manifest or runtime problem in your plugin.
3. Build once with the plugin disabled
   (`src/plugins/plugins.json` → `{"plugins": {"<id>": {"enabled": false}}}`)
   and confirm the site is unchanged.
4. If the template has a test suite, `npm test` must stay green.

#### Publish

1. Put the plugin at the **root** of a public GitHub repo
   (`garden-plugin.json` at top level). Suggested repo name:
   `garden-plugin-<id>`.
2. Add a README (what it does, a screenshot, settings) and a screenshot
   file — the community directory shows it.
3. Tag a release matching the manifest version: `git tag v1.0.0 && git push --tags`.
   Installers fetch the latest release tag, falling back to the default
   branch only when no release exists. Every future change: bump
   `version`, tag again.
4. Users can now install it by pasting the repo URL, or manually by
   copying the directory into `src/plugins/<id>/`.
5. To list it in the community directory, open a PR against
   `oleeskild/digitalgarden-plugins` adding one entry to
   `community-plugins.json`:
   `{ "id": "<id>", "name": "…", "author": "…", "description": "…", "repo": "you/garden-plugin-<id>", "screenshot": "screenshot.png" }`.

#### Hard rules

- Never require install-time execution: no postinstall steps, no "run
  this script to finish setup". Installation is file copying only.
- A plugin must never break the build when misconfigured — the loader
  warns and skips, but keep your own code defensive too.
- Don't touch files outside your plugin directory or claim another
  plugin's id. Don't use the `dg-` prefix.
- Plugin code runs in the site build and in visitors' browsers — keep it
  small, readable, and dependency-light so users can audit it.

For deeper reference, read the first-party plugins under `src/plugins/`
in the template repo — `dg-link-preview` is the smallest, `dg-search`
the most complete, and `dg-filetree` the navigation reference.
