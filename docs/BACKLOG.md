# FretViz · backlog (Fretboard Trainer to v0.61)

Planned and proposed work, in order. Source for §1–§3: `docs/reviews/Competitor_User_Voice_2026-11-29.md` (pattern ids U1–U16, section numbers as cited). Accepted by TC 29 Nov (HANDOFF §3) unless marked otherwise.

## 1. Before a stable version
1. **Device pass and phone fit** (U5, U15; review §6.3). Code half built in v0.51 (first-run Frets and Neck size from the screen; 7-fret window fits 360 px at M); landscape phone scrolls the neck to the top on a bare address (v0.52). Left: TC runs `docs/DEVICE_CHECKLIST.md` on iPhone, iPad, Android and a projector (now covers v0.52 too). Effort S.
2. **Left-handed neck** (U3; §6.2). **Built in v0.52** (every neck, card and ruler mirrored; per browser; in Settings since v0.57). v0.57 research: matches left-handed teaching practice, no rendering change. Open: HANDOFF §4 item 38 (an upside-down view). Effort M.
3. **No CDN at launch; installable; works offline** (U14; §6.5, §6.7). **Built in v0.53** (React bundled from npm, JSX compiled at build time, manifest, placeholder icons, service worker). Left: the install and offline lines of `docs/DEVICE_CHECKLIST.md` on real devices; final icon with the naming round (item 7). Open: HANDOFF §4 items 12–13. Effort M.
4. **Saved paths → Saved views v1** (U11, with U6 and U8; §5). **Built in v0.54** as scoped in §2. Left: the Saved lines of `docs/DEVICE_CHECKLIST.md` (iPhone 19–26) on real devices. Open: HANDOFF §4 items 15–16. ★ un-saves since v0.57 (item 17 b). **Removed in v0.63** (TC 14 Dec, HANDOFF §4 item 180): ☆, the Saved sheet, export / import and the starter views; views a browser stored stay under `ft:saved`, unread; a link (Copy link) keeps a view.
5. **Color-vision-safe CAGED option** (U13; §6.1). Added Dot colour choice; default palette unchanged. **Mock-up done** (29 Nov, docs only): `docs/reviews/CVD_CAGED_Mockup_2026-11-29.md`, canvas https://claude.ai/artifact/SQcUaNcPuHYzFcrm8edKs8. Proposed Colour-blind set, one for all four themes: C `#E57697` · A `#FFC08B` · G `#9E9001` · E `#6B9CF9` · D `#6FDDDC`; lowest pair ΔE in any theme 19.6 deuteranopia, 19.3 protanopia, 14.4 tritanopia (today 3.5–7.0, 5.8–8.7, 6.8–12.5); every label 4.6 : 1 or more. **Built in v0.55** (TC 29 Nov: items 18–21 = b, a, a, a): More → Dot colour = CAGED · Colour-blind · Neutral, per browser, not in links; every place CAGED colours appear; shipped figures = mock-up's. Left: the device pass's v0.55 lines (iPhone 27–29, projector 10); a color-blind tester in the hands-on test. Since v0.57 it is Settings → CAGED colors: Color-safe (items 22–24 superseded). Effort S–M.
6. **Feedback address, dated change list, privacy paragraph** (U12, U16; §6.7). **Built in v0.56** (Help: Feedback, Privacy, Changes, with jump links at the top). Feedback address set in v0.57 (troycaruanamusic@gmail.com, mail only). Left: the Help lines of `docs/DEVICE_CHECKLIST.md` (iPhone 30–31) on real devices. Open: HANDOFF §4 items 26–28. Effort S.
7. **Naming and clearance round** (§6.6), docs only. Price model (U1) still open (HANDOFF §4). The app icon is a placeholder until then (v0.53); the name is FretViz since v0.62 (TC 13 Dec, item 169 a; name and short name in the manifest); clearance of the name is still this round's job.
8. **Hands-on test**, seven users, five tasks (§7), after items 1–4 unless TC says otherwise.
9. **Competitor screenshot check** (§6.8), docs only. Claude runs it (TC 30 Nov, item 5 a), next round, against the v0.57 layout.
10. **Layout round on TC's 30 Nov feedback.** **Built in v0.57**: Settings menu, five neck sizes, Filter with Highlight, Dot color in the bar, sticky neck at every width, view descriptions, ★ un-saves, American spelling. Left: the v0.57 lines of `docs/DEVICE_CHECKLIST.md` (iPhone 32–38, projector 12–13). Open: HANDOFF §4 items 39–42.

## 2. Saved paths (findings of 29 Nov; v1 built in v0.54)
- **Why:** TC wants quick recall of the scale positions and chords being learned. In the comments: saving is praised where it exists, a cap on saved items is resented, users want to save from where they are and to resume where they left off (U11: 6 mentions, 4 apps; thin sample).
- **Competitors:** own scales / chords / patterns and favorites (Guitar Fretboard: Scales); export and one-tap import of setups (Guitar Vista); chord collections (ChordBank); favorites behind a paid tier (Reverse Chord Finder Pro); tutor-made exercises shared with students (CAGEDify). No listing read claims sync.
- **Scope proposed for v1:** a saved view = the link the app already writes (tab, key, filters, chosen run or voicing, Identify shape) plus a name, optional note and date. ☆ on the line under the neck saves the view; a Saved button in the head beside Copy link opens the list (rename, delete, reorder, open). Stored in this browser only; export / import as a file (import adds, never overwrites). The four Help Examples as starter views. No accounts, no sync.
- **Later:** lists (per student, lesson or song); one link that carries a whole list.
- **Decided (TC 29 Nov):** v1 as above; a bare address keeps opening the default view; the four Help Examples appear as starter views and stay in Help.
- **Effort:** M (one round).
- **Built (v0.54):** as above, with two placements by Claude (HANDOFF §4 items 15–16): ☆ ends the summary line on All positions and In key, which have no line under the neck; Modes has no ☆. The phone title reads Fretboard under 460 px so Saved fits the head's row.

## 3. After stable
- **Sound** (U9): tap a marker to hear it; ‹ › plays the run; iOS rules in review §6.4. After stable (TC 29 Nov).
- **Self-test** (U7): planned (TC 29 Nov). Scope to set in a review round first: what is asked (find a note, name a note, find a run), no microphone, no account.
- **Lists and list links** for Saved views (Saved views removed in v0.63, item 180; revisit only if TC asks).

## 4. Carried from the round records
- Runs-list cut (Round G): revisit.
- 9th / 11th / 13th chords: named in the Chord finder since v0.65 (item 211). Still no voicings for them: the Chord tab's menu holds 19 types, and more need voicing rules of their own (item 211 b).
- **Over, back in** (out of the build since v0.65, item 209; only on grade B evidence, Review_Process §7): `over.js` (data) and `over.jsx` (controls) are kept; the neck's marks, the relation line and the pinned Degree in key row are in `neck.jsx` and `app.css` at 0493321, the link fields (`over`, `oroot`, `onum`) in `url.js` there. TheoryViz compares a scale with a chord as lanes.
- **The look** (L1 a, TC 16 Dec): one style mock-up round for the three apps after the cuts, two directions side by side (blind review §5). Docs only first.
- Notation-display audit.
- More themes beyond the four, if wanted.
- Color-safe check by a red-green color-blind player (hands-on test, review §7); the figures are a simulation only.
- Upside-down left-handed view (strings flipped top to bottom), only if a player asks (HANDOFF §4 item 38).
- **Arpeggios** (TC 2 Dec, HANDOFF §4 items 70–71; home changed 3 Dec, item 73 a: Chord · Arpeggio, was All positions, which already lights every chord tone per window; the round adds the runs list under it and no Scale-menu entries. The text below is the 2 Dec plan): Scale-menu entries under an Arpeggios heading, played as a line through every chord tone in the CAGED window (more than the voicing: C in the C shape adds G on string 1 fret 3; the A shape needs C♯ on string 5 fret 4). First set: major, minor, diminished and augmented triads; 7, maj7, m7, m7♭5, dim7. Major-type qualities use the major windows, minor-type the minor; dim, aug and dim7 windows to check. Risk (layer check 1): whether Chord → All positions already lights every chord tone per window; checked in the Harmony concept round. Round after the overlay build, with the scale list review (item 72: Scale menu, runs list or both; options: grouped headings, a short default list with More scales, fewer default rows). Lessons: Learn units 4–6. Source: Project doc `claude/fretboard-trainer-arpeggios-decisions-2026-12-02.md`.
- **Harmony · Modes, back in** (out of the build since v0.63, TC 14 Dec, HANDOFF §4 item 183): `apps/fretboard/modes.jsx` is kept in the repo, imported by nothing; its CSS stays in `app.css` (`.mstatus`, `.mtab`, `.tones`, `.mdl`) and its view sentence was `hmodes` (`desc.jsx`, v0.59–v0.62). To bring it back: the Harmony view control (`harmony.jsx` `HARMONY_VIEWS`, `hv` state in `main.jsx`), the `md` link fields (`url.js`, now read-only in `lg`), the row link to the Scale tab (`showMode`, v0.62 `main.jsx`), its rows in `linkcheck.js`, and decision 64 (where Modes lives: Harmony and Learn, or its own tab).
- **Fingering** (parked, TC 2 Dec): to specify later for chords, scales and runs: economy of motion, efficient fingering, barre chords. No round planned.

## 5. Out of scope (recorded)
- Other tunings (25 and 29 Nov). The review found demand in 5 apps (U4); the decision stands; flagged in review §4.3.
- Microphone features; tuner; metronome (separate apps).

## 6. Function-first design audit (5 Dec 2026): proposed changes
Source: `docs/reviews/Function_Design_Audit.md` §5. Accepted 13 Dec (HANDOFF §4 items 93–104); items 1, 4, 6 built in v0.58, the rest in v0.60 except Present (item 2). Layout items wait for the watch-first session (item 56); the type scale and gold wait for the combining pass across the four apps.
1. **Neck first on phones** (mock-up A; item 94). Head menu, Key and Scale on one row, Display button, summary line hidden while it repeats, sentence under the neck. Effort M.
2. **Present** (mock-up B; item 95). The neck sized for a room; interim: first run at 1,600 px and wider picks XL and 0–15 (**built in v0.60**, 95 b). Present itself still to build. Effort M.
3. **One shape first; the ruler as the color key** (mock-up C; items 96–97). **Built in v0.60.**
4. **Marker labels half the marker** (mock-up D; item 98), then the type scale 12 · 14 · 16 · 20 with three weights (item 99). Effort S, then M. The family spec sets the scale and faces (9 Dec, §8 below).
5. **Links open to fit the screen** (item 100). **Built in v0.60** (with items 152–153).
6. **Gold and CAGED apart** (items 101–102). Effort S once decided. The family spec's answer: no gold in this app (item 108, §8 below).
7. **Touch widths to 44 px** (Position numbers, Octaves, numerals, ‹ ›, − +, ▲ ▼, ☆). Met in v0.58.
8. **Cut the repeats** (summary line, panel hint, Filter label). Superseded by v0.58's readout; Filter label met in v0.58.
9. **String numbers on the neck** (item 103). **Built in v0.60** (number and open note on one line, "1 e"; item 155 c).
10. **Small cues** (inlays, hatch, step-chip swatch letter, one highlighted-tone look). Inlays and the highlighted tone met in v0.58; hatch cut and the swatch letter **built in v0.60**.
11. **Saved rows, Help sections, Identify name, ▸** (item 104). Saved rows, Identify name and ▸ met in v0.58; Help sections **built in v0.60**.
Also for the list review (items 6 and 72): the runs list's first column reads "Three strings" on 28 of 38 rows for C major pentatonic.

## 7. Curriculum and lessons: tentative notes (TC, Dec 2026)
**Parked until after Beta testing (TC, 13 Dec 2026):** the lessons plan, the curriculum guide and the link pilot (HANDOFF §3).
Logged as TC asked on 4 Dec, to inform later steps. **Everything here is tentative;** none of it is a decision. The decided curriculum items are HANDOFF §4 items 49–57, 62–66 and 86–89.
- **Larger project:** possibly a Patreon channel with a laid-out guitar curriculum; the app as the expository device for parts of it. Aim: a subscriber base and recurring income (Patreon, the app or both; pricing open), business for one-on-one teaching, and a way in for beginners who do not know what to look for. Lessons in sequence, with any lesson open for touch-ups.
- **Doubts to weigh first:** a crowded market; time, development and hosting costs; filming and editing as the real time sink. Idea: build over the winter, push from spring 2027.
- **Content ideas:** fundamentals outside theory (right-hand tone, pick or fingers, pick grip, fingerstyle, pickup selector and tone knobs, picking position); a theory sequence with NNS and ear training: root → triads → 7ths → pentatonic → major and minor (relative minor, modes) → chromatic and blues notes (♭7, ♭3, the country ♭5); everything built from shapes (CAGED) off the root.
- **Earlier proposal to merge** (the "Interactive Guitar Fretboard App Development" chat): shape first (open strings → one box → two boxes → full CAGED → chord tones in shapes → arpeggios → moving triads → over changes), with theory steps as the spine and shapes as how each shows on the neck. New against it: the chromatic and blues layer, a note-naming start, ear training, NNS, tone and technique.
- **Open:** technique or note names first; the pedagogy deep dive (best practices and a teaching philosophy) in a later session.
- **Format:** video is the hang-up (camera time, scripting, angles, light); a clear non-video format preferred if one works. If filmed: title cards, several shots (picking hand, fretting hand), tab with correct rhythm scrolling in sync.
- **Non-video formats under thought:** in-app lessons (short text steps that open preset views); audio with synced scrolling tab; written lessons with diagrams and audio; short hands-only clips; animated fretboard playback (recordable for social clips); live group classes; a workbook; practice packs pairing backing tracks with ChordCharts charts; in-app drills, quizzes and ear training.
- **Planned feature, tentative: an in-app lesson player.** Each lesson a scripted, steppable run of fretboard states (light the root → add the 3rd → add the 5th → move to the A shape) with captions and recorded audio. Built once; lessons are then step lists plus an audio file; synced tab could join later.
- **Chord relationships** (♭7 of V = 4 of I; the IV's tones in the key; what Vsus4 means for I): a flow or Sankey-style view of a typed progression, Nashville numbers first, for intermediate and advanced players of any instrument. Likely a separate view or app, not the Harmony tab (which shows movement on the neck).

## 8. Family design system (9 Dec 2026): the design build
**Built in v0.58 (13 Dec), items 1–7 below,** on v0.57's tabs; record `docs/reviews/Design_Build_2026-12-13.md`. Left for later rounds: Learn · Explore in the head (with the Learn engine), the Explore tab names and Harmony (the structural pass, item 91; built in v0.59), Over's controls (125, 129) and Harmony's (131) on the kit when they are built, the list review's sort control (items 6 and 72), Present (95). Open: HANDOFF §4 items 136–142.
Source: `docs/family/README.md` (this app's "Spec value replaces audit value" table); the spec is in the ChordCharts repo. Items 107–110 settled 12 Dec (118 a); layout mocked up 12 Dec (item 6 below). Proposed; waits for the audit's items 93–104, items 120–135 and the watch-first session (item 56). One build, after ChordCharts, Chord Paths and the steel app.
1. Tokens: the family neutrals in `core/design.css` (Light, Dark; Stage and High contrast keep their neutrals), the board on `panel`, fret wires and inlays on `edge`, `gray` for the other-note dot. Effort S.
2. On = an ink fill: segmented controls, Major / Minor, the tabs as one segmented control in the head; Key without gold. Effort S–M.
3. Type: Fira Sans Condensed + Fira Sans self-hosted, the signs face in place of "FT Music"; 12 · 14 · 16 · 20; captions in sentence case. Effort M.
4. Shapes: 1.5 px ink edges with no fill, radius 8 / 12, marker corner 20 %, drawn icons for the typed glyphs. Effort M.
5. Checks: this repo's audit scripts and the family's `family_tests.py` re-run on the new values.
6. Layout (12 Dec, conformity mock-up `docs/reviews/Conformity_Mockup_2026-12-12.md`; items 120–135 open): the head (name · Learn · Explore · ⋯ ⚙), the Explore tabs as one segmented control, the neck first and pinned with a readout under it, controls in two pane tabs on phones (rows under the neck on a laptop, item 120), Filter / Settings / Saved as sheets, the selector types of the record's §4. Measured on the harness: neck top 591 → 116 px on a 390 × 844 phone, 19 → 8 controls above it, 0 touch targets under 44 px outside the runs table. Effort L (one round, with 1–5). Harness to start from: `docs/reviews/conformity_2026-12-12/harness.patch` (mock-up code, not app code).
7. Label color per tile fill: a Light Neutral chord tone is an ink fill and takes a bench-colored label (finding 4). Effort S, with 1.
Waits for: items 120–135, the audit's 93–98, 100, 103, 104, and the watch-first session (56, 116 a). Order in the family: after ChordCharts (built), Chord Paths and the steel app.
