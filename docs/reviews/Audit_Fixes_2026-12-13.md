# Fretboard Trainer · audit-fixes round (13 Dec 2026), v0.60

HANDOFF §4 item 150 a: the settled audit items 95 b, 96 a, 97 a, 100 a, 103 a and 104 a, built in one short round before Over, no new control; the favicon (item 151, PR #45) folded in. Base: branch `structural-pass-2026-12-13` (PR #46, v0.59, open, not merged); branch `audit-fixes-2026-12-13`, PR into `main`, stacked on PR #46 (the PR shows #46's commit until #46 merges). Sources: `docs/reviews/Function_Design_Audit.md` (items 95–97, 100, 103, 104; mock-ups C and D); `docs/reviews/Structural_Pass_2026-12-13.md` §2, §6.

Labels: **[F]** fact (measured, computed or read from the code) · **[I]** inference · **[O]** opinion (Claude's call).

## 0. TC's answers (13 Dec) and what this round assumed
- 143–150: as recommended (143 a, 144 a, 145 a, 146 a, 147 a, 148 a, 149 a, 150 a). 150 a sets this round.
- The favicon: settled 13 Dec as option A (the G·E split marker) on its own branch, numbered 143 there; the structural pass also used 143, so it is **item 151** here. Folded in by merging `favicon-2026-12-13` (PR #45) into this branch; PR #45 can close unmerged once this PR merges.
- PR #46 was not merged when the round started, so the branch starts from its head (d8f5b44) rather than `main`.

## 0a. After TC's answer (13 Dec, later)
A second chat built this round from the same prompt (branch `audit-fixes-2026-12-13-b`, not opened as a PR). TC kept this PR and took two parts of that build, ported here as one commit (item 152 c, item 155 c):
- **Frets in links:** the link leaves Frets out while it equals the writer's screen fit and writes any other value. A laptop link at Full neck now fits a phone (it carried `range=0-21` before the port); a phone link at its fit (0–6) opens a laptop at Full neck. The pre-v0.60 saved-view pass (`keepFull`) runs once per browser (`ft:frets60`), so a view saved later at the fit keeps fitting; the starter views carry no Frets value.
- **String labels:** one line, number and open note, "1 e" to "6 E" (was number over letter, capitals). 990 labels at XS–XL inside their columns (`check_string_labels.py` from the other build, on this one).
- Checks after the port: `check_round.py` 54 of 54 (expectations moved to the rule; three checks added: a laptop link fits a phone, the one-time saved-view pass, one-line labels inside the column), `check_behavior.py` 36 of 36, the build's link check, `capture_round.py` re-run (116 shots, no console errors, no label wraps or cuts; `measures.json` replaced).
Sections below describe the build as first made; where they differ, this section holds.

## 1. What is built [F]
**95 b · a room's screen at first run** (`guitar.js` `firstView`, `WIDE_W`). A window 1,600 px wide or more (and 500 px tall or more) opens 0–15 at Neck size XL, the largest labels the app draws (17 px); the rule reads the window's own width, so a desktop scroll bar does not move a 1,600 px window under it. 1,599 px and narrower are unchanged. Neck size still follows the screen until a size is picked (v0.51). From the audit's own figures (0.58 arcminute per px of label at 5 m on a 100-inch 1080p image), the label goes from 8.7 arcminutes (v0.58–v0.59, L, 15 px) to 9.9 at 5 m, and reads at 16 arcminutes to about 3.1 m (was 2.7 m) [F, computed]. As the audit said, not enough alone: Present (95 a) is still the room fix.

**96 a · first run on Position 1 C** (`main.jsx` `FIRST_POS`). A bare address opens the Scale tab on Position 1 C: the open C shape in one color, the other notes open squares, the window named and lit on the ruler. Until Learn is built (decision 51). A link is read as written (no Position added).

**97 a · the ruler as the color key** (`neck.jsx`, the `rulerCells` call). With no position or run chosen, each span takes its window's color whenever the dots carry window colors (Dot color: CAGED); gray with Neutral dots. All, a chosen position and a chosen run are as before.

**100 a · links fit the screen** (`url.js`, `main.jsx`, `neck.jsx`, `scale.jsx`).
- A link with no Frets value opens the Frets that fit the screen, as a bare address does (a phone: the 7-fret window 0–6 at M). Back, Forward and saved views read it the same way.
- A phone on its side scrolls the neck and its readout to the top once at load for a link too (v0.52 did it for a bare address only).
- [O] To keep the fit from undoing choices, the app now writes every Frets value, Full neck included (`range=0-21`; Full neck was the unwritten default to v0.59). So a link or saved view made in the app keeps its Frets, and a reload keeps Full neck on a phone; only links that name no Frets (older Full-neck links, hand-written lesson links) fit. Saved views saved before v0.60 with no Frets value were saved on Full neck, so each takes `range=0-21` once (`keepFull`). Item 152.
- [O] While Frets is fitted, a window slides up to the lowest place that holds the link's Position or run, rather than drop it: `?key=A&show=scale&pos=1` on a phone opens frets 6–12 with Position 1 C; a run at frets 7–12 opens 6–12. A link with its own Frets keeps v0.59's rule (a Position or run outside it is dropped). Found by the frames: without it, a lesson link's position above fret 6 was lost on a phone. Item 153.
- `linkcheck.js`: three rows added (26 links): no Frets reads as fit; `range=0-21` kept; a window kept with its Position.

**103 a · strings by number and letter** (`neck.jsx` `StrLab`, `app.css` `.sl`). Every full neck (Scale, Chord · Arpeggio, Chord · Voicing, Harmony · Chords, Chord finder's board) labels each string with its number over its letter, two 12 px lines in the label column, so the column and the neck keep their widths (fret widths unchanged in every frame). [O] The letter is a capital (1 E … 6 E): the number now tells string 1 from 6, and the small "e" was the smallest text on the neck (audit §4). Mini cards (the lists' Cards view, 26 px rows) keep their letters (item 158). Item 155.

**104 a · the small-fixes batch.**
| Fix | Status |
|---|---|
| Touch widths to 44 px | Met in v0.58; 0 targets under 44 px on touch in every frame of this round [F] |
| Inlays to 3 : 1 | Met in v0.58 (inlays on `edge`: 3.23–21 : 1) [F] |
| Hatch to 3 : 1, or cut | **Cut** (this round). Two stripes cannot reach 3 : 1 against each other while the label keeps 4.5 : 1 on both: on G (Dark, luminance 0.60) the darker stripe would need luminance 0.17 or less, where the dark label falls to 3.7 : 1 [F, computed]. The note keeps its window's fill and takes a 2 px dashed ring outside its edge in the text color, the dash a filtered-out substitute already has (DS-01). Item 154 |
| The window's letter on the step-chip swatch | **Built** (`pathlist.jsx` `.pwin`): the color bar became a tag with the window's letter on its color (two letters where a note sits in two windows) |
| Summary line and panel hint hidden while they repeat | Superseded by v0.58's readout (124 a): there is no summary line or standing hint |
| Filter button reads "Filter" | Met in v0.58 (with a count) |
| Saved rows lead with the name | Met in v0.58 (name 16 / 600 first; ▲ ▼ Rename Delete as quiet edges) |
| Help in sections | **Built** (`help.jsx` `Sec`): the opening paragraph, then sections that open (Using the app, Scale tab, Chord tab, Chord finder tab, Harmony tab, Examples, Feedback, Privacy, Changes), each a 44 px row with the family chevron; Examples open; a jump link opens its section. Help on a 390 px phone: 7,120 → 1,143 px; at 1,280: 4,036 → 936 [F]. Item 157 |
| Identify's chord name larger | Met in v0.58 (Chord finder's readout, 24 px display size) |
| ▸ on Modes becomes ▾ | Met in v0.58 (the family chevron, turned while open) |

**Favicon (item 151)**: `icons/favicon.svg` and `favicon-32.png` linked by the page, cached by the service worker (the build copies every icon); `icon.svg` stays the manifest and home-screen placeholder (item 13).

**Copy**: Help (Shared controls: first run, links, fitted windows; Positions: the dashed ring and the ruler; Markers: the ring and string labels), the change list (v0.60 line), code comments. No new control: the Help sections are disclosures of the kit's kind; the window tag and the ring are marker looks.

**Not built**: Present (95 a), Over, Harmony · Intervals, Learn · Explore.

## 2. Checks
- **Build data check** [F]: the link check passes, 26 links (23 + 3 for v0.60); open-position, pattern and change-list checks pass.
- **This round's behavior** (`check_round.py`, Playwright on the build) [F]: **52 of 52** pass, no page errors. First run at 390, 834, 1,280, 1,600 and 1,920 px (Position 1 C, the Frets and tile size per width, the ruler lighting 1 C only); 1,600 px with a fine pointer gets 0–15 at XL, 1,599 px keeps Full neck at L; the ruler in four states; links with and without Frets at 390, 1,280 and 1,600; a fitted window sliding to a link's Position and run, an explicit window still dropping them; Full neck surviving a reload on a phone; landscape links scrolling to the neck; a pre-v0.60 saved view keeping Full neck and its ★; string labels on the four kinds of neck; a nut substitute's dashed ring with no stripes; step chips naming their window with no wrap or cut; Help sections (only Examples open; a jump link and a tap open one); the favicon linked and served.
- **Structural behavior, re-run** (`check_behavior.py`, a copy of the structural pass's with two expectations moved) [F]: **36 of 36**. Moved: a v0.58 view saved on Full neck now reads `?p=chord&cv=all&range=0-21` (it read `?p=chord&cv=all`); Help names v0.60. The unchanged script gives 35 of 36, the one miss being that first line.
- **Structural frames, re-run unchanged** (`structural_2026-12-13/capture_build.py`, v0.60 after, v0.59 before; 160 shots, no console errors) [F]: neck top unchanged in every frame (116 px to 834, 106 from 1,280); no sideways scroll; no label wraps or cuts except the neck's string labels, which that script counts as one-line `.slab` and which are two lines by design (312 hits); this round's script checks each line instead. Targets under 44 px: unchanged on touch (0); +3 at 1,280 and 1,440 on the first-run and Saved frames (Position 1 C adds ‹ › and Whole neck to the readout; 34 px with a fine pointer, by design).
- **First-run and link frames** (`capture_round.py`; 390, 834, 1,280, 1,600 px and a phone on its side; Light and Dark; v0.59 before, v0.60 after; 116 shots, no console errors) [F]:

| Frame | Width | v0.59 → v0.60 | Note |
|---|---|---|---|
| Neck top, every neck frame | 390, 834 | 116 → 116 px | unchanged |
| Neck top, every neck frame | 1,280, 1,600 | 106 → 106 px | unchanged |
| First run, Frets / size | 390 · 834 · 1,280 · 1,600 | 0–6 M · 0–15 M · Full L · Full L → same, same, same, **0–15 XL** | Position 1 C at every width |
| First run, pinned block | 390 | 384 → 488 px (58 % of 844), pinned | Position 1 C: Whole neck drops the readout's buttons to a second line (item 138) and the notes row pins under it. Item 156 |
| First run, pinned block | 1,600 × 900 | 426 → 524 px (58 %), pinned | XL rows |
| First run, fret mean 1–12 | 1,600 | 76.1 → 96.6 px | 0–15 at XL |
| Link `?key=G&show=scale` | 390 | Full neck, scrolls sideways → 0–6, whole | item 100 a |
| Link `?key=A&show=scale&pos=1` | 390 | Full neck → 6–12, Position 1 C kept | item 153 |
| Same link, phone on its side | 844 × 390 | board at 116 px → 0 (scrolled to the neck) | item 100 a |
| Fret widths, every neck | all | unchanged | string labels stay in their column |
| Help, page height | 390 · 1,280 | 7,120 → 1,143 · 4,036 → 936 px | sections closed |
| Labels that wrap or are cut | all | none | each string-label line, `.pwin` and section heads checked |
| Sideways page scroll | all | none | |

- **Values** (`structural_2026-12-13/check_values_build.py` re-run unchanged; ChordCharts `next` b400adf `docs/family/tools`) [F]: tokens in all four themes equal `family_tokens.json` (no difference); `family_tests.py` exit 0, its report line for line the spec's; CAGED ΔE pairs unchanged; the same 19 known non-text misses as v0.59 (CAGED fills and the neutral other-note tile on the Light and High-contrast boards, each covered by the tile edge). No token changed: the hatch's `--h-*` tokens stay in `design.css`, unused, for the next token pass. The new ring is the text color on the board (the text pair, over 4.5 : 1 in every theme); the window tag's letter takes `labOn` as every tile does.

## 3. Device lines for TC (`docs/DEVICE_CHECKLIST.md`, D17–D23)
Headless Chrome on Linux only: no WebKit, no real device, no projector. On the PR's Deploy Preview:
- D17. iPhone, bare address (a private tab, so nothing is stored): Scale on Position 1 C, frets 0–6, the 1 C span lit on the ruler; the readout and the notes row pinned with the neck.
- D18. iPhone, a link with no Frets (`?key=G&show=scale`): the 0–6 window; `?key=A&show=scale&pos=1`: frets 6–12 with Position 1 C; turned on its side, both open scrolled to the neck.
- D19. iPhone: choose Full neck, reload: still Full neck. Copy link, open it on the iPad: Full neck there too.
- D20. Projector or a 1,600 px or wider window (laptop on HDMI, a private window): 0–15 at XL. From the back of the room: can the labels be read, and from how far (for item 95's Present round).
- D21. Any neck: string labels 1 E … 6 E, number over letter, nothing clipped at XS and XL.
- D22. Scale, Major / Ionian in A, Position 1: the notes moved from below the nut carry a dashed ring; a run chosen: each note chip shows its window letter on its color.
- D23. Help on the iPhone: sections closed but Examples; a tap opens one; Feedback, Privacy and Changes at the top open their sections. The tab icon (Safari tab and bookmarks): the G·E split marker.

## 4. Findings
1. [F] Without a slide, a link's Position or run above fret 6 was dropped on a phone once links fit the screen (the frames showed it); built as item 153.
2. [F] With Full neck as an unwritten default, fitting links would also have moved a phone's Full neck to the 7-fret window on every reload and reopened saved Full-neck views at 0–6; built as item 152.
3. [F] Position 1 C on a phone pins 488 px of 844 (58 %): the readout's Whole neck takes a second line and the notes row comes with it. Still under the 60 % rule, which measures the neck and readout (322 + 106 = 428 px, 51 %); the first screen shows the neck, its readout, the notes row and the sentence.
4. [I] Lesson-pilot links (item 88) with no Frets now open on a phone at the 7-fret window, and a bare-address step opens Position 1 C. Moot for now: TC parked the lessons and the link pilot until after Beta testing (13 Dec, after this round was built); 100 a still serves any shared link.
5. [F] The hatch could not meet 3 : 1 with legible labels (computed above); the dashed ring carries the cue by shape, not color.

## 5. Decisions for TC (HANDOFF §4, from 152)
152. (Settled c, see §0a.) Links and Frets: a) the app writes every Frets value, Full neck included; a link with none fits the screen; pre-v0.60 saved views with none keep Full neck (built) · b) Full neck stays unwritten, so Full-neck links, reloads and saved views on a phone open the fitted window.
153. A link's Position or run outside the fitted window: a) the window slides up to the lowest place that holds it (built) · b) dropped, as with an explicit window.
154. Nut substitutes: a) a dashed ring outside the edge, the hatch cut (built) · b) no cue · c) the hatch back, under 3 : 1.
155. (Settled c, see §0a.) String labels: a) number over letter, capitals (1 E … 6 E; built) · b) a lowercase e on string 1 · c) one line ("1 e"), the label column about 10 px wider.
156. Phone first run, pinned block 488 px (58 %) with Position 1 C: a) keep (built) · b) no notes row for the first-run position until a row is tapped.
157. Help sections: a) Examples open, the rest closed (built) · b) all closed · c) Using the app open too.
158. Mini cards (Cards view): a) letters only, as before (built; 26 px rows) · b) numbers there too.

Recommended: 152 a, 153 a, 154 a, 155 a, 156 a, 157 a, 158 a.

## 6. Files
- App: `apps/fretboard/` `guitar.js` (`firstView`, `WIDE_W`), `main.jsx` (fit, `readLink`, `FIRST_POS`, `fitted`, `keepFull`, the landscape scroll), `url.js` (Frets default "fit"), `neck.jsx` (`StrLab`, ruler, ring, the window slide), `scale.jsx` (the run slide), `pathlist.jsx` (`chosen0`, the step-chip tag), `caged.js` (`HATCH` gone), `chords.jsx`, `atlaschords.jsx`, `atlasidentify.jsx` (string labels), `help.jsx` (sections, copy), `app.css`, `linkcheck.js`, `about.js`, `version.js`; `icons/favicon.svg`, `icons/favicon-32.png`, `index.html` (PR #45).
- This folder `docs/reviews/audit_fixes_2026-12-13/`: `check_round.py`, `check_behavior.py` (the structural one, two expectations moved), `capture_round.py`, `measures.json` (this round's frames), `measures_structural_rerun.json`, `values_check.json`, `tokens_read_back.json`, boards `board_phone.webp` (first run, light; a link, dark; v0.59 · v0.60 at 390), `board_wide.webp` (1,600 first run; nut substitutes at 1,280), `board_chips_help.webp` (step chips; Help at 390), `board_landscape.webp`.
- To redo: build this branch and d8f5b44 (`npm ci && npm run build -- fretboard`), then `python3 check_round.py <this dist>`, `python3 check_behavior.py <this dist>`, `python3 capture_round.py <this dist> <d8f5b44 dist> <out>`, `python3 ../structural_2026-12-13/capture_build.py <this dist> <d8f5b44 dist> <out>`, `python3 ../structural_2026-12-13/check_values_build.py <this dist> <d8f5b44 dist> <ChordCharts next docs/family/tools> <out>`.
