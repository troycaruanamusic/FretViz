# Fretboard Trainer · Chord Paths conformity mock-up (12 Dec 2026)

Docs only: no app code changed; the version stays v0.57. Base: `main` ceb8a0e (PR #42 merged). The decided structure (Learn · Explore; Explore = Scale · Chord · Chord finder · Harmony; Over on Scale; Arpeggio under Chord) drawn to the family spec (ChordCharts repo, branch `next`, `docs/family/Family_Design_System.md` §1, §3, §4, §7.2, §10) and to Chord Paths + Moves' layout (artifact `bf43ad26-…`, version `1797117660-192b`, read only).

Labels: **[F]** fact (measured, computed, or read from a source) · **[I]** inference · **[O]** opinion (Claude's call or recommendation). Proposed copy has no second person.

- **Canvas:** https://claude.ai/artifact/VbVaKKjwRYiRXfZLbuNbdZ — one page per screen group (Head and tabs · Scale first run · Scale with Over · Chord · Chord finder · Harmony · Intervals · Learn · Sheets and the ⋯ menu). Each artboard: Light and Dark rows; columns before · after (lay B and lay A at 1280 and 1440) · the matching Chord Paths screen. A dashed line marks where the first screen ends.
- **Folder** `docs/reviews/conformity_2026-12-12/`: `harness.patch`, the capture and check scripts, `measures.json` (126 shots), `chord_paths_measures.json`, `values_check.json` and `tokens_read_back.json`, `board_scale_390.webp` (one artboard, for a quick look on GitHub).
- **TC's answers this round:** 111–119 as recommended (HANDOFF §4).

## 1. What is drawn

**Head, 56 px** [F, drawn]: the name (Fretboard; Fretboard Trainer from 460 px); Learn · Explore as its one segmented switch; ⋯ (Saved, Copy link, Help) and ⚙, the two icon buttons spec 3.8.1 allows. The four Explore tabs: one segmented control directly under it.

**Neck first and pinned** [F, drawn]: the neck right under the tabs; a one-line readout directly under it (what is on the neck, the active filters or Over's relation line, ‹ › through the list, ☆); on a phone the view's sentence, then two pane tabs (the tab's name · View), then the list full width. Over's Degree in key and Harmony's pair strip stay pinned under the readout (items 82 a, 39 a).

**Sheets** [F, drawn]: Filter, Settings and Saved from the foot, 72 % of the height at most, a sticky head with Done, a 0.18 scrim. From 861 px: over the control column (lay A) or centered at 600 px (lay B).

**Values** [F, drawn]: spec §3.1 tokens (Light, Dark), lit = on (an ink fill; segmented options keep the frame's full 44 px as their tap area, the pill inset 3 px, F20 a), no gold (Key a plain dropdown; Major / Minor a lit segment), no filled action, Fira Sans Condensed + Fira Sans self-hosted beside the page (no font host at run time), 12 · 14 · 16 · 20 (+24 for the Chord finder's name), radii 8 / 12, marker corner 20 %, drawn icons on a 24 grid at a 2 px stroke for ‹ › ▲ ▼ − + ✕ ☆ ⋯ ⚙. Kept as this app's own (spec §4): CAGED colors, the split marker, Color-safe, the ruler, the root's inner frame, the neck drawing; 34 px controls with a fine pointer.

**Not decided here, kept as v0.57** (the frames depend on them): item 95 (Present: not drawn), 96 (first-run view: all five windows, split markers), 97 (ruler gray with no position chosen), 103 (string letters on the neck). Item 98 (marker labels half the marker) is drawn as spec §7.2 sets it; XS keeps 10 px.

**Not drawn**: Stage and High contrast (tested only, §4); the runs and voicings lists' own controls (left as v0.57 shapes in the new values; their review is items 6 and 72); Harmony · Chords and Modes; the Learn step list and tap checks; chips with ✕ in the readout (see item 124).

## 2. How (Fact)

A scratch worktree of `main` with `harmony_2026-12-03/harness.patch` (Over and Harmony) and this round's `harness.patch` applied. The patch adds `apps/fretboard/conf.jsx` (head, segmented control, pane tabs, sheet, ⋯ menu, the Learn step) and `conf.css` (written by `make_conf_css.py`; everything under `:root[data-conf]`), and branches the head, Board, Path panel, Voicing panel, Intervals, Chord finder and Settings on `window.__CONF`. Without `__CONF` the same build draws the 3 Dec harness unchanged, which is the "before" for Over and Harmony; every other "before" is v0.57 itself (`main` unpatched).

To redo: `git worktree add /tmp/c ceb8a0e && cd /tmp/c && git apply <repo>/docs/reviews/harmony_2026-12-03/harness.patch && git apply <repo>/docs/reviews/conformity_2026-12-12/harness.patch && npm ci && npm run build -- fretboard`, copy the five Fira woff2 files and Noto Music's "music" subset (npm `@fontsource/fira-sans`, `fira-sans-condensed`, `noto-music`) into `dist/fretboard/fonts/`, then `python3 capture_conformity.py /tmp/c/dist/fretboard <v0.57 dist> <out>`. Checked: both patches on a fresh `main` rebuild the captured page byte for byte. Headless Chrome on Linux only: no WebKit, no real device.

Chord Paths: `make_cp_copy.py` (ChordCharts `docs/family/tools/`) on the artifact's page with local fonts, then `capture_cp.py` (Chords, Scales and the chord editor at 390, 834, 1280 and 1440 px, Light and Dark).

## 3. Measures (Fact; Light and Dark give the same positions)

**Neck top and controls above it** (the audit's counting: every button, select, radio and tab in view, whose bottom is above the neck's top):

| Frame | Width | v0.57 (or 3 Dec harness) | After | Controls above: before → after |
|---|---|---|---|---|
| Scale, first run | 390 × 844 | 591 px, 70.0 % | 116 px, 13.7 % | 19 → 8 |
| Scale, first run | 360 × 780 | 627 px, 80.4 % | 116 px, 14.9 % | 19 → 8 |
| Scale, first run | 834 × 1194 | 435 px, 36.4 % | 116 px, 9.7 % | 19 → 8 |
| Scale, first run | 1280 × 800 | 325 px, 40.6 % | 106 px, 13.3 % (A and B) | 19 → 8 |
| Scale, first run | 1440 × 900 | 325 px, 36.1 % | 106 px, 11.8 % | 19 → 8 |
| Scale, Over on (E maj. pent. over A maj. pent.) | 390 | 681 px, 80.7 % | 116 px, 13.7 % | 25 → 8 |
| Scale, Over on | 834 | 509 px, 42.6 % | 116 px, 9.7 % | 27 → 8 |
| Scale, Over on | 1280 | 385 px, 48.1 % | 106 px, 13.3 % | 27 → 8 |
| Chord · Voicing | 390 | 423 px, 50.1 % | 116 px, 13.7 % | 15 → 8 |
| Chord · Voicing | 834 | 409 px, 34.3 % | 116 px, 9.7 % | 17 → 8 |
| Chord · Voicing | 1280 | 365 px, 45.6 % | 106 px, 13.3 % | 17 → 8 |
| Chord finder (open C) | 390 | 280 px, 33.2 % | 136 px, 16.1 % | 9 → 8 |
| Chord finder | 1280 | 253 px, 31.6 % | 126 px, 15.8 % | 11 → 8 |
| Harmony · Intervals (C, 3rds, 1–2) | 390 | 575 px, 68.1 % | 116 px, 13.7 % | 27 → 8 |
| Harmony · Intervals | 1280 | 365 px, 45.6 % | 106 px, 13.3 % | 30 → 8 |
| Learn, step 1.1.3 (v0.57: the step's link view) | 390 | 521 px, 61.7 % | 112 px, 13.3 % | 18 → 4 |
| Learn | 1280 | 325 px, 40.6 % | 112 px, 14.0 % | 20 → 4 |

- Against the audit and the 9 Dec board: v0.57 591 px (70 %); the 9 Dec board (family values alone) 604 px; the audit's mock-up A 259 px (31 %); this round 116 px (13.7 %). The 8 controls above the neck are Learn, Explore, ⋯, ⚙ and the four tabs.
- Chord Paths, phone: the picture at 64 px; its pane tabs at 498 px (59 %). Here the pane tabs sit at 566 px (67 %) on Scale, 574 on Chord, 674 with Over on and 688 on Intervals, under the pinned extras.
- Pinned: every Scale, Over, Chord, Intervals and Learn frame. The rule measures the neck and its readout (as v0.57 measures summary line and neck); Over's degree row and the pair strip come along, as the panel under the neck does today (item 39 a). The pinned block on a phone: 387 px (Scale), 395 (Chord), 495 (Over), 509 (Intervals). Chord finder is not pinned (as v0.57).
- No page scrolls sideways in any frame.

**Touch targets under 44 px** (390, 360 and 834; not counting the runs table's rows and sort headers): v0.57 9 (Scale), 7 (Over), 3 (Chord), 1 (Chord finder), 3 (Intervals), 7 (Learn view); after **0** in every frame. Left: the runs table's row buttons (28 px tall) and sort headers, 5–6 at 390 (list review, items 6 and 72). With a fine pointer the controls are 34 px, as spec §4 keeps for this app.

**Laptop: fret spacing, marker size, neck width** (Full neck, Neck size L, mean width of frets 1–12):

| | 1280 × 800 | 1440 × 900 |
|---|---|---|
| v0.57 | neck 1,248 px, fret 60.0 px, markers 30 / 24, label 11 px | 1,408 px, 68.1 px |
| Lay B: full-width neck, controls in rows | 1,138 px, fits; fret 54.5 px; markers 30 / 24, label 15 px | 1,125 px, fits; 53.8 px |
| Lay A: 340 px column | 759 px, **scrolls** (frets 0–13 in view); fret 51.6 px | 742 px, scrolls; 51.6 px |
| Lay A at Neck size XS (the size at which the full neck fits) | 759 px, fits; fret 36.0 px; markers 20 / 16, label 10 px | 742 px; 35.2 px |

- Least neck width for the full neck [F, from `guitar.js`]: XS 669, S 785, M 921, L 1,080, XL 1,239 px (with the neck's padding). Frets 0–15: M 735, L 861.
- Neck top on a laptop: 106 px in both lays (v0.57 325).
- The family page is capped at 1,240 px with max(4 vw, 16 px) padding, so the neck in lay B is 110 px narrower than v0.57's at 1280 and 283 px narrower at 1440 (item 121).

**Marker labels** (half the marker, 600 Condensed): phone at M 13 px on 26 px markers (v0.57 11 px); laptop at L 15 px on 30 px (11 px); Chord finder 15 px on 30 px (12 px).

**Sheets at 390 × 844**: Filter 505 px (60 %), Settings 521 px (62 %), Saved 608 px (72 %, the cap). Chord Paths' chord editor 540 px (64 %).

**Explore tabs and "Chord finder"** (Fira Sans Condensed 600, 16 px, text widths read in the page): Scale 35.1, Chord 39.1, Chord finder 82.1, Harmony 60.0 px.
- Equal widths (spec 3.7): each option 90 px at 390 with 24 px of padding; "Chord finder" needs 106 and is cut. At 360 (82 px) "Harmony" is cut too.
- Widths to the labels: 312 px of the 350 inside the frame at 390 (296 of 320 at 360 with 10 px padding): every label whole. **Drawn** under 600 px.
- "Finder": fits at 390; at 360 "Harmony" is still cut. At 15 px "Chord finder" needs 101 px: does not fit.
- Cost of widths to the labels [F]: options of 71 / 75 / 118 / 95 px in place of four of 90; spec 3.7's "equal width" holds for this one control above 600 px only.

**Values read back from the page and tested** (`check_values.py`):
- Chrome tokens in Light and Dark (bg, panel, band, rule, edge, gray, ink, mute, focus) equal `tools/family_tokens.json` exactly.
- `family_tests.py` run on a tokens file built from those read-back values writes a `Family_Tests.md` identical to the spec's (370 contrast rows; the same 5 known misses: High contrast's highlighter ring on ChordCharts; this app's lowest Standard and Color-safe markers against a light board, 1.37–2.02, each covered by the tile edge).
- CAGED, lowest pair ΔE00 (typical / deuteranopia / protanopia / tritanopia), before → after: Standard Light 20.4 / 3.5 / 7.1 / 6.8 → unchanged; Standard Dark 21.6 / 6.9 / 8.7 / 9.3 → unchanged; Color-safe (both themes) 26.9 / 19.6 / 19.2 / 14.5 → unchanged. The same figures as the spec's `Family_Tests.md` rows 72–75.

## 4. Selector table: every v0.57 control to a type (spec §1.5, §3.6)

Types: Segmented (2–5 values, one in force, short labels) · Dropdown (6+ values, or long or grouped labels) · Pick tiles (musical objects by sight, symbol + second line) · Toggle (one thing on or off) · Toggle tiles + All (several of a small set) · ‹ › stepper (previous / next in an ordered list, with Sort and ⇅) · Joined stepper (an amount) · Chips (items added and removed). Plus actions (a button with a 1.5 px ink edge), icon buttons and sheets. **Drawn** = in the harness frames.

| Control | Today (v0.57) | Type | Why | Drawn |
|---|---|---|---|---|
| Tabs: Scale · Chord · Chord finder · Harmony | Underline tabs | Segmented, under the head | The Explore places, four short values (F13 a, 114 a) | Yes |
| Learn · Explore (new) | — | Segmented, in the head | The app's primary mode switch (spec 3.8.1) | Yes |
| Settings | Gear + word in the head; a dropdown panel | Icon button ⚙ → sheet | Head: two icons at most | Yes |
| Saved | Head button; replaces the tab | ⋯ menu item → sheet | Head: two icons at most; an editor in a sheet | Yes |
| Copy link | Head button | ⋯ menu item (action) | Same | Yes |
| Help | Head button; replaces the tab | ⋯ menu item → page | Same; Help stays a page | Yes |
| Theme | Four-cell track | Dropdown | Four values, but "High contrast" (88 px of text) leaves no room in an equal 88 px cell on a phone (item 127) | Yes |
| Hand | Two-cell track | Segmented | Two values | Yes |
| Neck size | XS–XL track | Segmented | Five short values | Yes |
| CAGED colors | Standard · Color-safe track | Segmented | Two values | Yes |
| Key | Gold dropdown | Dropdown, no gold | 12 roots (F5 a: no gold) | Yes |
| Major / Minor | Gold track | Segmented, lit | Two values | Yes |
| Scale | Dropdown (13, grouped) | Dropdown | Many values | Yes |
| Mode | Dropdown (7) | Dropdown | Seven values | Not in a frame (first run is Pentatonic) |
| Over (3 Dec: button opening a panel) | — | Dropdown (None, Scale's chord, Chords, Scales) | Grouped, many values; inline in the Scale pane | Yes |
| Over root | Dropdown | Dropdown | 12 roots; shown only while Over is on (item 125) | Yes |
| Numbers from | Two-cell track | Segmented | Two values; shown only while Over is on | Yes |
| Degree in key (Over) | Seven-cell track I–vii° | Segmented, seven equal cells | Seven short numerals in one row; the spec's 2–5 rule is exceeded, pick tiles would double the row's height in the pinned block (item 129) | Yes |
| Frets range | Dropdown (Full neck, 0–15, 5-fret window, 7-fret window) | Segmented: Full neck · 0–15 · 5 frets · 7 frets | Four short values (item 130) | Yes |
| Frets window ‹ › | Two buttons around "0–6" | ‹ › stepper | Previous / next | Yes (View pane) |
| Position (Chord · Arpeggio) | Seven-cell track with color underlines | Pick tiles: letter over number, the window color as a bar | Musical objects picked by sight; a position swatch takes a shape apart from a note tile (spec 3.3) | No |
| Dot color | CAGED · Neutral track | Segmented | Two values | Yes |
| Labels | Track; a dropdown under 700 px | Segmented at every width | Three short values | Yes |
| Filter | Button "Strings · Highlight · Other notes ▾" opening a panel above the neck | Button "Filter" (count badge when on) → sheet | An editor in a sheet | Yes |
| Strings (Filter) | Five-cell track | Segmented | Five short values | Yes |
| Highlight | All · Chord tones · Pick track | Segmented | Three values | Yes |
| Pick degrees | Chips with a ring when picked | Toggle tiles + All | Several of a small set on at once | No |
| Other notes | Hidden · Shown track | Toggle: "Show other notes" | One thing on or off (item 128) | Yes |
| Summary line and filter chips with ✕, Clear all | Above the neck | The readout under the neck; filters named in its second line, cleared in the Filter sheet | A key next to the picture (spec 3.8.4); one line (item 124) | Yes (no filter on in the frames) |
| ▲ ▼ (rows, voicings) | Two buttons in the panel | ‹ › stepper in the readout | Previous / next in an ordered list | Yes |
| Whole neck | Button | Action button in the readout, while a row is chosen | Clears the chosen row | No (no row chosen in the frames) |
| ☆ / ★ | Button with a typed-glyph look (drawn SVG) | Toggle (icon), star filled when saved | One thing on or off | Yes |
| ‹ › note steps and step chips | Buttons and chips | ‹ › stepper; the chips as pick tiles | Previous / next; notes picked by sight | No |
| Runs · Positions | Two-cell track | Segmented | Two values | Values only |
| Octave up | Hidden · Shown track | Toggle | One thing on or off | No (values only) |
| Show as Rows · Cards | Two-cell track | Segmented | Two values | Values only |
| Octaves 1 · 2 | Two-cell track | Segmented | Two values | Values only |
| Strings (runs list) | Dropdown | Dropdown | Many string sets | Values only |
| Span − Any + | Stepper | Joined stepper | An amount | Values only (drawn − +) |
| Table sort headers | Buttons with ▲ ▼ | Sort dropdown and ⇅ (spec 3.6) | Ordered list; the table header stays as a laptop shortcut [O] | No (item 6 / 72) |
| Voicing · Arpeggio | Sub-tabs | Segmented, first group of the Chord pane | Two values; the neck stays at one height on every tab (item 123) | Yes |
| Chord: Root | Dropdown | Dropdown | 12 roots | Yes |
| Chord: Quality | Dropdown, grouped | Dropdown | Many, grouped | Yes |
| Arpeggio (Voicing panel) | Button | Action button in the readout | Opens the chord's arpeggio | Yes |
| Voicing filters: Type | Six- or seven-cell track | Dropdown | Six or more values | No |
| Voicing filters: Strings | Track up to 10 cells | Dropdown | Up to ten values | No |
| Voicing filters: Inversion | Track (All, Root, 1st, 2nd, 3rd) | Segmented | Five short values | Values only |
| Chord finder tap cells | Cells on the tap board | Targets in a drawing (24 px at least; 44 where the row allows) | Drawing targets (spec 3.9.4) | Yes (rows 44 px at 390) |
| Undo · Clear shape | Buttons | Action buttons ("Clear") | Actions | Yes |
| Names list | Radio rows on cards | List rows; the picked row a 4 px ink bar on `band` | Spec 3.6 selection grammar | Yes |
| All N voicings in Chord › | Button | Action button, drawn chevron | Action | Values only |
| Intervals · Chords · Modes | Sub-tabs | Segmented, first group of the Harmony pane | Three values (item 123) | Yes |
| Interval: 3rds · 4ths · 6ths · 10ths | Four-cell track | Segmented | Four values | Yes |
| Strings (Intervals: pairs + All) | Five- or six-cell track | Segmented up to five; the 3rds' six values exceed the rule [O: keep segmented, one control for every interval; item 131] | — | Yes |
| Pair strip I–vii (Intervals, In key) | Radio cells with ◀ ▶ | Pick tiles with ‹ › stepper | Objects by sight, previous / next | Yes (drawn arrows) |
| Saved: ▲ ▼ move, Rename, Delete | Buttons | Icon buttons (drawn arrows); actions; Delete in `warn` with its word | Spec 3.5 | Yes (Delete not in `warn` in the harness) |
| Saved: Export, Import | Buttons | Action buttons | Actions | Yes |
| Learn step ‹ › (new) | — | ‹ › stepper | Previous / next step | Yes |
| Open in Explore (new) | — | Action button | Action | Yes |
| Modes chart: Notes · Degrees, row details ▸ | Track; button | Segmented; a disclosure with the family chevron | — | No (Harmony · Modes not drawn) |

## 5. Findings

1. [F] **The laptop column costs the neck.** At 1280 and 1440 a 340 px column leaves 759 / 742 px: the full neck fits only at XS (markers 20 / 16 px, labels 10 px). Lay B keeps L and a whole neck (1,138 px). Chord Paths' wheel is square; the neck is a long horizontal drawing. [O] Lay B for this app, argued as a spec §4 exception (item 120).
2. [F] The family page cap (1,240 px, padding max(4 vw, 16 px)) makes the neck narrower than v0.57's on every laptop (fret mean 54.5 vs 60.0 px at 1280; 53.8 vs 68.1 at 1440) (item 121).
3. [F] "Chord finder" does not fit four equal options at 390 (or "Harmony" at 360). Widths to the labels fit both (item 122).
4. [F] Light Neutral dots: a chord tone becomes an ink fill (`#17212B`), so its label needs the bench color; the harness does it in CSS. The build needs a label color per fill, not one ink for every tile.
5. [F] Over's three controls take about 180 px of the Scale pane even with Over off; showing Root and Numbers from only while Over is on passes layer check 3 ("invisible when off") (item 125).
6. [F] **The curriculum outline's pilot links open the wrong view.** They use `labels=notes` (not a value: the app reads `labels=name`) and leave out `show=scale`, so steps 2–4 of lesson 1.1 open C major pentatonic with degree labels (no B or F on the neck). The Learn frame uses `?key=C&show=scale&range=0-15&dots=neutral&labels=name` (item 134; touches item 88).
7. [F] The Intervals pinned block (neck, readout, two-row pair strip) is 509 px on a 390 × 844 phone, 60.3 %: pinned by the neck-and-readout rule, not by a whole-block rule.
8. [F] The runs table's rows (28 px) and sort headers stay under 44 px; the list review (items 6, 72) is their place.
9. [I] The view's sentence under the readout (as Chord Paths' hint over its pane tabs) moves it from under the tab bar (30 Nov decision): flagged as a Reverses line (item 133).

## 6. Decisions for TC (HANDOFF §4, from 120)

Settled this round: 111–119 as recommended; 107–110 by 118 a (TC's 9 Dec "all a" on F2, F5, F8, F13).

120. Laptop layout from 861 px: **a) lay B, the full-width neck with the controls in rows under it, argued as a spec §4 exception for this app** · b) lay A, the 340 px column (the full neck at XS only, or a scrolling neck) · c) A for Chord finder and Learn only.
121. Page width on a laptop: **a) the neck runs the window's width less 16 px a side (as v0.57); the controls and lists keep the 1,240 px cap** · b) the family cap for everything (fret mean 54.5 px at 1280, 53.8 at 1440).
122. Explore tabs on phones: **a) options as wide as their labels under 600 px, equal above (drawn)** · b) "Finder" (reverses item 80's name; "Harmony" still cut at 360) · c) equal widths with "Chord finder" cut.
123. Chord and Harmony sub-views: **a) the first group of the tab's pane, under the neck (drawn; the neck at one height on every Explore tab)** · b) a second segmented row above the neck (+52 px on Chord and Harmony).
124. The readout: **a) one panel line: what is on the neck, the active filters named (or Over's relation line), ‹ › through the list, ☆; the chips' ✕ and Clear all move to the Filter sheet's head** · b) keep chips with ✕ as the readout's second line.
125. Over in the Scale pane: **a) one dropdown (None first); Root and Numbers from appear while Over is on (drawn)** · b) as 3 Dec, always shown, grayed for None.
126. The Voicing panel's tones row (R C · 3 E · 5 G): **a) left out; the title keeps "no 5th" and Labels: Notes names the tones on the neck** · b) a second line in the readout (+24 px pinned).
127. Theme in Settings: **a) a dropdown (drawn)** · b) a segmented control with widths to the labels.
128. Other notes: **a) a toggle, "Show other notes" (drawn)** · b) Hidden · Shown segmented, as now.
129. Degree in key (Over): **a) seven equal segmented cells, as drawn (one row in the pinned block)** · b) pick tiles with the chord's name as a second line (+20 px pinned).
130. Frets: **a) a segmented control, Full neck · 0–15 · 5 frets · 7 frets; the window's ‹ › on its own line while a window is on (drawn)** · b) a dropdown, as now.
131. Intervals Strings with six values (3rds): **a) keep one segmented control for every interval** · b) a dropdown for every interval.
132. Pane tab names: **a) the tab's name · View (Scale · View, Chord · View, Harmony · View), as Chord Paths' Chords · View** · b) Choose · View on every tab.
133. Reverses: the view's sentence under the tab bar (TC 30 Nov) → under the readout, over the pane tabs: **a) yes (drawn; 0 px above the neck)** · b) keep it under the tabs (+40–60 px above the neck).
134. Pilot links (curriculum outline, Unit 1): **a) Claude corrects them in the Project doc (labels=name, show=scale) before the pilot** · b) leave them.
135. Netlify Deploy Previews for docs-only PRs (Fact: PR #43's commits carry `[skip netlify]`; Netlify built deploy-preview-43 anyway): **a) leave it, previews cost no credits** · b) `[skip netlify]` in future docs-only PR titles (a forum report, not checked).

Still open and not decided here: 93–98, 100, 103, 104 (audit); 116's question, whether the watch-first session has happened; 72, 86–92; 1, 3, 4, 8, 12, 13, 15, 16, 26–28, 38–42.

## 7. Limits

Headless Chrome on Linux; no WebKit, no real device, no iPhone or iPad font rendering. Light and Dark drawn; Stage and High contrast tested only through `family_tests.py`. The lists keep their v0.57 shapes in the new values. Chord Paths was read at version `1797117660-192b` (newer than the baseline's `1796715767-50f9`); where its values and spec §7.5 differ, the spec's are used.
