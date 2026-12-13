# Fretboard Trainer · structural pass (13 Dec 2026), v0.59

HANDOFF §4 item 91 a, step 1: the decided tab structure built on the v0.58 kit, no new control. Base: `main` 354e713 (PRs #43 and #44 merged, v0.58); branch `structural-pass-2026-12-13`, PR into `main`. Structure from `docs/reviews/Harmony_Mockup_2026-12-03.md` and its `harness.patch` (structure only, not its look); controls on the types of `docs/reviews/Conformity_Mockup_2026-12-12.md` §4 and the design build's kit (`docs/reviews/Design_Build_2026-12-13.md` §1).

Labels: **[F]** fact (measured, computed or read from the code) · **[I]** inference · **[O]** opinion (Claude's call).

## 0. TC's answers (13 Dec) and what this round assumed
- 136–142: as recommended (136 a, 137 a, 138 a, 139 a, 140 a, 141 a, 142 a). 91: a (three builds: this pass, then Over, then Harmony · Intervals).
- Audit items 93–98, 100, 103, 104: as recommended. 94 was already built in v0.58 (superseded) and 98 is 141 a. The others are settled but **not built here** (this round is the structural pass only): 95 c (b first: from 1,600 px a first run picks XL and Frets 0–15), 96 a (first run: Position 1 C lit), 97 a (ruler spans in window colors whenever the dots are colored), 100 a (a link with no Frets value fits the screen; landscape phones scroll to the neck for links too), 103 a (string number and letter on the neck), 104 a (the small-fixes batch). 93: the contexts stand as assumed; the lesson display (projector or TV, size, farthest seat) is still unanswered. When to build them: item 150.
- Item 90 (Claude's calls 1–10 of the 3 Dec record) is still open; calls 8 (Arpeggio in Harmony · Chords) and 9 (Modes in a minor key; the finder moves the shared Key) are built as drawn, 9 with the extension in item 146.
- Harmony opens on Chords until Intervals exists (decision 78 names Intervals; item 143).

## 1. What is built [F]
**Tabs** (`main.jsx` `TABS`): Scale · Chord · Chord finder · Harmony, one segmented control; under 600 px each option is as wide as its label (122 a, from v0.58). The link keeps its words (HANDOFF §3; decision 80 renames what a reader sees): `p=identify` is Chord finder, `cv=all` is Chord · Arpeggio; the new tab writes `p=harmony` and always `hv=` (its view), so a later default (Intervals) cannot move an older link.

**Chord tab** (`chord.jsx`): Voicing · Arpeggio. Arpeggio (was All positions, decision 74) takes the chord from Root and Quality and numbers it from the chord's root; Pick by, the Degree in key row and Numbers from are cut (76). Voicing's readout button and the Chord finder cards' link read Arpeggio.

**Harmony tab** (`harmony.jsx`, new): its views, Chords · Modes, are the first control of its pane (123 a); the phone's pane tabs read Harmony · View (132 a).
- **Chords** (`chords.jsx`): Chord → In key moved unchanged; the Drop 2 / Drop 3 caption is Type (80); Key and Major / Minor with the standard key names, as before. Arpeggio in the readout, before ☆ (76; call 8): opens Chord · Arpeggio on the chosen chord, whole neck (V7 in C → G7), with a history step, so Back returns. Off for harmonic minor's i(maj7) and III+maj7, which have no Chord-tab quality (item 147). NNS labels live here now (they lived on In key).
- **Modes** (`modes.jsx`): the chart on the shared Key (75); the Parent key menu is gone. The parent: a major key is its own; a minor key shows its relative major with Aeolian marked and the line "A minor is Aeolian, the 6th mode of C major." (call 9); with the Scale tab on one of the seven modes, that mode's parent with the mode marked ("D Dorian is the 2nd mode of C major.", item 146). Find a parent key moves the shared Key to the parent major (a mode of major's seven on the Scale tab goes back to Ionian, as Major / Minor does) and marks the row; the mark holds while the chart stays on that key. Labels: Notes · Degrees (was Numbers, 80; the link keeps `mview=numbers`). Pane tabs Harmony · View (item 145).

**Chord finder** (`atlasidentify.jsx`): renamed only. It keeps its one row of controls (Shape: Undo, Clear; Labels) without pane tabs, as the 12 Dec mock-up drew it (item 144).

**Links and saved views** (`url.js`, `state.js` `parentPatch`, `saved.jsx`, `examples.js`):
- Every v0.41–v0.58 link opens where its view now lives: `p=modes` → Harmony · Modes with its `parent` as the Key (C when none was named, as the chart showed it); `p=chord&cv=inkey` and v0.41's `p=chords` → Harmony · Chords (degree, string set, inversion, sevenths, drop 3, harmonic, NNS kept); `cv=all` → Chord · Arpeggio (the same chord; numbered from the chord now); `p=identify` → Chord finder; v0.41's Neck, Atlas and bare links as before. `num` (Numbers from) and `parent` are read, never written; the app rewrites the address in the new form on open.
- Saved views are read through the same reader, so each opens where its view lives; the Saved list names the new places (Chord · Arpeggio, Harmony · Chords, Harmony · Modes, Chord finder).
- The starter view "Chords in the key" (the Help Example) opened Chord · All positions by degree; the Example now opens Harmony · Chords on the key's I, and a starter saved before v0.59 under that name, with its link unchanged, takes the new link once (`migrateStarter`). A user's own view with the same old link and another name is left as it is.
- `apps/fretboard/linkcheck.js`: 23 links as v0.41–v0.59 wrote them, each with the place it must open, the fields that must hold, and a check that its rewritten form reads back the same and holds no old word. Run by the build's data check (`build.mjs`): a redirect that breaks fails the build.

**Copy**: Help (tabs and views, Shared controls, Copy link's redirect list, the Chord, Chord finder and Harmony sections), the view sentences (`desc.jsx`: Arpeggio's and Harmony · Modes'; In key's kept for Harmony · Chords), the change list (v0.59 line; v0.46's line points to Harmony · Chords), README, code comments.

**Not built** (by 91 a and the prompt): Over, Harmony · Intervals, Learn · Explore, any new control; the audit's 95–97, 100, 103, 104.

## 2. Checks
- **Build data check** [F]: the link check passes (0 problems in 23 links), with the open-position, pattern and change-list checks.
- **Behavior** (`check_behavior.py`, Playwright on the build) [F]: 36 of 36 pass, no page errors. Checked: tab names; Harmony opens on Chords with `hv=` in the link; Harmony · View pane tabs; Type caption; V → Arpeggio opens Chord · Arpeggio on G7, Back returns; Modes view in the link; Notes · Degrees; C minor shows E♭ major with Aeolian marked; the finder (D Dorian) moves the Key to C major and marks Dorian; Show D Dorian in Scale, then Harmony again: C major, Dorian marked; Chord views Voicing · Arpeggio, no Pick by, Numbers from or degree row; Arpeggio labels R 3 5; Voicing's and the Chord finder cards' Arpeggio; five old links redirected in the page with the address rewritten; NNS on Harmony · Chords, read as Degrees on Scale; old saved views re-read and named by their new places; the starter migrated and a user view with the same link kept; Help names; the Example opens Harmony · Chords. No page errors.
- **Frames and measures** (`capture_build.py`; v0.58 before, v0.59 after; 360, 390, 599, 834, 1,280, 1,440 px; Light and Dark; 160 shots, no console errors) [F]:

| Frame | Width | v0.58 → v0.59 | Note |
|---|---|---|---|
| Neck top, every neck view | 360–834 | 116 → 116 px | unchanged |
| Neck top, every neck view | 1,280, 1,440 | 106 → 106 px | unchanged |
| Controls above the neck | all | 6 → 6 | unchanged |
| Touch targets under 44 px | 360–834 | 0 → 0 | Help's mail link in running text, as before |
| Chord · Arpeggio, controls under 44 px at 1,280 (fine pointer, 34 px by design) | 1,280 | 39 → 26 | Pick by, Degree row, Numbers from gone |
| Modes chart top (Harmony · Modes) | 390 | 489 → 546 px | +57: pane tabs and the views control |
| Modes chart top | 1,280 | 348 → 348 px | rows on a laptop |
| Harmony · Chords pinned block | 390 | 498 → 498 px | Arpeggio fits beside the name |
| Long seventh names (III+maj7 · B augmented major 7th) | 360 | readout 73 → 106 px | the buttons drop to a second line (item 148) |
| Sideways page scroll | all | none | |
| Labels that wrap or are cut | all | none | after the readout "keep" rule (below) |

- **Explore tabs under 600 px** (Fira Sans Condensed 600, 16 px) [F]: text widths Scale 35.1, Chord 39.1, Chord finder 82.1, Harmony 60.0 px. Options at 360: 63 · 67 · 110 · 88 px; at 390: 71 · 75 · 118 · 95; at 599: 119 · 123 · 166 · 144. None cut. From 600 px equal widths (834: 192 each; 1,280: 102 each, the bar's inline width).
- **Harmony · Chords names at 360 and 390 px** (`check_readout_names.py`: 12 keys × major and minor triads, major sevenths, minor sevenths natural and harmonic × 7 chords = 420 names) [F]: with Arpeggio and ☆ beside it, "III+maj7 · B augmented major 7th" wrapped to two lines at 360 and 390. Fixed with a readout rule scoped to this view (`.readout.keep`: the name stays on one line; the buttons drop to a second line when it needs the room). After: 0 of 420 names wrap or overflow at either width; the buttons drop for 60 names at 360 (the half-diminished, minor-major and augmented-major sevenths) and 12 at 390 (III+maj7). Readout heights 73 / 106 px at 360, 58 / 73 / 106 at 390.
- **Values** (`check_values_build.py`, re-run unchanged; ChordCharts `next` `docs/family/tools`) [F]: tokens in all four themes equal `family_tokens.json` (no difference); `family_tests.py` exit 0, its report line for line the spec's; CAGED ΔE pairs and the non-text pairs unchanged from v0.58 (the same known misses: CAGED fills and the neutral other-note tile on the Light and High-contrast boards, covered by the tile edge). No color or token changed in this round.

## 3. Device lines for TC (`docs/DEVICE_CHECKLIST.md`, D11–D16)
Headless Chrome on Linux only: no WebKit, no real device. On the PR's Deploy Preview, Safari on iPhone and iPad:
- D11. Tabs on an iPhone: Scale · Chord · Chord finder · Harmony, each on one line, none cut.
- D12. Harmony · Chords: the strip and ‹ › step the chords; Sevenths shows Type (Drop 2 · Drop 3); Arpeggio on V opens Chord → Arpeggio on G7; Back returns.
- D13. Harmony · Modes: Key C, Minor → E♭ major with Aeolian marked; Find a parent key D Dorian → Key C major, Dorian marked; Show D Dorian in Scale, then Harmony → C major, Dorian marked.
- D14. An old link (a v0.58 Modes or In key link, from Copy link or the address history) opens Harmony, and the address changes to `p=harmony`.
- D15. Saved (⋯ → Saved): views saved on v0.58 open where they live now and are listed as Chord · Arpeggio, Harmony · Chords or Harmony · Modes; "Chords in the key" opens Harmony · Chords.
- D16. Harmony · Chords, G♯ minor, Sevenths, Harmonic, III+maj7: the name on one line, Arpeggio (off) and ☆ on a second line; nothing cut.

## 4. Findings
1. [F] Arpeggio beside ☆ leaves long seventh names too little room on phones; the scoped "keep" rule moves the buttons instead of wrapping the name (item 148).
2. [F] With Pick by cut, the Chord tab's chord still follows a Key change until Root or Quality is touched (the state's `arpMode`, `state.js` `keyPatch`), as in v0.58; nothing on screen shows that mode now (item 149).
3. [F] Old All-positions links that numbered from the key (`num` absent, the default) open with the chord's own intervals: the chord is the same, the labels change (decision 76).
4. [F] Old Modes links set the shared Key to their parent key, so the Scale tab of such a link opens in that key too (decision 75).
5. [I] Harmony · Modes follows the Scale tab's mode (item 146), so "Show … in Scale" and a return to Harmony show the same chart; with the key alone it would show the relative major of the mode's 3rd (D Dorian → F major).
6. [F] The link reader runs in Node (bundled by esbuild with CSV as text), so redirects are tested at every build, with no browser.

## 5. Decisions for TC (HANDOFF §4, from 143)
143. Harmony's first view until Intervals exists: a) Chords (built; Intervals becomes the first and opening view in its build, 78) · b) Modes.
144. Chord finder: a) no pane tabs, its one row of controls as drawn 12 Dec (built) · b) Chord finder · View pane tabs (Labels alone in View; +52 px above its names).
145. Harmony · Modes on a phone: a) pane tabs Harmony · View, the views control in the same place on both Harmony views (built; chart 57 px lower at 390) · b) no pane tabs, both groups shown, as v0.58's Modes.
146. Harmony · Modes with the Scale tab on a mode: a) the mode's parent, the mode marked (built) · b) the Key alone (D Dorian on Scale: F major, Aeolian marked).
147. Arpeggio for harmonic minor's i(maj7) and III+maj7: a) off (built) · b) open the triad (i minor, III augmented) · c) add m(maj7) and maj7♯5 to the Chord tab's qualities in a later round (voicing shapes needed).
148. Long names in Harmony · Chords' readout: a) the name on one line, the buttons on a second line when needed (built; 60 of 420 names at 360, 12 at 390) · b) Arpeggio as an icon button.
149. The Chord tab's chord following the Key until Root or Quality is touched: a) keep, as v0.58 (built) · b) never: a Key change leaves the Chord tab's chord as it is.
150. The settled audit items 95 b, 96, 97, 100, 103, 104: a) one short round before Over (no new control; 96 and 100 change what the lesson-pilot links open) · b) with Over · c) after Harmony · Intervals.

Recommended: 143 a, 144 a, 145 a, 146 a, 147 a, 148 a, 149 a, 150 a.

## 6. Files
- App: `apps/fretboard/` `main.jsx`, `harmony.jsx` (new), `chord.jsx`, `chords.jsx`, `modes.jsx`, `atlaschords.jsx`, `atlasidentify.jsx`, `url.js`, `state.js`, `saved.jsx`, `examples.js`, `desc.jsx`, `help.jsx`, `about.js`, `version.js`, `linkcheck.js` (new); `core/design.css` (`.readout.keep`); `build.mjs` (the link check); README.
- This folder `docs/reviews/structural_2026-12-13/`: `capture_build.py`, `check_values_build.py`, `check_behavior.py`, `check_readout_names.py`, `measures.json`, `values_check.json`, `tokens_read_back.json`, `readout_names_360.json`, `readout_names_390.json`, boards `board_phone_light.webp` (before · after at 390), `board_phone_dark.webp`, `board_laptop.webp`.
- To redo: build this branch and `main` 354e713 (`npm ci && npm run build -- fretboard`), then `python3 capture_build.py <this dist> <main dist> <out>`, `python3 check_values_build.py <this dist> <main dist> <ChordCharts next docs/family/tools> <out>`, `python3 check_behavior.py <this dist>`, `python3 check_readout_names.py <this dist> <out.json> [360|390]`.
