# Known bugs

This file is for tracking only. It sits outside src/site, so it is not part of the site build and is not published on the site.

## Open

### 1. Character sheet: printing layout

- Page: /sheet/ (all four pages: Substance, Tactics & Gear, Identity, Exterior).
- Seen: 2026-11-30, in the hard test of PR #14 (Chrome, Save as PDF).
- What happens: the sheet prints across about 11 sheets of paper. Cards split across page breaks. The large text boxes on Identity (Description, Personality, History) take a full page each. The portrait note is hidden in print on purpose.
- What works: all data does print. Nothing is lost.
- Cause (suspected): the print rules in src/site/styles/hunter-sheet.scss only hide the top bar and force a page break between pages. The text boxes keep their 60vh minimum height, and the cards are not kept together.
- Priority: low, not planned now.
