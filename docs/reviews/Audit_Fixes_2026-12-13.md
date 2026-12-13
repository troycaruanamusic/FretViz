# Fretboard Trainer · audit fixes round (13 Dec 2026), v0.60

HANDOFF §4 item 150 a: the settled audit items 95 b, 96 a, 97 a, 100 a, 103 a and 104 a (`docs/reviews/Function_Design_Audit.md` §3, §5, mock-ups C and D), with the favicon (item 151, PR #45). No new control. Branch `audit-fixes-2026-12-13`, stacked on PR #46 (v0.59, branch `structural-pass-2026-12-13`) with PR #45 (`favicon-2026-12-13`) merged in, as TC chose (stack, don't merge); PR into `main`. Until #46 and #45 merge, this PR also lists their commits.

Labels: **[F]** fact (measured, computed or read from the code) · **[I]** inference · **[O]** opinion (Claude's call).

## 0. TC's answers (13 Dec)
- 143–150: all as recommended (a). 150 a is this round.
- Stack on PR #46 and the favicon branch, don't merge (TC's choice in this session).
- Lessons plan and curriculum guide: parked until after Beta testing (TC). Recorded in HANDOFF §4 and BACKLOG §7; item 156 asks whether that also parks the link pilot (88, 89).
- Favicon: item 143 of PR #45 is renumbered 151 (143 is the structural pass's item; both were written the same day).

## 1. What is built [F]
- **95 b. First run on a wide display:** a window 1,600 px wide or more (scroll bar included) opens 0–15 at XL (`guitar.js` `firstView`, `WIDE_W`). Neck size keeps following the screen until a size is picked. Measured at 1,600 × 900: marker labels 15 → 17 px, mean fret 76 → 97 px; at 1,920: 117 px. 1,599 px keeps v0.59's (Full neck at L).
- **96 a. First run: Position 1 C lit** (`main.jsx`): the bare address (no link) opens Position 1, the open C shape in one color with the rest as open squares; the address reads `?pos=1`. A link keeps its own Position (none when it has no `pos`). Until Learn is built.
- **97 a. The ruler as the color key** (`neck.jsx`): with no position chosen and CAGED dots, every ruler span is in its window color (v0.59: gray); with Neutral dots it stays gray; a chosen position still lights its own span only.
- **100 a. Links open to fit the screen** (`url.js` `FIT_RANGE`, `main.jsx`): an address or link with no Frets value opens the Frets that fit the screen (phone 7-fret window at M, iPad 0–15, laptop Full neck, wide display 0–15), and the link leaves Frets out while it equals the screen's fit, so a shared link fits each reader's screen; a Frets picked other than the fit is written. A phone on its side scrolls to the neck on open for links too.
  - Claude's call (item 153): a link's Position, run or voicing that lies outside the fit is not dropped: Frets moves to hold it on open (a window slides to it, centered; wider content takes 0–15 or Full neck). Once, on open; the first tap or key ends it, so later Key or Position changes behave as before. Without this, the pilot's links to a Position above fret 6 (`?key=A&pos=1`) lost the Position on a phone.
- **103 a. String labels** (`core/ui.jsx` `StrLab`): every neck (Scale and Arpeggio, Voicing, Harmony · Chords, Chord finder's string buttons) shows the number beside the open note, "1 e" to "6 E", the number in the label's color, the note muted. Card mini necks keep the letter alone (16 px column; item 155).
- **104 a. Small fixes.** Already done in v0.58 and confirmed here: 44 px targets on phones, inlays at 3 : 1 (edge), "Filter" button with a count, the readout in place of the summary line and panel hint, Saved rows leading with the name, Chord finder's name at 24 px, the Modes disclosure chevron. Built in this round:
  - Nut substitutes: the hatch (stripes 1.2–1.9 : 1 against their fill) is replaced by a dashed ring in the text color 2 px outside the tile (13.5–21 : 1 on the board in all four themes); the open square keeps its dashed edge, so "dashed" means "moved from below the nut" in both looks (item 154). `HATCH` retired; the `--h-*` tokens stay until the combining pass.
  - Step tiles (a run's notes under the readout): the swatch is a tab at the tile's start in the window's color with its letter (two letters stacked where two windows share the note), 12 px 600 in the tile label color; the window is also in the tile's title.
  - Help in sections that open (`help.jsx`): the first paragraph stays in view; Using the app, Scale tab, Chord tab, Chord finder tab, Harmony tab, Feedback, Privacy and Changes start closed, Examples open; each heading is a 44 px disclosure with the family chevron; Feedback · Privacy · Changes jump links open their section. Body text stays 14 px.
- **Favicon** (PR #45, item 151 a): the G·E split marker, `icons/favicon.svg` and `favicon-32.png`, linked in `index.html` and cached by the service worker.
- **Copy:** Help (Shared controls, Positions, Under the neck, Markers), the change list (v0.60), README, HANDOFF, CHANGELOG, BACKLOG, DEVICE_CHECKLIST D17–D24.

## 2. Checks
- **Build data check** [F]: passes, the link check (23 links) included. In the build (Node) the link default stays Full neck, so the table still tests v0.41–v0.59 redirects.
- **Behavior** (`check_behavior.py`) [F]: 63 of 63 pass, no page errors: the 36 structural-pass checks re-run on v0.60, and 27 for this round (first run Position 1 C with no split markers; 0–6 on a phone; 0–15 at XL at 1,600 px and Full neck at 1,599; a link with no Frets fits the phone and one with Frets keeps it; the ruler in color with CAGED dots and gray with Neutral; a linked Position, run and voicing outside the fit slide the window; after a tap a Key change drops a Position outside Frets as before; a phone on its side scrolls a link to the neck; dashed rings, no hatch; "CA" on a two-window tile; string labels on the Scale neck and Chord finder; Help sections, jump link, 44 px headings; the tab icon linked).
- **Frames and measures** (`capture_build.py`; v0.59 before, v0.60 after; 360, 390, 834, a phone on its side 844 × 390, 1,280, 1,440, 1,600, 1,920 px; Light and Dark; 116 shots, no console errors) [F]: no label wraps or is cut, no sideways scroll; neck top unchanged (116 px phones and iPad, 106 px laptops); controls above the neck 6 → 6; touch targets under 44 px on phones 0 → 0.

| Frame | Width | v0.59 → v0.60 | Note |
|---|---|---|---|
| First run, the address | 390 | `?range=w7-0` → `?pos=1` | Position 1 C; Frets is the fit, so not written |
| First run, pinned neck block | 390 | 384 → 488 px (45 → 58 % of 844) | the window row's readout (106 px) and step tiles; still pinned (60 % rule) (item 152) |
| First run, pinned neck block | 834 / 1,280 | 384 → 440 / 426 → 482 px | step tiles |
| First run, frets and labels | 1,600 | Full neck at L (15 px labels, 76 px frets) → 0–15 at XL (17 px, 97 px) | 95 b |
| Ruler spans in color, no position, CAGED dots | 390 / 1,280 | 0 of 11 → 11 of 11 | 97 a |
| `?p=chord&cv=all` on a phone | 390 | Full neck → 0–6 | 100 a |
| `?key=A&pos=1` on a phone | 390 | Full neck, Position 1 → frets 8–14, Position 1 | 100 a, item 153 |
| A link on a phone on its side | 844 × 390 | scroll 0 → 116 px (the neck at the top) | 100 a |
| Nut substitutes, `?key=A&pos=1` | 1,280 | 7 hatched → 7 dashed rings | 104 a |

- **String labels at every Neck size** (`check_string_labels.py`; XS–XL on a 390 px phone; Scale, Voicing with a muted string, Harmony · Chords, Chord finder) [F]: 990 labels, none outside its column; "1 e" is 13–14 px wide against columns of 19 (XS) to 34 px (XL).
- **Values** (`check_values_build.py`, re-run unchanged) [F]: tokens equal `family_tokens.json` in all four themes; `family_tests.py` exit 0 and its report line for line the spec's; CAGED and non-text results unchanged from v0.59. No token changed.

## 3. Device lines for TC (`docs/DEVICE_CHECKLIST.md`, D17–D24)
Headless Chrome on Linux only. On the PR's Deploy Preview:
- D17. iPhone, the bare address (type it, no link): Position 1 C, one red shape; the ruler names 1 C in red; the readout reads Position 1 C with the note tiles under it; the neck stays pinned while the page scrolls.
- D18. A projector or a display 1,600 px wide or more, bare address, no Neck size picked before: frets 0–15 at XL; labels readable from the back of the room. (A Neck size picked before in that browser wins; clear it in Settings or use a private window.)
- D19. iPhone: open a link copied on a laptop (Full neck): it opens in the 7-fret window. A link with a Position high on the neck (Key A, Position 1): the window slides to frets 8–14, the Position kept.
- D20. iPhone on its side: open a link; the page scrolls to the neck.
- D21. Scale with no position (Position: Off, CAGED dots): every ruler span in its window color; Dot color Neutral: gray.
- D22. Every neck's string labels read 1 e … 6 E, on one line, at XS and XL.
- D23. Key A, Position 1 on an iPad: notes moved from below the nut have a dashed ring; choose a run that crosses windows: each note tile shows its window letter(s) on its color.
- D24. Help: sections closed except Examples; a heading opens one; Feedback · Privacy · Changes open theirs; the browser tab shows the split G·E icon.

## 4. Findings
1. [F] Position 1 C as the first run chooses the window's row, so the first screen also shows the row's readout and step tiles: the pinned block is 104 px taller on a phone (item 152).
2. [F] Without item 153, 100 a dropped a linked Position or run that lies above fret 6 on a phone; with it, Frets moves to hold them once, on open.
3. [F] A link's Frets is now written only when it differs from the writer's screen fit; a phone's 7-fret window at 0–6 is not written, so a laptop opens that link at Full neck. A view meant to stay in a window should be saved after sliding it, or with Frets picked by hand.
4. [F] `--h-*` (the hatch colors) are no longer used; they stay in `core/design.css` for the combining pass's token list.
5. [I] The dashed ring sits where the step ring does (2–4 px outside the tile); on the stepped note the solid step ring covers it.

## 5. Decisions for TC (HANDOFF §4, from 152)
152. First run, Position 1 C with its row chosen (readout and step tiles under the neck, the block 104 px taller on a phone): a) keep (built) · b) light Position 1 without choosing its row (a new state: the shape lit, the readout as Whole neck).
153. A link's Position, run or voicing outside the screen's fit: a) Frets moves to hold it, once, on open (built) · b) drop it, as Frets outside a range always did.
154. Nut substitutes: a) dashed ring outside the tile (built; 13.5–21 : 1) · b) stripes darkened to 3 : 1 against the fill (the label then crosses dark stripes) · c) no cue (Help only).
155. Card mini necks (Voicing cards, run cards): a) letters only, as the 16 px column holds (built) · b) numbers only · c) number and letter, the column widened.
156. Lessons and curriculum parked until after Beta: a) the link pilot with the student (items 88, 89) is parked too · b) the pilot goes ahead; only the lesson plan, curriculum guide and Learn build are parked.

Recommended: 152 a, 153 a, 154 a, 155 a, 156 a.

## 6. Files
- App: `apps/fretboard/` `guitar.js` (first run), `url.js` (`FIT_RANGE`), `main.jsx` (Position 1 C, fit on open, the side-phone scroll), `neck.jsx` (ruler, dashed ring, Position fit), `scale.jsx` and `pathlist.jsx` (run fit), `atlaschords.jsx` (voicing fit, string labels), `chords.jsx`, `atlasidentify.jsx` (string labels), `caged.js` (HATCH retired), `help.jsx` (sections), `app.css`, `about.js`, `version.js`; `core/ui.jsx` (`StrLab`), `core/design.css`, `core/marker.js` (comments); favicon files from PR #45.
- This folder `docs/reviews/audit_fixes_2026-12-13/`: `capture_build.py`, `check_values_build.py`, `check_behavior.py`, `check_string_labels.py`, `measures.json`, `values_check.json`, `tokens_read_back.json`, boards `board2_phone.webp` (before · after at 390), `board2_wide.webp` (1,600 and the dashed ring), `board2_dark.webp`.
- To redo: build this branch and d8f5b44 (`npm ci && npm run build -- fretboard`), then `python3 capture_build.py <this dist> <d8f5b44 dist> <out>`, `python3 check_values_build.py <this dist> <d8f5b44 dist> <ChordCharts next docs/family/tools> <out>`, `python3 check_behavior.py <this dist>`, `python3 check_string_labels.py <this dist>`.
