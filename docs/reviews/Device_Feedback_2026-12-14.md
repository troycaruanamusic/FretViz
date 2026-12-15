# FretViz · device-feedback round (14 Dec 2026, v0.63)

TC's device run on v0.62 (Project doc `claude/fretviz-device-feedback-2026-12-14.md`) gave items 174–183 and item 13 (home-screen install). TC's answers, 14 Dec: 174–183 all as recommended (174 a, 175 a, 176 a, 177, 178 a, 179, 180, 181, 182 a, 183); 13 a, "use current favicon". Branch `device-feedback-2026-12-14` from `main` 1a17f42 (v0.62; PRs #48 and #49 merged), PR into `main`. Scripts, measures and boards: `docs/reviews/device_feedback_2026-12-14/`.

Labels: **[F]** measured or read from the code, **[I]** inference, **[O]** Claude's call or opinion.

## 1. What was built
| Item | Built | Where |
|---|---|---|
| 174 a pinned neck | Each view's neck block is two parts: `.boardwrap` (the neck and the readout's title line) and `.rdx` (the filters named, Over's relation line, Degree in key, a run's notes, Harmony's strip). In Rows, and on views with no list, `.boardwrap` is always pinned; `.rdx` is pinned under it while both take 60 % of the window height or less, else it scrolls (`data-compact`). Refit on render, resize, the faces arriving and any size change (ResizeObserver); pinning changes no size, so the state settles at once. | `main.jsx`, `neck.jsx` Board, `atlaschords.jsx`, `chords.jsx`, `app.css` |
| 175 a pane tabs | Underline tabs: text on a 1 px rule, the open one in ink with a 3 px ink bar, the other muted; no frame, no fill; 44 px. In this repo's shared core. | `core/design.css` `.ptabs`, `core/ui.jsx` |
| 176 a Cards | `data-list="cards"` unpins the neck (Scale's list and Voicing); a card tap lights it on the neck and scrolls the neck back into view. Voicing opens on Cards (its default since 25 Nov), so its neck is not pinned on first open. | `scale.jsx`, `atlaschords.jsx`, `main.jsx` |
| 177 Dot color | Removed; the dots always carry the CAGED colors (Standard or Color-safe from Settings); Over keeps its membership view. `dots=neutral` and `dots=caged` are read, never written. | `neck.jsx`, `main.jsx`, `url.js` |
| 178 a list filters | A funnel (drawn icon) in each list's header row, a count badge, each filter on as a chip with ✕ beside it; the filters in a sheet titled Filter, Clear all in its head. Runs: Octaves, Strings, Span, and Octave up (moved from the header row, item 186); Positions: Octave up; Voicings: Type, Strings, Inversion. The bar's Filter is now Show (button and sheet). | `listfilter.jsx` (new), `pathlist.jsx`, `atlaschords.jsx`, `neck.jsx`, `core/ui.jsx` icon `filter` |
| 179 run note tiles | Letters dropped; the tile's own 3 px underline in the window color, split half and half for two windows; the window still named in the tile's label for a screen reader. | `pathlist.jsx` `PathSteps`, `app.css` `.pchip` |
| 180 Saved | Removed: ☆ / ★, the Saved sheet, import / export, the starter views, ★ Undo. ⋯ holds Copy link and Help. `ft:saved` is left in the browser, unread. Files deleted: `savestar.jsx`, `saved.jsx`, `core/saved.js`. | `main.jsx`, `head.jsx`, `examples.js`, `help.jsx` |
| 181 Whole neck | On the readout's title line, at its right. When the title and the buttons do not fit one row (a 360 px phone with a run chosen, Over's two title lines at 390 with a run), the buttons drop under the title at the right, still pinned, and the title keeps one line [F: §3]. | `pathlist.jsx` `PathPanel`, `core/design.css` `.readout` |
| 182 a Harmony shapes | Unchanged: a shape in two forms keeps the split fill and both letters (checked). | — |
| 183 Modes | Out of the build: Harmony is Chords alone, no view switch; `hv=modes` and `p=modes` links open Chords on the Key they name; Modes' own link fields read, never written; `modes.jsx` kept in the repo (BACKLOG §4). | `harmony.jsx`, `main.jsx`, `url.js`, `linkcheck.js`, `desc.jsx` |
| 13 a install | Home-screen icons from favicon A (the G·E split marker): `icon.svg` → `icon-192.png`, `icon-512.png` (clear ground, 448 of 512 units); `icon-maskable.svg` → `icon-maskable-512.png` (Dark bench #12181E, full bleed, marker 280 units, inside the 80 % circle); `apple-touch.svg` → `apple-touch-icon.png` 180 × 180, opaque. Manifest and page colors #0D131A → #12181E (v0.58 Dark `--bg`); `display: standalone`, `start_url` and `scope` `./`, `id` `./` unchanged; `sizes="180x180"` on the Apple link. Help: Links, and Install and offline (one line per platform). | `apps/fretboard/icons/`, `manifest.webmanifest`, `index.html`, `help.jsx` |

[O] Claude's calls, listed for TC as HANDOFF §4 items 184–190: ‹ › on Harmony's title line (184); no pin when the neck and title line alone pass 85 % (185); Octave up in the Filter sheet (186); the underline tabs in the other repos (187); the "any" icon on a clear ground (188); stored Saved views left unread (189); the 60 % rule counting every pinned row (190).

## 2. Checks (all on the built page, Chrome; scripts in this round's folder)
- `check_device.py` (new): **46 / 46**. 174 (Rows pinned while scrolling, a run chosen; the notes row in the pinned part; ‹ › step while scrolled; Over and a run go compact; Harmony at 360 × 780 compact with ‹ › stepping; a phone on its side), 175, 176 (Voicing and Scale cards: unpinned, a tap puts the card on the neck and brings the neck to the top; Rows pin again), 177 (three Neutral links open CAGED), 178 (funnel, badge, chips, ✕, the sheets, Clear all, Show), 181 (360, 390, 1,280), 182 a, 183, 13 a (Chrome's `Page.getInstallabilityErrors` empty in a profile on disk; manifest fields; service worker; Apple tags; an offline launch with the network off after one visit; icon sizes; the Apple icon opaque; the maskable marker's farthest pixel 175 px from the center, inside 204.8; the "any" icon's colors).
- `check_round.py`: **54 / 54** (four expectations moved: Neutral opens CAGED, Saved left unread and ⋯ without Saved, step chips' underline, Help's Install section; the icons and manifest colors added).
- `check_behavior.py`: **30 / 30** (Modes flow replaced by Modes links opening Chords; Saved flow moved to `check_round.py`; Help copy).
- `check_over.py` against v0.62: **46 / 46** (B1: Over: None necks identical to v0.62 on 32 link × width pairs, `dots=neutral` links against v0.62's CAGED neck; the independent tile model unchanged; D: 474 Over titles on one line at 360 and 390 px, the two diminished scales included, which wrapped at 360 in v0.61–v0.62).
- `linkcheck.js` in the build: 35 links (seven added: `hv=modes` with Modes' fields, three `dots` links; four Modes rows now open Chords); the words a rewritten link must not hold now include `dots=`, `hv=modes` and Modes' fields.
- Frames (`capture_device.py`): 152 (76 v0.63 beside 76 v0.62), Light and Dark, 360, 390, 834, 1,280 px and a phone on its side; 0 page errors; **0 label wraps or cuts** in v0.63 frames (v0.62: 0); touch targets under 44 px on touch widths: only Help's mail link (inline text, as in v0.62). Boards: `board_pinned_scroll_390.webp`, `board_cards_tap_390.webp`, `board_first_run.webp`, `board_lists_sheets.webp`, `board_laptop_1280.webp`; measures `measures_frames.json`.

## 3. Measures: what stays pinned [F]
Pinned heights in px (neck block top to the bottom of the pinned part); 60 % and 85 % of the window in brackets.

| View | Window | v0.62 | v0.63 |
|---|---|---|---|
| Scale, first run (Position 1 C, notes row) | 390 × 844 (506 / 717) | 488, all | 463: title line 379 + rest 84, all |
| Scale, a run chosen, Rows | 390 × 844 | 488, all | 463, all |
| Scale, Over on, no run | 390 × 844 | 484, all | 488: 381 + 107, all |
| Scale, Over on and a run | 390 × 844 | 606 (72 %), all | 429, compact (the rest, 181, scrolls) |
| Harmony · Chords | 390 × 844 | 498, all | 357, compact (the key line and strip, 164, scroll) |
| Harmony, sevenths in C♯ harmonic minor | 360 × 780 (468) | 560 (72 %), all | 405, compact |
| Scale, first run | 360 × 780 | 488 (63 %), all | 427, compact |
| Scale, first run | 1,280 × 800 (480) | 482, all | 420, compact |
| Chord · Voicing (Cards) | 390 × 844 | 447, pinned | not pinned (176 a) |
| Scale | 844 × 390 (phone on its side) | 404, not pinned | 343, not pinned (over 85 %, item 185) |

[I] The v0.62 rule measured the neck and readout and let the rows under them ride along, so a pinned block reached 72 % of a phone; v0.63 counts every pinned row, so at most 60 % is pinned with everything, and past that only the neck and the title line. Harmony on a 390 × 844 phone and the first run at 360 × 780 and 1,280 × 800 now pin the title line alone where v0.62 pinned everything: their strip or notes row scrolls (item 190).

## 4. Not done here
- The family spec (ChordCharts repo, 3.8.3), TheoryViz and SteelViz for the underline pane tabs: outside this repo (item 187).
- Device pass: not run (`docs/DEVICE_CHECKLIST.md` D36–D47: the installs on iPhone, iPad and Android and an airplane-mode launch are TC's).
- Installability on Safari (iOS, iPadOS) cannot be checked here: Chrome's check is the one run [F]. iOS uses the Apple touch icon and title, not the manifest's icons [I].
