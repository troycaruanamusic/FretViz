# Fretboard Trainer · design build (13 Dec 2026), v0.58

The family design system and the 12 Dec conformity mock-up, built into the app. Base: `main` ceb8a0e with PR #43 (the mock-up's docs) under it; branch `design-build-2026-12-13`, PR into `main`. Spec: ChordCharts repo, branch `next`, `docs/family/Family_Design_System.md` §3, §4, §7.2; mock-up record `docs/reviews/Conformity_Mockup_2026-12-12.md` (§1, §4 selector table, §6) and its `harness.patch` (read, not shipped).

Labels: **[F]** fact (measured, computed or read from a source) · **[I]** inference · **[O]** opinion (Claude's call).

## 0. TC's answers and what this round assumed
- 116: the watch-first session has happened (the student tested the app with TC; no feedback yet beyond that he has been using it). TC then asked for the build.
- 120–135: as recommended, as listed in the 12 Dec reply. 120's answer was a question ("what if we removed this toggle altogether and set a standard view or one that auto-adjusts per device?"). [O] Read as: no layout toggle; the window width picks the layout (that is how both lays were specified). Built that way, lay B from 861 px; item 136 asks TC to confirm or to go further with Neck size.
- 93–98, 100, 103, 104: still to come. The build keeps v0.57's behavior for 95 (no Present), 96 (first run: all five windows, split markers), 97 (ruler gray with no position chosen), 100 (links) and 103 (string letters), as the mock-up did; 98 (labels half the marker) is built as the spec and the mock-up set it (item 141).
- The structural pass (item 91 a, step 1) is not built and item 91 is still open, so this round restyles v0.57's four tabs (Scale · Chord · Identify · Modes; Chord's views Voicing · All positions · In key). Learn · Explore is not in the head (no Learn engine yet, TC 19 Nov). Over and Harmony are not built, so items 125, 129 and 131 apply when they are.
- Family order (spec §9: ChordCharts, Chord Paths, the steel app, then this app): this app's build ran first at TC's request.

## 1. What is built
**Tokens and faces** [F]. `core/design.css` carries spec 3.1 for Light, Dark, Stage and High contrast (Stage and High contrast keep their neutrals; the lit grammar applies to all four). The app's names map to the family's: `--text` = ink, `--muted` = mute, `--line` = rule; `--sel` = ink (no gold anywhere); the board (`--panel2`) = panel; fret wires and inlays = edge; the nut = ink. Neutral dots: chord tone = ink, other note = gray, each with its own label color (`--n-ct-lab`, `--n-other-lab`), and `labOn(fill)` in `core/marker.js` gives every tile its label color, so a Light ink tile reads bench-colored (mock-up finding 4). The root's inner frame is drawn in the label's color, so it reads on an ink tile too. Faces, self-hosted in `core/fonts/` and copied beside the page by `build.mjs` (cached by the service worker; the build fails if the CSS names a face that is not there): Fira Sans Condensed 500 / 600 (npm `@fontsource/fira-sans-condensed` 5.x, latin), Fira Sans 400 / 500 / 600 (Google Fonts TTFs cut to the same latin set plus ← → ↔ ≤ ≥), Family Signs by unicode-range (Noto Music ♭ ♮ ♯ 𝄪 𝄫; DejaVu Sans △ ▲ ◇ ○ ← → ↔ ≤ ≥). 101 KB in seven files; `make_fonts.py` remakes them; `LICENSES.txt` holds the OFL and DejaVu licenses. "FT Music" is retired. Type: 12 · 14 · 16 · 20 (+24); weights 400 / 500 / 600; captions 12 / 500 Condensed in sentence case; tabular figures on steppers and fret numbers; marker labels half the marker, 600 Condensed (XS 10 px). Marker corner 20 %; radii 8 / 12; edges 1.5 px (2 px in High contrast).

**Control kit** (`core/ui.jsx`) [F]. `Track` / `Seg` / `SegCtl`: the segmented control, a 1.5 px ink frame, options of equal width (`fit`: as wide as their labels), the chosen option a lit pill inset 3 px (the option's own fill inside a transparent 3 px border, so the frame's full height is its tap area and the fill is measurable). `Sel`: the dropdown with the family chevron 14 px from the right. `Btn`: no fill, 1.5 px ink edge (`quiet`: edge; `warn`: Delete in the warning color with its word); lit when pressed. `Toggle`: a quiet button lit when on. `ArrowBtn`: round 44 px arrows, a spent arrow in the rule color. `Stepper`: − value +. `Tabs`: the tabs as one segmented control (ARIA tabs, arrow keys). `PaneTabs`. `Chip`: a 44 px pill with a drawn ✕ behind a rule. `Sheet`: from the foot, 72 % of the height at most, a sticky head with its title, any head action and Done, a 0.18 scrim, focus kept inside, Escape and the scrim close it, drawn at the end of the page. `Icon`: drawn on a 24 grid at 2 px (‹ › ▲ ▼ ✕ + − ☆ ★ ⋯ ⚙); no typed glyph stands in for an icon anywhere. 44 px on touch; 34 px with a fine pointer (spec 4, this app's own).

**Layout** [F].
- Head, 56 px: Fretboard (Fretboard Trainer from 460 px), ⋯ (Saved, Copy link, Help) and ⚙ (Settings).
- The four tabs: one segmented control under the head; under 600 px each option as wide as its label (122 a).
- The neck first, then its readout, one panel line (124 a): what is on the neck; the filters on, named (or "Whole neck"); the readout's buttons: ‹ › through the list (rows on Scale, voicings on Voicing), Whole neck while a row is chosen, All positions on Voicing, ☆. Pinned with the neck while the two take 60 % of the window height or less; a chosen row's notes (Scale) and In key's strip sit under the readout and come with it. When the buttons leave the text under 150 px (a phone with a row or a voicing chosen) they drop to a second line, so the name keeps its width (item 138).
- Then the view's sentence (133 a) and, under 861 px, two pane tabs, the tab's name · View (132 a): Scale · View, Chord · View. From 861 px both groups sit in rows under a full-width neck (120, lay B). The neck runs the window's width less 16 px a side; everything else keeps the family page, 1,240 px with max(4 vw, 16 px) padding (121 a). The list follows, full width of the page.
- Sheets: Filter (from the View group's Filter button, which counts the filters on; its chips with ✕ and Clear all inside it, 124 a), Settings (Theme a dropdown, 127 a; Hand, Neck size, CAGED colors segmented), Saved (the list, Export, Import). From 861 px a sheet is 600 px wide and centered.
- Help: a page in place of the view (⋯ → Help; ⋯ → Close Help or a tab to leave). Copy link: the share sheet on touch, else "Link copied" at the foot for 2 s.

**Controls on their selector types** (the mock-up's §4 table, as built) [F].

| Control | v0.57 | v0.58 |
|---|---|---|
| Tabs | Underline tabs | Segmented (widths to labels under 600 px) |
| Chord views | Sub-tabs above the view | Segmented, first group of the Chord pane (123 a) |
| Settings, Saved, Copy link, Help | Head buttons; panels | ⚙ → sheet; ⋯ menu → sheet, action, page |
| Theme / Hand / Neck size / CAGED colors | Tracks | Dropdown / segmented / segmented / segmented |
| Key | Gold dropdown | Dropdown, no gold |
| Major / Minor | Gold track | Segmented, lit |
| Scale, Mode, Root, Quality, Parent key, Find a parent key | Dropdowns | Dropdowns with the family chevron |
| Frets | Dropdown, ‹ › beside it | Segmented Full neck · 0–15 · 5 frets · 7 frets; ‹ › stepper on its own line while a window is on (130 a) |
| Dot color, Labels | Track; Labels a dropdown under 700 px | Segmented at every width |
| Position (Chord · All positions) | Seven-cell track with color underlines | Pick tiles: letter over number, the window color as a bar; Off and All |
| Filter | Button opening a panel above the neck | Button with a count → sheet |
| Strings, Highlight | Tracks | Segmented |
| Pick degrees | Chips with a ring | Toggle tiles (degree over note); no All pill (item 140) |
| Other notes | Hidden · Shown | Toggle "Show other notes" (128 a) |
| Summary line, chips, Clear all | Above the neck | The readout under the neck; chips and Clear all in the Filter sheet |
| ▲ ▼ (rows, voicings) | Two buttons in the panel | ‹ › in the readout |
| Note steps ‹ › and step chips | Panel row | ‹ › with pick tiles, pinned under the readout |
| ☆ / ★ | Button, typed-glyph look | Drawn star, filled when saved; round on phones, with its word from 700 px |
| Runs · Positions, Show as, Octaves | Tracks | Segmented |
| Octave up | Hidden · Shown | Toggle "Octave up" |
| Span | − value + | Joined stepper with drawn − + |
| Table sort headers | Text with ▲ ▼ | Kept as headers (list review, items 6 and 72), drawn arrows |
| Voicing filters Type, Strings, Inversion | Tracks | Dropdown, dropdown, segmented |
| Voicing tones row | Chips under the panel | Left out (126 a) |
| In key strip ◀ ▶ | Radio cells with typed arrows | Pick tiles with ‹ › (numeral, name, form; the form's color as a bar) |
| In key Chords, Voicing, Minor scale, Strings, Inversion | Tracks | Segmented |
| Identify Undo · Clear shape | Buttons in the info line | Quiet buttons "Undo", "Clear" in the Shape group |
| Identify names list | Radio rows on cards | List rows, the picked one a 4 px ink bar on band |
| All N voicings in Chord › | Button, typed › | Button with a drawn chevron |
| Modes row details ▸ | Button, typed ▸ | Disclosure with the family chevron (turns on open) |
| Modes' characteristic tone | Gold in High contrast (`--hot`) | Lit, with a ring as the second cue (spec 3.4; item 102) |
| Saved ▲ ▼ · Rename · Delete | Buttons | Drawn arrows · quiet · Delete in `warn` |

**Kept as this app's own** (spec 4) [F]: the five CAGED colors and the Color-safe set (values unchanged, §3), the split marker, the hatch, the ruler, the root frame, the neck drawing (board, nut, frets, inlays, strings by gauge), 34 px controls with a fine pointer, Neck size XS–XL.

## 2. Measures (headless Chrome, `design_build_2026-12-13/capture_build.py`; Light, Dark gives the same positions)
| Frame | Width | Neck top: v0.57 → v0.58 | Controls above the neck | Under 44 px (touch; lists apart) | Pinned (v0.58) | Fret mean, frets 1–12 |
|---|---|---|---|---|---|---|
| Scale, first run | 360 | 627 px (80.4 %) → 116 px (14.9 %) | 19 → 6 | 9 → 0 | yes | 39 → 39 |
| Scale, first run | 390 | 591 px (70 %) → 116 px (13.7 %) | 19 → 6 | 9 → 0 | yes | 43.2 → 43.2 |
| Scale, first run | 834 | 435 px (36.4 %) → 116 px (9.7 %) | 19 → 6 | 6 → 0 | yes | 48 → 48 |
| Scale, first run | 1280 | 325 px (40.6 %) → 106 px (13.3 %) | 19 → 6 | 29 → 31 | yes | 60 → 60 |
| Scale, first run | 1440 | 325 px (36.1 %) → 106 px (11.8 %) | 19 → 6 | 29 → 31 | yes | 68.1 → 68.1 |
| Scale, View pane | 390 | — → 116 px (13.7 %) | — → 6 | — → 0 | yes | — → 43.2 |
| Scale, first row chosen | 390 | 739 px (87.6 %) → 116 px (13.7 %) | 2 → 6 | 11 → 0 | yes | 43.2 → 43.2 |
| Scale, first row chosen | 1280 | 325 px (40.6 %) → 106 px (13.3 %) | 21 → 6 | 40 → 34 | yes | 60 → 60 |
| Chord · Voicing | 390 | 423 px (50.1 %) → 116 px (13.7 %) | 15 → 6 | 3 → 0 | yes | 43.8 → 43.8 |
| Chord · Voicing | 834 | 409 px (34.3 %) → 116 px (9.7 %) | 17 → 6 | 2 → 0 | yes | 43.8 → 43.8 |
| Chord · Voicing | 1280 | 365 px (45.6 %) → 106 px (13.3 %) | 17 → 6 | 36 → 29 | yes | 60 → 60 |
| Chord · Voicing | 1440 | 365 px (40.6 %) → 106 px (11.8 %) | 17 → 6 | 36 → 29 | yes | 68.1 → 68.1 |
| Chord · All positions | 390 | 797 px (94.4 %) → 116 px (13.7 %) | 38 → 6 | 7 → 0 | yes | 43.8 → 43.8 |
| Chord · All positions | 1280 | 365 px (45.6 %) → 106 px (13.3 %) | 40 → 6 | 36 → 39 | yes | 60 → 60 |
| Chord · In key | 390 | 649 px (76.9 %) → 116 px (13.7 %) | 25 → 6 | 3 → 0 | yes | 43.8 → 43.8 |
| Chord · In key | 1280 | 365 px (45.6 %) → 106 px (13.3 %) | 28 → 6 | 26 → 26 | yes | 60 → 60 |
| Identify (open C) | 390 | 280 px (33.2 %) → 116 px (13.7 %) | 9 → 6 | 1 → 0 | no | — → — |
| Identify (open C) | 1280 | 253 px (31.6 %) → 106 px (13.3 %) | 11 → 6 | 11 → 11 | no | — → — |
| Modes | 390 | — → — | — → — | 0 → 0 | no | — → — |
| Modes | 1280 | — → — | — → — | 23 → 23 | no | — → — |
| Filter open | 390 | 945 px (112 %) → — (the page scrolls to the Filter button) | 29 → 0 | 9 → 0 | yes | 43.2 → 43.2 |
| Filter open | 1280 | 442 px (55.3 %) → 106 px (13.3 %) | 29 → 6 | 39 → 41 | yes | 60 → 60 |
| Settings open | 390 | 591 px (70 %) → 116 px (13.7 %) | 32 → 6 | 9 → 0 | yes | 43.2 → 43.2 |
| Settings open | 1280 | 325 px (40.6 %) → 106 px (13.3 %) | 30 → 6 | 42 → 42 | yes | 60 → 60 |
| Saved open | 390 | — → 116 px (13.7 %) | — → 6 | 8 → 0 | yes | — → 43.2 |
| Saved open | 1280 | — → 106 px (13.3 %) | — → 6 | 22 → 50 | yes | — → 60 |
| ⋯ menu open | 390 | — → 116 px (13.7 %) | — → 7 | — → 0 | yes | — → 43.2 |
| Help | 390 | — → — | — → — | 1 → 1 | no | — → — |

On laptops (1,280 and 1,440) the controls are 34 px with a fine pointer (spec 4, this app's own), so they count under 44 px by design. Help's one target under 44 px is the feedback address, a link inside running text. "Filter open" on a phone: the page scrolls to the Filter button before the sheet opens, so the neck's top is not measured there; the sheet's height is (below).

- [F] The neck now starts where the mock-up drew it: 116 px on phones and tablets, 106 px on laptops (the mock-up: 116 / 106), with 6 controls above it (⋯, ⚙ and the four tabs; the mock-up's 8 included Learn · Explore).
- [F] Touch targets under 44 px on phones and tablets: 0 in every frame (the runs and voicings tables' rows and sort headers are counted apart, items 6 and 72). On laptops the controls are 34 px with a fine pointer, as spec 4 keeps for this app.
- [F] Fret spacing is v0.57's at every width (121 a: the neck runs the window less 16 px; at 1,280 px the neck is 1,248 px wide, frets 1–12 average 60.0 px; at 1,440, 1,408 px and 68.1 px).
- [F] Markers: M 26 / 20 px with 13 px labels on a phone, L 30 / 24 with 15 px labels on a laptop (v0.57: 11 px), all 600 Condensed.
- [F] Sheets at 390 × 844: Filter 505 px (60 %), Settings 529 px (63 %), Saved 608 px (72 %, the cap).
- [F] Pinned: every Scale, Voicing, All positions and In key frame at every width. Identify's tap board is not pinned, as in v0.57.
- [F] No page scrolls sideways in any frame.
- Explore tab label widths (Fira Sans Condensed 600, 16 px, read in the page): Scale 35.1, Chord 39.1, Identify 51.8, Modes 43.7 px; at 390 they share 358 px with room to spare. With the structural pass's names the mock-up's measure holds: "Chord finder" needs widths to the labels (122 a, built).

**Labels that wrap or are cut** [F] (the capture script checks every control, caption, readout line, tag, tile, list title and fret number in every frame for text wider than its box, a second line in a one-line control, or a clamped readout line cut short): **none in any v0.58 frame** (360, 390, 834, 1,280, 1,440 px; Light and Dark; sheets and the menu open). Before the readout could wrap, two showed: "C major pentatonic" in two lines and Voicing's detail line cut at two lines, both on a 390 px phone with a row or voicing chosen; the readout's second line (item 138) cleared both.

## 3. Values (checks re-run on the build)
- **Tokens read back from the page** (`check_values_build.py`) [F]: bg, panel, band, rule, edge, gray, ink, mute, warn and focus in Light, Dark, Stage and High contrast equal `tools/family_tokens.json` exactly (no difference in 40 values).
- **`family_tests.py` on a tokens file built from the read-back values** [F]: exit 0; its `Family_Tests.md` is line for line the spec's (the same known misses: High contrast's highlighter ring on ChordCharts; this app's lowest Standard and Color-safe markers against a light board, covered by the tile edge).
- **CAGED color-vision pairs** (lowest ΔE00; typical / deuteranopia / protanopia / tritanopia) [F], v0.57 → v0.58: Standard Light 20.4 / 3.5 / 7.1 / 6.8, unchanged; Standard Dark and Stage 21.6 / 6.9 / 8.7 / 9.3, unchanged; Standard High contrast 23.8 / 5.1 / 5.8 / 12.5, unchanged; Color-safe in every theme 26.9 / 19.6 / 19.2 / 14.5, unchanged.
- **Text contrast** (the audit's crawl, `function_design_audit/scripts/color_crawl.py` and `color_text.py`, adapted for the ⋯ menu and the Filter sheet: `audit_crawl_v058.patch`; 24 states × 4 themes × 2 palettes) [F]: 0 failing pairs in every theme (v0.57: 0, plus 2 disabled and exempt). Lowest passing pair per theme: Dark 4.99 (label on the neutral other-note tile), Stage 4.76 (the same), Light 5.09 (a muted label on a band cell), High contrast 5.32 (label on CAGED C). Report: `contrast_text_after.md`.
- **Non-text** (computed values, 4 themes × 2 palettes, `values_check.json` → `nontext`) [F]: segmented frame, lit fill, quiet edges, fret wires, inlays, strings, nut, focus ring and the warning color pass 3 : 1 (text 4.5 : 1) against their grounds in every theme; every tile label passes 4.5 : 1 on its fill. Under 3 : 1: the CAGED fills and the neutral other-note tile against the Light board (1.37–2.87) and some CAGED fills against High contrast's white board (1.60–2.88). These are the spec's known misses (§5.1), each covered by the tile's 1 px edge (ink at 55 % in Light, black in High contrast; `.fdot`), unchanged from v0.57 in kind. [F] Item 104's "inlays to 3 : 1" is met by the tokens (inlays on `edge` against the board: Light 3.23, Dark 3.57, Stage 3.83, High contrast 21).
- **Behavior** (a Playwright pass on the build, not committed) [F]: 30 checks pass with no page errors: pinned neck on a phone; ‹ › rows and Whole neck; note steps; the View pane; Filter sheet chips, badge count, Clear all, Escape; the Frets window stepper; ☆ save and ★ un-save with Undo; Chord views and Position tiles; In key's ‹ ›; Help open and closed by a tab; Settings Hand and Theme; arrow keys on the tabs; laptop shows both groups and no pane tabs.

## 4. Device checks for TC (`docs/DEVICE_CHECKLIST.md`, lines D1–D10)
Headless Chrome on Linux only: no WebKit, no real device, no iOS font rendering. On the PR's Deploy Preview, Safari and Chrome on iPhone and iPad: the faces load on first open and offline (D1); ♭ ♯ 𝄪 𝄫 ○ → render at letter height (D2); the neck at the top, the readout under it (D3); pinned while the list scrolls, not in landscape (D4); pane tabs (D5); the three sheets rise from the foot, head and Done stay in view, the page behind stays put (D6); the ⋯ menu and Copy link's share sheet (D7); lit = on, no gold (D8); 44 px targets (D9); selects open the iOS picker without zoom (D10).

## 5. Findings
1. [F] The readout cannot stay one 56 px line on a 390 px phone once a row or voicing is chosen: ‹ ›, Whole neck (or All positions) and ☆ take 250–262 px, which left "C major pentatonic" 80 px and wrapped it into two lines. The buttons now drop to a second line in that state (106 px). [O] Keep (item 138).
2. [F] With no Learn engine the head holds no mode switch, so it is the name and two icons; the tabs carry the app's places alone. [I] Learn · Explore drops in without moving the neck (the mock-up measured 116 px with it).
3. [F] Old links with `more=1` opened v0.57's Filter panel; a sheet does not open from a link (item 142). Saved views re-read through the link format, so none breaks.
4. [F] Family Signs needed ○ and the arrows besides the spec's set, for Identify's open string and Condensed text (item 139).
5. [F] Gold left the app with no palette change: the CAGED pairs are unchanged and the Key-against-G and Key-against-A pairs (ΔE 6.4–7.6) no longer exist.

## 6. Decisions for TC (HANDOFF §4, from 136)
136. Item 120, TC's question: a) width alone picks the layout, Neck size stays in Settings (built; recommended) · b) also make Neck size follow every screen change until a size is picked · c) remove Neck size; size from the screen only.
137. Next round: a) the structural pass on the new kit (item 91 a, step 1; recommended) · b) Over first.
138. Readout on a phone with a row or voicing chosen: a) buttons on a second line, 106 px (built; recommended) · b) Whole neck and All positions as icon buttons.
139. Family Signs with ○ and ← → ↔ ≤ ≥ added: a) keep and propose them to the spec (recommended) · b) the spec's set only.
140. Pick without the All pill: a) keep (recommended) · b) add the pill.
141. Item 98 built (labels half the marker): a) confirm (recommended) · b) back to v0.57's sizes.
142. `more=1` links: a) no sheet from a link (built; recommended) · b) open the Filter sheet.

Still open: 93–98, 100, 103, 104 (audit); 72, 86–92; 1, 3, 4, 8, 12, 13, 15, 16, 26–28, 38–42.

## 7. Files
- App: `core/design.css`, `core/ui.jsx`, `core/marker.js`, `core/fonts/`, `build.mjs`; `apps/fretboard/` `main.jsx`, `head.jsx`, `neck.jsx`, `scale.jsx`, `pathlist.jsx`, `chord.jsx`, `atlaschords.jsx`, `chords.jsx`, `atlasidentify.jsx`, `modes.jsx`, `saved.jsx`, `savestar.jsx`, `help.jsx`, `desc.jsx`, `guitar.js`, `about.js`, `version.js`, `app.css`.
- This folder: `capture_build.py` (frames and measures), `check_values_build.py` (tokens, family tests, CAGED, non-text), `measures.json`, `values_check.json`, `tokens_read_back.json`, `contrast_text_after.md`, `audit_crawl_v058.patch`, boards `board_phone_light.webp`, `board_phone_dark.webp`, `board_laptop.webp`, `board_sheets.webp`.
- To redo: build this branch and `main` ceb8a0e (`npm ci && npm run build -- fretboard` in each), then `python3 capture_build.py <this dist> <main dist> <out>` and `python3 check_values_build.py <this dist> <main dist> <ChordCharts docs/family/tools> <out>`.
