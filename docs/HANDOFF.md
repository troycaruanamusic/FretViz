# Fretboard Trainer · handoff

State carried between chats. Created 29 Nov 2026 (the repo had no handoff file; round records up to Round G live in the claude.ai Project "Guitar Fretboard Trainer App" as `claude/fretboard-trainer-*.md`). Keep this file short; detail goes in the round record or the review it names.

## 1. State (13 Dec 2026, the v0.60 audit-fixes round)
- 13 Dec 2026, **v0.60 · audit fixes** (item 150 a: 95 b, 96 a, 97 a, 100 a, 103 a, 104 a; favicon item 151 folded in): PR into `main`, branch `audit-fixes-2026-12-13`, stacked on PR #46 (v0.59, open; the PR shows #46's commit until #46 merges) with PR #45 (favicon) merged in, so #45 can close unmerged. First run on Position 1 C; 1,600 px and wider open 0–15 at XL; the ruler colored whenever the dots are; links with no Frets fit the screen (the app now writes every Frets value; a fitted window slides to a link's Position or run); landscape links scroll to the neck; strings labeled number over letter; nut substitutes a dashed ring (hatch cut); step chips name their window; Help in sections. No new control. Record `docs/reviews/Audit_Fixes_2026-12-13.md`; scripts in `docs/reviews/audit_fixes_2026-12-13/`. Device pass: not run (lines D17–D23 added).
- 13 Dec 2026, **v0.59 · structural pass** (item 91 a, step 1): PR into `main`, branch `structural-pass-2026-12-13`, on `main` 354e713 (PRs #43 and #44 merged, v0.58). Tabs Scale · Chord · Chord finder · Harmony; Chord = Voicing · Arpeggio (Pick by, Numbers from cut); Harmony = Chords (In key moved, caption Type, Arpeggio button) · Modes (shared Key); every v0.41–v0.58 link and saved view opens where its view now lives (`linkcheck.js`, run by the build). No new control. Record `docs/reviews/Structural_Pass_2026-12-13.md`; scripts in `docs/reviews/structural_2026-12-13/`. Device pass: not run (lines D11–D16 added).
- 13 Dec 2026, **v0.58 · design build** to the family spec and the 12 Dec conformity mock-up: PR into `main`, branch `design-build-2026-12-13`, stacked on PR #43 (docs; the PR shows #43's commits until #43 merges). Family tokens in all four themes, Fira Sans Condensed + Fira Sans and Family Signs self-hosted (`core/fonts/`), the control kit in `core/ui.jsx` (segmented, dropdown, toggle, edge-only buttons, round ‹ › and − + steppers, pick tiles, chips, sheet, drawn icons), the neck first and pinned with a readout under it, pane tabs on phones, lay B on laptops, Filter / Settings / Saved as sheets, ⋯ menu. On v0.57's tabs: the structural pass (item 91) is not built. Record `docs/reviews/Design_Build_2026-12-13.md` (measures, values, labels, device checks); scripts in `docs/reviews/design_build_2026-12-13/`. TC's answers this round: §4 conformity section. Device pass: not run.
- `main` = 4632423 (v0.56 app; PR #38, Feedback / privacy, merged).
- v0.57 · Layout round on TC's 30 Nov feedback: PR #39 into `main`, branch `layout-v057-2026-11-30`. Settings menu (gear: Theme, Hand, Neck size XS–XL, CAGED colors Standard · Color-safe); Filter (Strings · Highlight · Other notes); Dot color in the bar; sticky neck at every width (60 % rule); one sentence per view; ★ un-saves with Undo; American spelling; feedback address set; left-handed researched (no rendering change). Record: `docs/CHANGELOG.md` v0.57.
- Device pass: not run (TC, 30 Nov). None of v0.51–v0.57 has been on a real device or WebKit. The checklist covers v0.51–v0.57; run it on this PR's Deploy Preview.
- Production publishes from the `production` branch; PRs into `main` get Deploy Previews.
- 2 Dec 2026, docs only: overlay (Over) mock-up, branch `overlay-mockup-2026-12-02` on `layout-v057-2026-11-30`. Record `docs/reviews/Overlay_Mockup_2026-12-02.md`; canvas https://claude.ai/artifact/4XNUewAPLmnwD2m7K3VPSB. Concept, curriculum, Harmony lab and arpeggio rounds of 2 Dec: Project docs `claude/fretboard-trainer-{overlay-concept,curriculum-concept,layer-rule-harmony,harmony-workbook-check,arpeggios-decisions}-2026-12-02.md`. Decisions 45–76 in §4.
- 5 Dec 2026, docs only: function-first design audit of v0.57 (`main` b85ab1c), PR #41 into `main`, branch `docs-function-design-audit-2026-12-05`, stacked on PR #40 (the PR shows #40's two commits until #40 merges). Record `docs/reviews/Function_Design_Audit.md`; mock-ups A–D, eye-path figures, contact sheets, measures and scripts in `docs/reviews/function_design_audit/`. One of four parallel audits (ChordCharts, Fretboard Trainer, steel app, Tuner); a combining pass follows. New items 93–106 in §4; proposed changes in BACKLOG §6. Nothing built.
- 9 Dec 2026, docs only: the family combining pass. The canonical spec is in the ChordCharts repo (`docs/family/Family_Design_System.md`, ChordCharts PR #194); this repo holds the pointer `docs/family/README.md` (where the spec lives, this app's "Spec value replaces audit value" table and keep-specific list). It answers items 99, 101 and 102, pending TC (new items 107–110 in §4). PR into `main`, branch `docs-family-design-system-2026-12-09`. Nothing built; `main` = bcf0b37 (PRs #40 and #41 merged).
- 12 Dec 2026, docs only: Chord Paths conformity mock-up (TC's 111–119 as recommended). The decided structure (Learn · Explore; Explore = Scale · Chord · Chord finder · Harmony) drawn to the family spec and Chord Paths' layout: the neck first and pinned, a readout under it, controls in two pane tabs, Filter / Settings / Saved as sheets; laptop lays A and B measured. Record `docs/reviews/Conformity_Mockup_2026-12-12.md` (selector table, measures); harness patch (on top of the 3 Dec one), scripts and measures in `docs/reviews/conformity_2026-12-12/`; canvas https://claude.ai/artifact/VbVaKKjwRYiRXfZLbuNbdZ. New items 120–135 in §4; 107–110 and 111–119 settled. Nothing built; the design build waits for the watch-first session (56, 116 a) and items 93–104.
- 3 Dec 2026, docs only: Harmony tab and Over update mock-up on the same branch (PR #40; `main` = b85ab1c, PR #39 merged). Record `docs/reviews/Harmony_Mockup_2026-12-03.md`; canvas pages "Over · 3 Dec" and "Harmony · 3 Dec" on the same canvas. Decisions 46–48 and 73–85 settled; the curriculum outline's 74–77 renumbered 86–89; new 90–92 in §4.

## 2. Where things are
- Audit fixes (13 Dec, v0.60): `docs/reviews/Audit_Fixes_2026-12-13.md`; its folder `docs/reviews/audit_fixes_2026-12-13/` (`check_round.py`, `check_behavior.py`, `capture_round.py`, measures, values, boards).
- App: `apps/fretboard/`, shared core `core/`, build `build.mjs` (README has the file map).
- Structural pass (13 Dec, v0.59): `docs/reviews/Structural_Pass_2026-12-13.md`; its folder `docs/reviews/structural_2026-12-13/` (`capture_build.py`, `check_values_build.py`, `check_behavior.py`, `check_readout_names.py`, measures, boards). The link-redirect table: `apps/fretboard/linkcheck.js` (run by the build).
- Family design system (9 Dec): `docs/family/README.md` points to the spec in the ChordCharts repo and holds this app's table.
- Design build (13 Dec, v0.58): `docs/reviews/Design_Build_2026-12-13.md` (what is built, the controls on their types, measures, labels, values, device checks); its folder `docs/reviews/design_build_2026-12-13/` (`capture_build.py`, `check_values_build.py`, measures, values, boards). Faces: `core/fonts/` (`make_fonts.py`, `LICENSES.txt`).
- Chord Paths conformity mock-up (12 Dec): `docs/reviews/Conformity_Mockup_2026-12-12.md`; its folder `docs/reviews/conformity_2026-12-12/` (harness patch to apply after `harmony_2026-12-03/harness.patch`, capture and check scripts, `measures.json`).
- Reviews: `docs/reviews/`. Function-first design audit (5 Dec): `docs/reviews/Function_Design_Audit.md` (job statement, eye path, inventory with Keep / Change / Cut, tests, ranked changes, notes for the combining pass); its folder `docs/reviews/function_design_audit/` holds mock-ups `mock_A`–`mock_D`, `eyepath_*.png`, `sheets/`, `data/` (contrast, color vision, type, legibility, touch, density) and `scripts/`. Harmony tab and Over update mock-up: `docs/reviews/Harmony_Mockup_2026-12-03.md` (harness patch, capture script, interval check and measures in `docs/reviews/harmony_2026-12-03/`; its patch replaces the overlay one). Overlay mock-up: `docs/reviews/Overlay_Mockup_2026-12-02.md` (harness patch, capture script and measures in `docs/reviews/overlay_2026-12-02/`). Color-safe (color-vision) CAGED mock-up: `docs/reviews/CVD_CAGED_Mockup_2026-11-29.md` (scripts and figures in `docs/reviews/cvd_caged_2026-11-29/`; shipped figures `figures_shipped.txt`, build screenshots `capture_build.py`). Competitor and user-voice review: `docs/reviews/Competitor_User_Voice_2026-11-29.md`; its coded rows `docs/reviews/competitor_2026-11-29/coded_comments.csv` and the Sheet https://claude.ai/artifact/HYAh5TV2jao7GUvBRzngqJ
- Changes by round: `docs/CHANGELOG.md`. Planned work: `docs/BACKLOG.md`. Device pass: `docs/DEVICE_CHECKLIST.md`.

## 3. Scope and standing decisions (TC)
- Fingered guitar, standard tuning only (25 Nov; restated 29 Nov). Open and slide tunings go to the steel and dobro app.
- Tuner and metronome are separate apps (26 and 29 Nov).
- Four tabs: Scale · Chord · Chord finder · Harmony (v0.59; Scale · Chord · Identify · Modes from 25 Nov to v0.58), one neck with a sortable list under it (E9 Chord Finder model, 25 Nov). Chord: Voicing · Arpeggio; Harmony: Chords · Modes, Intervals to come (91 a). Links keep their words: `p=identify`, `cv=all`; `p=harmony` always writes `hv`.
- Markers: rounded squares, corner 20 %; the root an inner frame in the label's color; CAGED colors used directly; labels half the marker, 600 Condensed (XS 10 px). A nut substitute: its window's fill and a dashed ring outside the edge (v0.60; the hatch is cut). Strings on a neck: number over letter (v0.60, 103 a).
- First run and links (v0.60, items 95 b, 96 a, 100 a): a bare address opens Scale on Position 1 C (until Learn, 51), Frets and Neck size from the screen (1,600 px and wider: 0–15 at XL). A link with no Frets value fits the screen too, and a fitted window slides to hold the link's Position or run; the app writes every Frets value (Full neck = `range=0-21`). The ruler names each window in its color whenever the dots carry window colors (97 a).
- Family values (TC, 12 Dec, items 107–110 via 118 a; built in v0.58): no gold (Key a plain dropdown, Major / Minor lit); the tabs as one segmented control; on = an ink fill; no filled action; marker corner 20 %; Fira Sans Condensed + Fira Sans at 12 · 14 · 16 · 20 (+24), self-hosted; drawn icons. They replaced "gold for Key and Major / Minor" and the 29 Nov tab look.
- Layout (v0.58, TC 12–13 Dec, items 111–135): head = name, ⋯ (Saved, Copy link, Help) and ⚙; Learn · Explore joins it once the Learn engine exists. The Explore tabs one segmented control (widths to the labels under 600 px). The neck first, its readout directly under it (what is on the neck, the filters named, ‹ › through the list, ☆); then the view's sentence (133 a), then the controls: on a phone two pane tabs (the tab's name · View), from 861 px rows under a full-width neck (120 a, lay B; 121 a: the neck runs the window less 16 px a side, everything else the family 1,240 px page). Filter, Settings and Saved are sheets; Filter's chips (✕) and Clear all live in its sheet (124 a). Sub-views (Chord's three) are the first control of the pane (123 a).
- No lessons in or linked from the app for now (TC 13 Dec): the lessons plan, curriculum and link pilot are parked until after Beta testing (items 49–57, 62, 63, 66, 77, 86–89, 92 parked with them). The app explains itself: the controls and layout do the directing. Help stays succinct and minimal, only what the layout cannot say, as in TC's TheoryViz app (TC 13 Dec).
- Copy: concise, matter of fact, no second person. Strings by number everywhere. American spelling in everything a reader sees and in docs from 30 Nov (Color, Gray); code names and the link format keep their old spelling so old links open (TC 30 Nov).
- Settings (v0.57, TC 30 Nov; a sheet since v0.58): Theme (a dropdown, 127 a), Hand, Neck size (XS S M L XL; XS has 10 px labels), CAGED colors (Standard · Color-safe), all per browser, not in links. Frets stays with the view (in links). View: Position (All positions, pick tiles), Frets (segmented, ‹ › under it while a window is on, 130 a), Dot color (CAGED · Neutral), Labels (segmented at every width), Filter (a sheet: Strings · Highlight · Show other notes (a toggle, 128 a); Highlight = All · Chord tones · Pick, Chord tones kept on Scale).
- Sticky neck when the neck and its readout take 60 % of the window height or less, at every width (TC 30 Nov; v0.58 measures neck + readout).
- One sentence per view, under the readout since v0.58 (133 a; was under the tab bar); one muted line per control in Filter only (TC 30 Nov).
- ★ un-saves (a favorites toggle, Undo); the Saved list, rename and notes stay (TC 30 Nov).
- Left-handed: mirror what left-handed teaching material mirrors (pictures of the neck), keep reading order where it keeps it (TC 30 Nov; v0.57 research: v0.52 already does this).
- Feedback: troycaruanamusic@gmail.com "for now", mail only (TC 30 Nov).
- Competitor review answers (TC, 29 Nov):
  - Never copy another app's design exactly; features, principles and practices that work well may be taken on.
  - `docs/HANDOFF.md`, `docs/CHANGELOG.md`, `docs/BACKLOG.md` stay in the repo.
  - Before-stable order accepted (BACKLOG §1). Left-handed neck before stable; built before the device pass (29 Nov).
- Left-handed round (TC, 29 Nov): mirror the fret axis on every neck, card and ruler, kept per browser; landscape phone = §4 item 7 a (scroll the neck to the top once on a bare address under 500 px tall).
  - Color-vision-safe CAGED option: mock-up round, then an added choice; default palette unchanged. Built in v0.55 (TC 29 Nov, items 18–21): per browser not in links, one set for all four themes, every place CAGED colors appear. Since v0.57: Settings → CAGED colors: Color-safe.
  - Saved views v1 as scoped (review §5.3); a bare address keeps opening the default view.
  - Starter views: the four Help Examples appear in Saved on first run and stay in Help.
  - Sound after stable (closes audit decision 15).
  - Naming and clearance round before any store listing.
  - Self-test: planned, after stable (supersedes the review's recommendation not to plan one).
  - Competitor screenshot check: wanted; Claude runs it (item 5 a, TC 30 Nov), after v0.57 so it compares the new layout.
  - Reddit pass: not run.
- Earlier decisions: the Project's round records.

## 4. Decisions needed (cumulative; answered items are removed, except 45–92, kept with their status at TC's request, 2 Dec; 93–106 added 5 Dec)
Answered 13 Dec, second round (TC, "as recommended"): 143–150 a (150 a built in v0.60 with 95 b, 96 a, 97 a, 100 a, 103 a, 104 a); 151 a (favicon) built in v0.60.
Answered 13 Dec (TC, "all as recommended"): 136–142 a; 91 a (this pass is step 1); audit 93 (contexts confirmed; the lesson display, projector or TV, size and farthest seat, still to say), 94 (built in v0.58), 95 c, 96 a, 97 a, 98 a (= 141 a), 100 a, 103 a, 104 a. 95 b, 96, 97, 100, 103 and 104 are settled, not built (item 150).
Answered 30 Nov and built in v0.57: 5 (a, Claude runs the screenshot check: next round), 10 (research; see below), 17 (b), 25 (address), 29–37. Superseded by the Settings menu: 11, 22–24.

1. Round G calls 1–5, Round F calls 1–5, Round E calls 1–4 (Claude's calls in those round records): confirm, or name the ones to change.
3. Price model, when store work starts (no recommendation beyond no subscription, no ads).
4. Hands-on test: who the seven users are; run after BACKLOG §1 items 1–4 (recommended) or on the current build now.
6. Runs-list cut (54 → 17 for C Ionian): kept for later (Round G); no answer needed now.
7. Landscape phone: a built in v0.52. Still open: b) a compact bar under 500 px tall (captions hidden, fewer rows; mock-up first), only if the device pass says so. No answer needed now.
8. First-run sizes (v0.51; v0.57 names): upright phone 7-fret window at M; iPad portrait 0–15 at M; a 1,024 px projector Full neck at M; 1,280 px Full neck at L; phone on its side S; since v0.60 (95 b) 1,600 px and wider 0–15 at XL, and links with no Frets value fit the same way (100 a). Confirm, or name a change.
9. Device pass: TC runs `docs/DEVICE_CHECKLIST.md` (iPhone, iPad, Android, projector; it covers v0.51–v0.57) and sends the ✗ lines. Not run as of 30 Nov; run it on the v0.57 PR's Deploy Preview. Recommended: before the hands-on test (BACKLOG §1 item 8).
12. New version after a deploy (v0.53): a) downloads in the background and runs from the next open, with no notice (built) · b) a "New version · Reload" line when one is ready. Recommended: a until the hands-on test says otherwise.
13. App icon (v0.53): a) keep the placeholder until the naming round, then design the final one (recommended) · b) design it now · c) change the placeholder (say what).
15. Where ☆ sits on views with no line under the neck (v0.54): a) All positions and In key: at the right end of the summary line (built); Modes: no ☆ · b) a slim line under the neck holding ☆ only (+44 px on a phone) · c) ☆ on the summary line on every view. Recommended: a.
16. Phone head (v0.54): a) under 460 px the title reads Fretboard, so the head stays one row from 390 px (built; v0.57's gear is narrower than the Theme button, still one row at 390, two at 360 and 375 as before) · b) full title, Saved and Copy link as icons · c) full title, two-row head. Recommended: a.
26. With no feedback address (now set): in the release round, a) keep the warning only · b) make the production build fail when it is empty. Recommended: b in the release round.
27. Change list (v0.56): a) one line per version from v0.42 plus one for v0.21–v0.41 (built) · b) at the first stable release, start the list there. Recommended: a now, b at release.
28. Privacy paragraph (v0.56; v0.57 names CAGED colors and the feedback mail): confirm the wording, or name changes. Netlify's own request logging was not checked (UNVERIFIED). Not legal advice.
38. Left-handed, the research's result (item 10, v0.57). Left-handed chord and scale charts mirror the picture: nut on the right, string 1 (high e) still on top of a horizontal diagram, string numbers, chord names and finger numbers unchanged (Lefty Fretz; Fender Tune and Soundslice offer the same mirrored fretboard view). Tab is the same for both hands and reads left to right (Music Theory for Guitar; Berklee Online). v0.52 matched this, so nothing in the drawing changed: necks, cards, ruler, In key numerals and split dots mirror; Frets columns (x 3 2 0 1 0), run steps and chips, and the In key strip keep reading order (the v0.52 calls 10 a–c, now confirmed by practice). Open: a) no "upside-down" view (built; recommended until a player asks) · b) add Hand → Upside-down left-handed (nut on the right and strings flipped top to bottom, for players of an unrestrung right-handed guitar; some fretboard apps offer it).
39. Sticky neck (v0.57): a) the 60 % rule measures the summary line and neck, and the panel under the neck (Scale, Voicing) or the In key strip is pinned with them (built; up to about 50 px more pinned, e.g. 422 of 667 px on an iPhone SE-size window) · b) count that panel too (fewer windows pin: an SE-size phone and a 1,280 × 720 laptop at L stop pinning) · c) pin only summary line and neck, the panel scrolls with the list (the step ‹ › then scroll away on a phone). Recommended: a.
40. Highlight on the Chord tab (v0.57, Claude's call): a) All · Pick only, as every note there is a chord tone (built) · b) All · Chord tones · Pick on every tab for one layout (Chord tones does nothing on the Chord tab). Recommended: a.
41. Settings panel (v0.57, Claude's call): a) stays open while settings change, so each change shows behind it (built) · b) closes on each pick, as the Theme menu did. Recommended: a.
42. ★ Undo (v0.57, Claude's call): a) a line at the foot of the window for 8 s (built) · b) no Undo line; the view can be saved again with ☆. Recommended: a.

### Overlay, curriculum, Harmony lab, arpeggios (2 Dec; 43–44 not used)
Settled = TC answered; Open = needs TC; Parked = TC will decide later. Detail: the Project docs named in §1.

45. Overlay model: the scale plus one reference set (a root and a chord or scale); every note is both · scale only · Over only · neither; Labels from: Scale root · Over root; no hand-picked sets. **Settled** (accepted).
46. Overlay placement: Over in the Scale tab's first row (b). **Settled** (3 Dec).
47. Overlay display: membership view (not CAGED fills kept). **Settled** (3 Dec).
48. Overlay scope defaults as drawn: Over follows Frets, Position and the chosen run; the relation line; Scale tab only; in links and Saved views, old `notes=ct` links open as Over: Scale's chord; picker = root + any Chord-tab quality or Scale-tab scale; Degree in key = the key's I–vii. **Settled** (3 Dec).
49. Curriculum as a layer in this app. **Settled**.
50. Learn · Explore, with tap checks inside Learn. **Settled**.
51. First open lands on Learn. **Settled**.
52. Link pilot now; Learn build after the overlay. **Settled**.
53. Unit order as listed; cycle of 5ths taught on the neck with a small graphic. **Settled**.
54. Authoring: TC bullets, Claude drafts, TC edits. **Settled**.
55. Audience: beginner and intermediate guitarists who can tune and know a handful of chords; a beginner entry point, not tailored to beginners. **Settled**.
56. Explorer layout waits for the watch-first session with the student. **Settled**.
57. The student's feedback was general. **Settled**.
58. Harmony inside this app, as a Harmony lab. **Settled**.
59. Harmony replaces the Modes tab and the In key ladder moves in; Explore = Scale · Chord · Chord finder · Harmony. **Settled**.
60. Harmony Trainer material: the workbook (`Guitar Workbook - Scale References.xlsx`) is all there is (see 69); 3rds, 6ths and 10ths checked as one family, with 4ths as a second (quartal) branch. **Settled**.
61. Five-check layer rule: one home · replace before adding · invisible when off · one word per job · earns a lesson. **Settled**.
62. Lesson voice and app audience: teens and adults. **Settled**.
63. All units open, a natural starting point, a clearly segmented path. **Settled**.
64. Modes later: grow inside Harmony · Modes and Learn, or a separate advanced Modes tab. **Parked** (TC decides later).
65. Harmony Intervals view, first build: 3rds · 4ths · 6ths · 10ths. **Settled**.
66. Learning path: one vertical path, units 1–7 of 3–6 short lessons, Start here and Continue, progress per browser. **Settled** (for now).
67. Workbook: the correction list is the record; no corrected workbook. **Settled**.
68. Interval pair labels: lower note for 3rds, 4ths and 10ths; 6ths by the degree of the 3rd they invert. **Settled**.
69. The workbook is the only Harmony Trainer material; it starts the Harmony lab. **Settled**.
70. Arpeggios as Scale-menu entries under an Arpeggios heading. **Superseded** by 73 a (3 Dec): Chord · Arpeggio (was All positions) is the arpeggio home; the arpeggio round adds the runs list under it; first set unchanged (BACKLOG §4).
71. Arpeggio round after the overlay round (overlay mock-up → overlay build → arpeggios with the scale list review). **Settled**.
72. Scale list review: a) the Scale menu · b) the runs list under the neck · c) both. **Open**.
Numbering (3 Dec): three chats of 2 Dec each numbered from 73. The Harmony concept keeps 73–81; the Over mock-up's 73–76 are 82–85 here; the curriculum outline's 73 is settled by 77 a and its 74–77 are 86–89.

73. Arpeggio home: Chord · All positions; the arpeggio round adds the runs list under it; no Scale-menu entries (a). **Settled** (3 Dec).
74. "All positions" sub-tab renamed "Arpeggio". **Settled** (3 Dec).
75. Harmony · Modes uses the shared Key (a minor key shows the relative major's modes, Aeolian marked). **Settled** (3 Dec).
76. Cut "Pick by" and "Numbers from" from Chord · All positions; an Arpeggio button on Harmony · Chords' chosen chord. **Settled** (3 Dec).
77. Interval lessons: a Harmony unit 7 after unit 6; Modes becomes unit 8 (a). **Settled** (3 Dec).
78. Harmony opens on Intervals. **Settled** (3 Dec).
79. Interval pair color: CAGED window. **Settled** (3 Dec).
80. Renames: In key's "Voicing" caption → "Type"; Modes' "Numbers" → "Degrees"; tab "Identify" → "Chord finder". **Settled** (3 Dec).
81. Harmony · Intervals mocked up with the Over mock-up. **Settled** (3 Dec; done, `docs/reviews/Harmony_Mockup_2026-12-03.md`).
82. (Over mock-up 73) Degree in key in the pinned board under the relation line at every width while Over is on (a). **Settled** (3 Dec).
83. (Over 74) None and Scale's chord are the first items of the Chord or scale menu; no three-way Over control (a). **Settled** (3 Dec).
84. (Over 75) "Numbers from" names Over's label control (a); Chord's copy is cut (76). **Settled** (3 Dec).
85. (Over 76) Claude's calls 1–7 of the 2 Dec Over record. **Settled** (3 Dec).
86. (Curriculum outline 74) The seven chords of a key as lesson 3.5 in Unit 3 (recommended), or in Unit 7. **Open**.
87. (Curriculum 75) Unused controls: A keep for later "Beyond" units, B exempt as list mechanics, C cut / hide candidates as listed (recommended), or another split. **Open**.
88. (Curriculum 76) Pilot links: a) Deploy Preview of PR #39 (merged; verify it still serves v0.57) · b) production; lessons in pairs after the watch-first session (recommended) or all four at once. **Open**.
89. (Curriculum 77) Lesson voice: imperative, plain, about 40 words; "you" only in "Test yourself" (as drafted), or as TC prefers. **Open**.
90. Claude's calls 1–10 in the Harmony record (Intervals labels from the lower note; on All only the chosen pairs labelled; Frets live with All only; numerals over the lower note; strip shows the interval size; pair color from the key's windows; both I pairs filled; Arpeggio button placement; Modes in a minor key; Over panel grays): confirm, or name changes. **Open**.
91. Build split: a) three builds: structural pass (no new control) → Over → Harmony · Intervals with the workbook test file. **Settled** (13 Dec, a; step 1 built in v0.59).
92. Lessons 8.1–8.2 name a "Modes from: Parent key · Same root" control that the Modes chart does not have: a) teach parallel modes on the Scale tab's Mode menu; Harmony · Modes stays relative (recommended) · b) add Modes from to Harmony · Modes. **Open**.

### Function-first design audit (5 Dec; record `docs/reviews/Function_Design_Audit.md`)
All **Open**. Nothing here is built; layout items wait for the watch-first session (item 56) unless TC says otherwise.

93. The audit's assumed contexts (its §1): phone in the hand at 30–40 cm, or propped at 50–70 cm with hands on the guitar; tablet on a music stand; lessons on a projector or classroom display read from 3–7 m with the lights on; students know the open C A G E D shapes by name but not "Position 1 C". Confirm, or correct. Also: the display used in lessons (projector or TV, size, farthest seat).
94. Neck first on phones (mock-up A: neck from 70 % to 31 % of the first screen, 19 to 13 controls above it): a) take it to the watch-first session as an option, build after (recommended; item 56 stands) · b) build before the session · c) not wanted. It moves three 30 Nov placements on phones only: the view's sentence goes under the neck; Dot color and the Frets menu go inside a Display button (the Frets stepper stays out). Say if any of the three must stay.
95. Present, the neck sized for a room (mock-up B: marker labels from 6.4 to 18.9 arcminutes at 5 m on a 100-inch image): a) build Present as drawn, a head button (effort M) · b) interim only: first run at 1,600 px and wider picks XL and Frets 0–15 (effort S; about 7 arcminutes, not enough alone) · c) both, b first (recommended) · d) neither. Adds the wide end to item 8.
96. First-run view (mock-up C), until Learn is built (item 51): a) Position 1 C lit (recommended) · b) Neutral dots, no position · c) as now, all five windows.
97. Ruler with no position chosen: a) each span in its window color whenever the dots are colored (recommended; changes the 17 Nov "low-key when not selected" for that one state) · b) as now, gray.
98. Marker labels half the marker (mock-up D: S 12, M 13, L 15, XL 17 px, one weight; XS stays 10 by the 30 Nov decision): a) yes (recommended) · b) no.
99. **Answered by the combining pass, pending TC (item 110).** Type scale 12 · 14 · 16 · 20 and three weights (now 11 sizes, 29 size-and-weight pairs): a) set it in the combining pass for all four apps (recommended) · b) apply here first.
100. Links: a) a link with no Frets value opens the Frets that fit the screen, and a phone on its side scrolls to the neck for links too (recommended; the lesson pilot sends links to phones, item 88) · b) as now.
101. **Answered by the combining pass, pending TC (item 108).** Gold beside the CAGED colors (ΔE 7.6 gold–G in Dark, 6.4 gold–A in Stage, 7.4 gold–G in High contrast, typical vision): a) settle in the combining pass (recommended) · b) move this app's G toward yellow-green now · c) accept, as gold lives in the bar and CAGED on the neck.
102. **Answered by the combining pass, pending TC (item 108).** Gold on High contrast's highlighted Modes tone (`--hot` is the Key gold in that theme): a) it loses gold, so gold means Key only as §3 says (recommended) · b) as now. The unused `.pyours` style (a gold tag) can go either way.
103. String labels on the neck (lists use numbers; the neck shows e B G D A E; 29 Nov: numbers everywhere): a) number and letter (recommended) · b) number only · c) letters as now.
104. Small fixes, one batch (effort S): narrow touch targets to 44 px wide; inlays to 3 : 1; hatch stripes to 3 : 1, or the hatch cut; the window's letter on the step-chip swatch; summary line and panel hint hidden while they repeat; Filter button reads "Filter"; Saved rows lead with the name; Help in sections; Identify's chord name larger; ▸ on Modes becomes ▾. a) all (recommended) · b) name the ones to drop. The runs list's first column goes to the list review (items 6 and 72).
105. Color-safe as the default: no change proposed. For the record: Standard pairs fall to ΔE 3.5–8.8 with simulated color-vision loss, Color-safe holds at 14.4–19.6; the 29 Nov decision (default unchanged) stands unless TC says otherwise. No answer needed.
106. PR order: the audit's PR #41 is stacked on PR #40 (docs only). Merge #40 first (recommended), or merge the audit's PR alone, which brings #40's two commits with it.

### Family combining pass (9 Dec; record `docs/family/README.md`, spec in the ChordCharts repo)
**Settled** (12 Dec, item 118 a: TC's 9 Dec "all a" on F2, F5, F8 and F13 answers 107–110 as recommended; this also settles 99, 101 and 102). Nothing here is built.

107. The family values for this app (the table in `docs/family/README.md`: neutrals, on = an ink fill, 1.5 px ink edges, drawn icons, the four tabs as one segmented control in the head): a) all, landing with or after the neck-first layout, since alone they start the neck 13 px lower on a phone (recommended; the segmented tabs change the 29 Nov tab look) · b) the values, tabs stay underlined · c) wait.
108. Gold (answers 101 and 102): a) no gold in this app; Key is the first select in the bar under its caption and Major / Minor a lit segment; family-wide, gold is the highlighter on ChordCharts' chart page only (recommended; changes §3 "gold for Key and Major / Minor only"; ends the gold–CAGED pair, ΔE 6.4–7.6) · b) gold stays Key in every app and this app's G moves toward yellow-green · c) accept the clash.
109. Marker corner: a) 20 % of the side, as Chord Paths and the steel app (recommended; changes the 25 Nov 27 %) · b) keep 27 %.
110. Typeface and scale (answers 99): a) Fira Sans Condensed + Fira Sans, self-hosted, at 12 · 14 · 16 · 20 with weights 400 / 500 / 600; marker labels half the marker at weight 600 (recommended) · b) the system face at the same scale.

### Chord Paths conformity mock-up (12 Dec; record `docs/reviews/Conformity_Mockup_2026-12-12.md`)
Answered 12 Dec, all as recommended (**Settled**): 111 a (source: the family spec and Chord Paths + Moves) · 112 a (match colors and layout) · 113 a (draw the planned structure, not v0.57's tabs) · 114 a (Learn · Explore in the head; the four Explore tabs as a second segmented control under it; Saved, Copy link and Help in ⋯ beside ⚙) · 115 a (draw laptop lays A and B and measure) · 116 a (mock up now as options for the watch-first session; build nothing until after it) · 117 a (the frames listed, Light and Dark) · 118 a (107–110 settled by the 9 Dec "all a") · 119 a (PR #42 merged first; done 11 Dec). 116, answered 13 Dec: the watch-first session has happened (the student tested the app with TC; no feedback yet beyond that he has been using it). TC then asked for the design build.

Answered 13 Dec (**Settled**, built in v0.58 unless marked): 120 a as Claude's reading, to confirm (TC asked "what if we removed this toggle altogether and set a standard view or one that auto-adjusts per device?"; there is no user toggle between lays: the window width picks the layout, lay B from 861 px; see 136) · 121 a · 122 a · 123 a · 124 a · 125 a (applies when Over is built) · 126 a · 127–132 a (129 and 131 apply when Over and Harmony are built) · 133 a · 134 a (done: the Project doc's Unit 1 links corrected) · 135 a. Below, as asked on 12 Dec:
120. Laptop layout from 861 px: a) lay B, the full-width neck with the controls in rows under it, a spec §4 exception for this app (a 340 px column fits the full neck only at XS) · b) lay A, the 340 px column · c) A for Chord finder and Learn only.
121. Page width on a laptop: a) the neck runs the window's width less 16 px a side, as v0.57; controls and lists keep the 1,240 px cap · b) the family cap for everything (fret mean 54.5 px at 1280, 53.8 at 1440; v0.57 60.0 and 68.1).
122. Explore tabs on phones: a) options as wide as their labels under 600 px, equal above (drawn) · b) "Finder" (reverses item 80's name; "Harmony" still cut at 360) · c) equal widths, "Chord finder" cut.
123. Chord and Harmony sub-views: a) the first group of the tab's pane, under the neck (drawn) · b) a second segmented row above the neck (+52 px).
124. The readout under the neck: a) what is on the neck, the filters named (or Over's relation line), ‹ › through the list, ☆; chips' ✕ and Clear all move to the Filter sheet's head · b) chips with ✕ as the readout's second line.
125. Over in the Scale pane: a) one dropdown, None first; Root and Numbers from appear while Over is on (drawn) · b) as 3 Dec, always shown, grayed for None.
126. Voicing tones row (R C · 3 E · 5 G): a) left out; the title keeps "no 5th"; Labels: Notes names tones on the neck · b) a second readout line (+24 px pinned).
127. Theme in Settings: a) a dropdown (drawn) · b) segmented, widths to the labels.
128. Other notes: a) a toggle, "Show other notes" (drawn) · b) Hidden · Shown segmented, as now.
129. Degree in key (Over): a) seven equal segmented cells (drawn) · b) pick tiles with the chord's name as a second line (+20 px pinned).
130. Frets: a) segmented Full neck · 0–15 · 5 frets · 7 frets, the window's ‹ › on its own line while a window is on (drawn) · b) a dropdown, as now.
131. Intervals Strings (six values for 3rds): a) one segmented control for every interval · b) a dropdown.
132. Pane tab names: a) the tab's name · View (Scale · View, Chord · View, Harmony · View) · b) Choose · View on every tab.
133. Reverses the 30 Nov "one sentence under the tab bar" → the sentence under the readout, over the pane tabs: a) yes (drawn) · b) keep it under the tabs (+40–60 px above the neck).
134. Unit 1 pilot links (curriculum outline): they read `labels=notes` (the app reads `labels=name`) and leave out `show=scale`, so steps 2–4 of lesson 1.1 open C major pentatonic with degree labels: a) Claude corrects them in the Project doc before the pilot · b) leave them.
135. Netlify Deploy Previews for docs-only PRs: every commit of PR #43 carried `[skip netlify]` and Netlify still built deploy-preview-43 (as for #41). Netlify's forum: the commit-message skip covers branch and production builds, not PR previews; a skip keyword in the PR title is reported to work (not checked here). a) leave it: previews cost no credits (ChordCharts note, TC 3 Dec) · b) Claude puts `[skip netlify]` in future docs-only PR titles and checks the result.

### Design build (13 Dec; record `docs/reviews/Design_Build_2026-12-13.md`)
Superseded by v0.58 (no answer needed): 15 (☆ is in the readout on every neck), 16 (the new head: name, ⋯, ⚙), 39 (the 60 % rule measures the neck and its readout), 94 (neck first on phones is built). 41 stands in sheet form (Settings stays open until Done).
New, all **Open** (recommended option first):
136. Item 120, TC's question ("remove this toggle; a standard view, or one that adjusts per device"): v0.58 has no layout toggle; width alone picks it (phones and tablets under 861 px: pane tabs; wider: the neck full width with the controls in rows). Neck size stays in Settings, and its first-run value already follows the screen until a size is picked (v0.51). a) keep as built (recommended) · b) also make Neck size follow every screen change until a size is picked (a rotation, a projector) · c) remove Neck size from Settings, size from the screen only (projection and Present, item 95, lose their control).
137. The structural pass (item 91 a, step 1: Chord finder rename, Harmony replacing Modes, In key moving, Arpeggio rename): v0.58 restyled v0.57's tabs, as item 91 is still open. a) the structural pass next, built straight on the new kit (recommended) · b) Over first.
138. Readout on a phone with a row or voicing chosen: the buttons (‹ ›, Whole neck or All positions, ☆) drop to a second line, so the readout is 106 px, not 56, while a row is chosen (measured; the name kept whole). a) keep (recommended) · b) Whole neck and All positions as icon buttons (one line, names cut on 360 px phones).
139. Family Signs adds ○ (Identify's open string) and ← → ↔ ≤ ≥ (Help and Modes text in Condensed) from DejaVu Sans to the spec's ♭ ♮ ♯ 𝄪 𝄫 △ ▲ ◇. a) keep, and propose them to the spec (recommended) · b) the spec's set only (○ and the arrows from the device's face).
140. Pick (Filter): the degrees as toggle tiles without the selector table's All pill, as Highlight: All already clears them. a) keep (recommended) · b) add the pill.
141. Built while open: item 98 (labels half the marker; S 12, M 13, L 15, XL 17 px), as the spec and the mock-up drew it. a) confirm (recommended) · b) back to v0.57's sizes. Items 95, 96, 97, 103 keep v0.57's behavior.
142. Links: a link with `more=1` (Filter open, v0.57) no longer opens Filter, as sheets do not open from a link. a) keep (recommended) · b) open the sheet from such a link.

### Structural pass (13 Dec; record `docs/reviews/Structural_Pass_2026-12-13.md`)
**Settled** 13 Dec, all a (TC, as recommended); 150 a built in v0.60:
143. Harmony's first view until Intervals exists: a) Chords (built; Intervals becomes the first and opening view in its build, 78) · b) Modes.
144. Chord finder: a) no pane tabs, its one row of controls as drawn 12 Dec (built) · b) Chord finder · View pane tabs (Labels alone in View; +52 px above its names).
145. Harmony · Modes on a phone: a) pane tabs Harmony · View, the views control in the same place on both Harmony views (built; chart 57 px lower at 390) · b) no pane tabs, both groups shown, as v0.58's Modes.
146. Harmony · Modes with the Scale tab on a mode (extends call 9): a) the mode's parent, the mode marked (built) · b) the Key alone (D Dorian on Scale: F major, Aeolian marked).
147. Arpeggio for harmonic minor's i(maj7) and III+maj7: a) off (built) · b) open the triad (i minor, III augmented) · c) add m(maj7) and maj7♯5 to the Chord tab's qualities in a later round.
148. Long names in Harmony · Chords' readout: a) the name on one line, the buttons on a second line when needed (built; 60 of 420 names at 360 px, 12 at 390) · b) Arpeggio as an icon button.
149. The Chord tab's chord follows a Key change until Root or Quality is touched (v0.58 behavior; nothing on screen shows it now Pick by is cut): a) keep (built) · b) never: a Key change leaves the Chord tab's chord.
150. The settled audit items 95 b, 96, 97, 100, 103, 104: a) one short round before Over (no new control; 96 and 100 change what the lesson-pilot links open) · b) with Over · c) after Harmony · Intervals.
151. Favicon (PR #45; was numbered 143 on its branch, which the structural pass also used): **a, settled (TC, 13 Dec); built in v0.60**: the G·E split marker (PR #45, branch `favicon-2026-12-13`). Not merged on its own: the next build round folds it in (branch from `favicon-2026-12-13`, or merge #45 into `main` first), so it ships with that wave. Board: `docs/reviews/favicon_2026-12-13/favicon-options.png`.
Still open from 3 Dec: 90 (calls 8 and 9 now built as drawn, 9 extended by 146).

### Audit fixes (13 Dec; record `docs/reviews/Audit_Fixes_2026-12-13.md`)
Built while open (Claude's calls in v0.60), all **Open** (recommended option first):
152. Links and Frets: a) the app writes every Frets value, Full neck included; a link with none fits the screen; pre-v0.60 saved views with none keep Full neck (built) · b) Full neck stays unwritten, so Full-neck links, reloads and saved views on a phone open the fitted window.
153. A link's Position or run outside the fitted window: a) the window slides up to the lowest place that holds it (built) · b) dropped, as with an explicit window.
154. Nut substitutes (item 104's hatch: 3 : 1 stripes cannot keep 4.5 : 1 labels): a) a dashed ring outside the edge, the hatch cut (built) · b) no cue · c) the hatch back, under 3 : 1.
155. String labels: a) number over letter, capitals (1 E … 6 E; built) · b) a lowercase e on string 1 · c) one line ("1 e"), the label column about 10 px wider.
156. Phone first run with Position 1 C pins 488 of 844 px (58 %; neck and readout 428 px, 51 %): a) keep (built) · b) no notes row for the first-run position until a row is tapped.
157. Help sections: a) Examples open, the rest closed (built) · b) all closed · c) Using the app open too.
158. Mini cards (Cards view): a) letters only, as before (built; 26 px rows) · b) numbers there too.

Parked with no number: price model (item 3), the seven hands-on testers (item 4), fingering (BACKLOG §4). Still open from 30 Nov: the cut-off chord-spellings sentence (overlay review, 30 Nov).

## 5. Next
13 Dec (v0.60): merge PR #46 (v0.59), then this round's PR (or both together; close PR #45 unmerged, its commits are in this PR). TC reviews the Deploy Preview, runs D17–D23 (and D11–D16, D1–D10 if not yet run), answers 152–158 (and the still-open 1, 3, 4, 8, 12, 13, 26–28, 38, 40–42, 72, 90, the lesson display under 93; 86–89 and 92 parked with the lessons). Then Over (91 a, step 2), then Harmony · Intervals (step 3). No lesson pilot for now (§3, TC 13 Dec). Help to be cut to the minimum the layout needs, matched to TheoryViz's Help (TC 13 Dec): with Over or a round of its own.
13 Dec (v0.59): TC reviews the structural-pass PR's Deploy Preview, runs D11–D16 (and D1–D10 if not yet run), answers 143–150 (and the still-open 1, 3, 4, 8, 12, 13, 26–28, 38, 40–42, 72, 86–90, 92, the lesson display under 93). Then, by 150 a, a short round for 95 b, 96, 97, 100, 103, 104; then Over (91 a, step 2), then Harmony · Intervals (step 3).
13 Dec (favicon): item 151 (was 143 on that branch) = a. The next app round starts from `favicon-2026-12-13` (or with PR #45 merged into `main`) so favicon A ships with it; delete the B / C option SVGs only if TC asks.
13 Dec: TC reviews the v0.58 PR's Deploy Preview (merge PR #43 first, or both together), runs the v0.58 device lines (D1–D10 in `docs/DEVICE_CHECKLIST.md`: Safari and Chrome on iPhone and iPad), and answers §4 items 136–142 and the still-open 93–98, 100, 103, 104 (and 72, 86–92). Then, by 137 a, the structural pass on the new kit, then Over, then Harmony · Intervals (91 a).
12 Dec: TC answers §4 items 120–135 (and the open 93–98, 100, 103, 104; 72, 86–92), takes the canvas to the watch-first session with the student (items 56, 116), and reviews and merges the docs PR. Then the design build (record §6; prompt in the Project doc `claude/fretboard-trainer-conformity-mockup-2026-12-12.md`), after the steel app's design build in the family order.
9 Dec: TC answers the family spec's Feedback needed (F1–F17 in the ChordCharts repo; here items 107–110) and the still-open 93–98, 100, 103, 104. Build order across the family: ChordCharts, Chord Paths, the steel app, then this app's design build (after the watch-first session, item 56), which reads `docs/family/README.md`.
5 Dec: TC answers §4 items 93–104 and reviews PR #41 (and PR #40, items 72 and 86–92 still open). Then the combining pass across the four audits (ChordCharts, Fretboard Trainer, steel app, Tuner), which sets the shared look and takes items 99 and 101. Nothing from the audit is built before TC's answers; layout items also wait for the watch-first session (item 56).
3 Dec: TC answers §4 items 86–92 (and 72) and reviews PR #40 (now into `main`). Then, by 91 a: the structural build (Harmony tab, Chords and Modes moved, renames, cuts, redirects), the Over build, then Harmony · Intervals with `apps/fretboard/test/harmony-workbook.test.mjs` from `docs/reviews/harmony_2026-12-03/check_intervals.mjs`; then the arpeggio round (runs list under Chord · Arpeggio) with the scale list review (72).
2 Dec: TC answers §4 items 46–48 and 72–76 on the overlay mock-up; then the overlay build (with the Chord finder rename and the Harmony / Modes / In key move in the same structural pass), then the arpeggio round with the scale list review. The curriculum outline, Unit 1 script and link pilot run in parallel (docs only).
30 Nov: TC: review and merge the v0.57 PR; run the device pass on its Deploy Preview (§4 item 9; v0.57 lines: iPhone 32–38, projector 12–13) and send the ✗ lines; answer §4 items 38–42 (and the still-open 1, 3, 4, 8, 12, 13, 15, 16, 26–28). Then the competitor screenshot check (item 5 a, docs only), then BACKLOG §1 item 7 (naming and clearance round, docs only).
