# FretViz · device-feedback round (14 Dec 2026), v0.63

HANDOFF §4 items 174–183, from TC's 14 Dec device run (Project doc `claude/fretviz-device-feedback-2026-12-14.md`). Branch `device-feedback-2026-12-14-b`, on `main` 1a17f42 (v0.62; PRs #48 and #49 merged); a draft PR into `main`.

**A second build of this round.** When this branch was pushed, another chat had already built the same round as PR #50 (branch `device-feedback-2026-12-14`, 18:08 UTC, items 174–183 and 13 a: install icons; its record has this file's name on that branch). The two were built independently from the same prompt. Merge one, not both: they touch the same files. This branch's item numbers 184–188 collide with PR #50's 184–190 and mean different things; if anything here is ported to #50, renumber it there. The differences are in §5.

Labels: **[F]** fact (measured, computed or read from the code) · **[I]** inference · **[O]** opinion (Claude's call).

## 0. TC's answers (14 Dec)
- 174–183: "build all as recommended": 174 a, 175 a, 176 a, 177, 178 a, 179, 180, 181, 182 a, 183.
- 175 a reaches the family spec (3.8.3, in the ChordCharts repo) and TheoryViz and SteelViz: TC chose "FretViz + a spec note". Built here only; the proposed change is in `docs/family/README.md` for the next family pass.

## 1. What is built [F]
**174 a, 176 a · the pinned neck** (`main.jsx` fit; `neck.jsx` `NeckBlock`; `app.css` `.boardwrap`, `.rdmore`). Each pinned view now draws two blocks: `.boardwrap` (the neck and the readout's first row: ‹ ›, the title with its filter line, the button) and `.rdmore` right after it (Over's relation line, Degree in key, a run's notes, In key's strip). After every render, on resize and on any height change (ResizeObserver):
- In Rows and in the views with no list (Chord · Arpeggio, Harmony · Chords), `.boardwrap` is pinned (`data-stick`); `.rdmore` is pinned under it (`top` = the first block's height) while both together take 60 % of the window or less (`data-stick="all"`), else it scrolls with the page under the pinned block (`data-stick="neck"`).
- In Cards (`data-cards` on the view: Scale's list, Chord · Voicing's list, whose default is Cards) nothing is pinned; a card tap already called the scroll to the neck (`toBoard`, `pick(c, true)`), which now always runs, as the neck is off screen.
- When the neck and its first row alone pass 75 % (a phone on its side) nothing is pinned, as in v0.62 (item 184).
- The relation line is its own panel band under the readout (4 px gap), so it can scroll away while the readout stays.

**175 a · pane tabs** (`core/design.css` `.ptabs`): the two names on one full-width 1 px rule; the open one in ink with a 3 px ink bar on the rule, the other muted; no box or fill; equal halves, 44 px. Markup unchanged (`PaneTabs`, `role=tab`).

**177 · Dot color gone**: `DotGrp` removed; the Board draws CAGED fills whenever Over is off (`caged = !over`); with Over on, the membership view and the gray ruler as before. `dots` moved to the link's read-only part (`url.js` `lg`); a `dots=neutral` link opens with CAGED dots and is rewritten without `dots`. Neutral's tokens stay (Over and the chord cards use them).

**178 a · the lists' Filter** (`core/ui.jsx` `ListFilter`, the drawn funnel, `.fbtn`): in the list's header row after Runs · Positions and Rows · Cards, a 44 px (34 with a mouse) funnel button with the count as a badge on its corner, then a ✕ chip for each filter on; the sheet "Filter" holds the filters, Clear all in its head once one is on. Scale's runs: Octaves, Strings, Span, Copies (the Octave up toggle, item 188); Positions: Copies alone. Chord · Voicing: Type, Strings, Inversion (chips read as the empty state's Remove buttons: "Type: Closed triads"). The filter rows under the list headers are gone. The View bar's Filter button and sheet are **Show** (`data-showbtn`, sheet `show`), contents unchanged.

**179 · run note chips** (`pathlist.jsx` `PathSteps`; `.pchip[style]::after`): the letters (`.pwl`) are gone; a 3 px bar in the window's color runs under the note, split half and half where two windows hold it; `title`, `data-win` and a hidden line still name the window. The ruler, Position's tiles and the list's Position column keep their letters.

**180 · Saved gone**: `saved.jsx` and `savestar.jsx` deleted; ☆ removed from every readout (Scale, Arpeggio, Voicing, Harmony · Chords, Chord finder); ⋯ = Copy link, Help; the starter views, `migrateStarter`, `keepFull` and `ft:frets60` gone. `ft:saved` is left in the browser, unread and unchanged. `core/saved.js` stays in core, no longer imported. Help: the tip line names Copy link, the Saved line leaves Links (now "Links and offline"), Privacy says stored views stay unread. BACKLOG §1 item 4.

**181 · the readout's button on the title line** (`core/design.css` `.readout`, `.keep`): the readout row aligns to its top, so ‹ › and the button sit on the title line; every readout with a button (Scale's Whole neck, Voicing's and Harmony · Chords' Arpeggio) uses the keep rule (title on one line; the button drops under it at the right only where the title would otherwise wrap; item 185); the button's padding 14 → 10 px. The filter line may take three lines (was two), so Voicing's line ("Closed triad · 2nd inversion · strings 1–3 · x x 0 1 0 · D/C form") is no longer cut.

**182 a · kept**: a Harmony · Chords shape in two CAGED forms keeps the split fill and both letters (checked).

**183 · Harmony · Modes out**: `harmony.jsx` is Chords alone (Key first in the pane, no view switch); `modes.jsx` stays in the repo, not imported; the `md` state is gone and the Modes fields (`mview`, `find`, `findmode`, `hit`, `open`) are read and dropped; `hv=modes` (v0.59–v0.62) and `p=modes` (to v0.58) open Harmony · Chords on the chart's Key. `desc.jsx` `hmodes` and Help's Modes rule gone. BACKLOG §1 "Removed for now" says how to bring it back.

**Links** (`linkcheck.js`, run by the build): the Modes rows now expect Harmony · Chords; new rows: `dots=neutral` (two), `hv=modes` with the finder and rows open, the four starter views' links as v0.62 wrote them, a saved Voicing view with `dots=neutral`. `dots=`, `hv=modes`, `mview=`, `find=`, `findmode=`, `hit=`, `open=` join the words a rewritten link must not hold. 40 rows pass.

**Size**: page 341.5 → 323.3 KB, 56 → 52 modules (Saved, ☆, Modes and the saved-view store out of the bundle).

## 2. Claude's calls (Opinion) [O] (HANDOFF §4 items 184–188)
- **184, the 75 % guard.** 174 a says "always pin the neck in Rows". On a phone on its side the neck and its first row take 84–94 % of the height, so pinning would leave 25–60 px for the page; nothing is pinned there, as in v0.62. The guard sits at 75 % rather than 60 % so a 375 × 667 phone (58–68 %) and an iPhone in Safari with its bars showing (390 × 664: 55–63 %) keep the pin, which is the case TC reported.
- **185, the keep rule for Whole neck.** 181 puts Whole neck on the title line; the round's brief also asks for no label wraps. Beside ‹ › (92 px) and Whole neck (99 px) a 390 px phone leaves the title about 139 px; "major and minor pentatonic" (203 px) and the diminished scales (177 px) cannot fit. Whole neck stays on the title line wherever the title fits and drops under it at the right only for those, the rule Harmony · Chords has had since v0.59 (148 a). Measured with a row chosen (`measure_titles.py`): no title wraps at any width; Whole neck drops for 41 of 240 Scale titles at 390 px, 36 at 414, 75 at 375, 116 at 360. With the button always on the title line instead (`measures_titles_always.json`): 41 titles on two lines at 390 px, 116 at 360, but the readout stays 58–77 px tall at 390 (58–106 with the keep rule).
- **186, what stays pinned past 60 %.** The filter line ("Position 1 C", the run's name) and Over's "over …" line sit beside ‹ › in the first row, so they cost little or no height and stay pinned with the title; the relation line, Degree in key, the run's notes and In key's strip scroll.
- **187, views with no list.** Chord · Arpeggio and Harmony · Chords have no Rows or Cards; they follow Rows (pinned), so the neck stays in view while the controls under it scroll.
- **188, Octave up in the list's Filter.** It is a list option (it also shows a Position a second time, 12 frets up, on the neck); in the sheet it is captioned "Copies" so the caption does not repeat the toggle's name. The header row keeps three controls and fits a 390 px phone on one line.

## 3. Checks [F]
All on the build of this branch (v0.63), with v0.62 (`main` 1a17f42) built beside it. Scripts in `docs/reviews/device_feedback_2026-12-14/`.
- **Build**: passes (link check 40 rows, data checks, change list order).
- `check_device.py` (new): **27 / 27**. The pin rule on 8 views × 8 windows (64 pairs) and a 400 px scroll on each pinned one; a 390 × 844 phone and Safari's 390 × 664 pin the neck on every pinned view, a phone on its side nothing; Cards not pinned and a card tap lights it and scrolls up to the neck (Scale, Voicing); Rows pinned; pane tabs (rule, 3 px ink bar the tab's width, muted other, no box, 44 px, equal halves); no Dot color, a Neutral link draws CAGED fills; the lists' Filter (header funnel, sheet contents, badge, chips, ✕, Clear all, Positions, Voicing) and Show; Whole neck at the right of the title line where the title fits, under it otherwise, no title wraps, at 360–1,280 px; a two-form Harmony shape keeps its split fill and letters.
- `check_over.py` (the Over round's, moved to v0.63 against v0.62): **47 / 47**. The independent tile model (5,856 states, 772,992 cells, 0 differences); Over: None draws v0.62's neck markup on 32 link × width pairs, Neutral links as v0.62's CAGED neck; Show's Highlight; no Dot color; the view's link keeps Over (☆ gone); step chips' color bars and › gap; pinned with Over on; every Over title line on one line at 360 and 390 px with nothing chosen (the 24 diminished names that wrapped at 360 beside ☆ now fit); contrast in four themes unchanged.
- `check_round.py` (the audit round's): **53 / 53** (Neutral links open CAGED; stored views left unread; step chips' bars; "Links and offline").
- `check_behavior.py` (the structural pass's): **35 / 35** (Harmony with no view switch; Modes links → Harmony · Chords on the right Key; ⋯ = Copy link, Help; no ☆ on six views; Help names v0.63 and no Saved, ☆, Export, Dot color or Modes text; 547 words before Changes, was 590).
- `measure_titles.py` (new): see item 185 above; `measures_titles.json`.
- `capture_round.py`: 160 frames at 360, 390, 834 and 1,280 px, v0.62 beside v0.63, Light and Dark, with the scroll frames on a 390 × 844 phone: no page errors, **no label wraps or cuts**, no sideways scroll. Targets under 44 px: none new on a phone; at 1,280 px the 34 px mouse controls as before (the funnel, Show, Whole neck, Arpeggio, chips). Measures `measures_frames.json`; boards `board_phone.webp` (390 px, before and after), `board_scroll.webp` (scrolled 600 px), `board_lists.webp` (header chips, Filter, Show, ⋯, View pane).

The pinned parts (`check_device.json`): state, first block + rest in px, the whole block's share of the window.

| Window | Scale, Position 1 C | Scale, run | Over | Over + run | Voicing, Rows | Arpeggio | Harmony · Chords |
|---|---|---|---|---|---|---|---|
| 390 × 844 | all 384+52 (52 %) | all 384+52 (52 %) | neck 385+128 (61 %) | neck 403+184 (70 %) | all 415+0 (49 %) | all 384+0 (45 %) | all 362+132 (59 %) |
| 390 × 664 | neck 384+52 (66 %) | neck 384+52 (66 %) | neck 385+128 (77 %) | neck 403+184 (88 %) | neck 415+0 (62 %) | all 384+0 (58 %) | neck 362+132 (74 %) |
| 360 × 780 | neck 432+52 (62 %) | neck 432+52 (62 %) | neck 385+128 (66 %) | neck 451+184 (81 %) | all 415+0 (53 %) | all 384+0 (49 %) | neck 362+132 (63 %) |
| 375 × 667 | neck 432+52 (73 %) | neck 432+52 (73 %) | neck 385+128 (77 %) | neck 451+184 (95 %) | neck 415+0 (62 %) | all 384+0 (58 %) | neck 362+132 (74 %) |
| 834 × 1194 | all 384+52 (37 %) | all 384+52 (37 %) | all 385+77 (39 %) | all 403+133 (45 %) | all 384+0 (32 %) | all 384+0 (32 %) | all 362+66 (36 %) |
| 1280 × 800 | all 426+52 (60 %) | all 426+52 (60 %) | neck 427+77 (63 %) | neck 445+133 (72 %) | all 426+0 (53 %) | all 426+0 (53 %) | all 404+66 (59 %) |
| 1280 × 720 | neck 426+52 (66 %) | neck 426+52 (66 %) | neck 427+77 (70 %) | neck 445+133 (80 %) | all 426+0 (59 %) | all 426+0 (59 %) | neck 404+66 (65 %) |
| 844 × 390 | none | none | none | none | none | none | none |

[F] In v0.62 a 390 × 664 window (Safari with its bars) pinned nothing on Scale with Position 1 C, with Over on, or on Chord · Voicing (neck and readout 64–67 %); in v0.63 every one of those keeps the neck and its first row. [I] That is the case TC saw on his phone.

## 4. Device lines for TC (DEVICE_CHECKLIST D36–D43)
D36 pinned neck while Rows scroll (Over off and on, a run chosen) · D37 Cards scroll the neck away, a card tap brings it back · D38 underline pane tabs · D39 the lists' funnel, chips, Clear all and Show · D40 run note color bars · D41 ⋯, no ☆, Neutral and Modes links · D42 Whole neck beside or under long titles on 390, 375 and 360 px phones (item 185) · D43 a phone on its side pins nothing (item 184).

## 5. This build beside PR #50 [F from both branches' records; O where marked]
Same structure in both: the neck block split in two parts (here `.rdmore`, there `.rdx`) pinned by `main.jsx` with a ResizeObserver; Cards unpinned; underline pane tabs in this repo's core; Dot color gone; a funnel `ListFilter` with chips and Octave up moved into the sheet; Saved removed and `ft:saved` left unread; the keep rule for Whole neck; Modes out with `modes.jsx` kept. Differences:

| | This build (`-b`) | PR #50 |
|---|---|---|
| What stays pinned past 60 % | The readout's first row with its filter line and Over's "over …" line (they sit beside ‹ ›) (item 186 here) | The title line alone; the filter line scrolls with the rest |
| No-pin guard | Neck and first row over 75 % (item 184 here) | Over 85 % (its 185) |
| Harmony · Chords readout | Unchanged (no ‹ ›; the strip's arrows) | ‹ › added on its title line (its 184) |
| 175 a scope | TC's answer in this chat: FretViz only, a spec note in `docs/family/README.md` | Read as family-wide; proposes the spec and TheoryViz change (its 187) |
| 13 a install icons | Not in this prompt; not built | Built (icons, manifest and page colors, Help lines) |
| Checks | `check_device.py` 27 / 27; `check_over.py` 47 / 47; `check_round.py` 53 / 53; `check_behavior.py` 35 / 35; `measure_titles.py`; 160 frames | `check_device.py` 46 / 46 (with installability and an offline launch); `check_over.py` 46 / 46; `check_round.py` 54 / 54; `check_behavior.py` 30 / 30; 152 frames |
| Device lines | D36–D43 | D36–D47 |

[O] PR #50 covers more (13 a, installability checks) and came first; merging it and porting any of this build's calls TC prefers (the filter line kept pinned, the 75 % guard) is less work for TC than the reverse.
