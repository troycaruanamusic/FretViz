# Family design system · pointer for the Fretboard Trainer

Docs only (9 Dec 2026). **The canonical spec lives in the ChordCharts repo:** `docs/family/Family_Design_System.md` (PR https://github.com/troycaruanamusic/ChordCharts/pull/194; on its branch: https://github.com/troycaruanamusic/ChordCharts/blob/r399-family-design-system/docs/family/Family_Design_System.md). It sets one shared look for ChordCharts, this app, the steel app, Chord Paths + Moves and the Tuner, starting from Chord Paths + Moves (TC 9 Dec). This file holds only what this app's design build needs from it. Where the two differ, the spec wins.

- Tests on the final values (this app's four themes, Standard and Color-safe): `https://github.com/troycaruanamusic/ChordCharts/blob/r399-family-design-system/docs/family/tests/Family_Tests.md`, sections 1, 4, 5 and 6.
- Mock-up board (Scale at first run, phone, before · after · Chord Paths): `https://github.com/troycaruanamusic/ChordCharts/blob/r399-family-design-system/docs/family/mockups/board_fretboard.webp`.
- The shared check to re-run after a restyle: `tools/family_color.py` and `tools/family_tests.py` in that folder; this repo's own audit scripts stay in `docs/reviews/function_design_audit/scripts/`.

Labels as in the spec: **[F]** fact, **[I]** inference, **[O]** opinion. **Built in v0.58** (13 Dec 2026, the design build; record `docs/reviews/Design_Build_2026-12-13.md`), on v0.57's four tabs; the structural pass (HANDOFF §4 item 91) and Learn are not built. HANDOFF §4 items 107–110 were settled on 12 Dec (item 118 a); §3's "gold for Key and Major / Minor only" and the 29 Nov tab look are reversed by them.

## What the spec sets for this app, in short
- **Neutrals:** paper `#F6F7F4` / ink `#17212B` (Light), `#12181E` / `#E9EDEF` (Dark); Stage and High contrast keep today's neutrals. The board = `panel`; fret wires and inlays = `edge`.
- **On = an ink fill** (segments, the open tab, Major / Minor); no filled or tonal button, a 1.5 px ink edge instead.
- **No gold in this app.** Gold is the highlighter on ChordCharts' chart page only. Key is the first select in the bar under its caption (answers items 101 and 102).
- **Type:** Fira Sans Condensed + Fira Sans, self-hosted; 12 · 14 · 16 · 20 (+ 24 for the Chord finder's name); weights 400 / 500 / 600 (answers item 99).
- **Unchanged and this app's own:** the CAGED colors, the split marker, Color-safe, the ruler, the root's inner frame.
- [F] Measured on the mock-up: with the family values alone the neck starts 13 px lower on a 390 × 844 phone (591 → 604 px), so they should land with or after the neck-first layout (audit mock-up A), not before it [I].

## Spec value replaces audit value
From the spec's section 7.2 (the audit = `docs/reviews/Function_Design_Audit.md`).

| Item | Audit value | Spec value | Why |
|---|---|---|---|
| Type scale (item 99) | 12 · 14 · 16 · 20; weights 400 / 600 / 800 | 12 · 14 · 16 · 20 (+ 24 for Identify's chord name); weights 400 / 500 / 600; Fira Sans Condensed + Fira Sans | The sizes agree; weights and faces from the baseline |
| Mapping | 20 title; 15 tabs; 14 controls; 13 / 12.5 lists and rulers; 11 captions | Title 20 · tabs and controls 16 · list rows and Help 14 · captions, tags, headers, fret numbers 12 | 11 sizes → 4 |
| Captions | 11 px capitals, tracked | 12 / 500 Condensed, sentence case, muted | Baseline has no capitals |
| Marker labels (item 98, mock-up D) | Half the marker, weight 800 | Half the marker, weight 600 Condensed | Baseline weight |
| Gold and CAGED (item 101) | a) G toward yellow-green · b) Key marked by form · c) accept; settle here | Key carries no gold: the first select in the bar under its caption; Major / Minor a lit segment | Ends the pair (ΔE 6.4–7.6) with no palette change. **Reverses** HANDOFF §3 "gold for Key and Major / Minor only": F5 |
| Gold on High contrast's highlighted tone (item 102) | It loses gold | No gold in the app; the highlighted tone takes one look with a second cue (a ring) | 3.4 |
| Tokens | The four-theme navy set | Section 3.1; the board = `panel`; fret wires and inlays = `edge` (3.23–3.83; inlays today 1.61–2.19) | Baseline; settles the audit's inlay item |
| Segmented track | Gray thumb, 1.5 px ring, bold | Family segmented control, the choice lit | 3.6 |
| Tabs | Underline tabs (TC 29 Nov) | The primary mode switch as one segmented control in the head | 3.8.1. **Reverses** the 29 Nov tab look: F13 |
| Buttons, menus | Tonal with a 1 px edge | No fill; 1.5 px `ink` (utilities `edge`) | 3.7 |
| Radii | Three: 8 control, 12 surface, 27 % marker | 8 · 12 · marker 20 % | **Reverses** the 25 Nov 27 %: F8 |
| Glyphs ▲ ▼ ‹ › ◀ ▶ ▸ ✕ ▾ ☆ | Keep most; ▸ → ▾ | Drawn icons from the family set | 3.7 |
| 𝄫 𝄪 ("FT Music") | Two embedded glyphs | Family Signs | One face |
| Neutral dots | Chord tone = text color; other = muted | Chord tone `ink`, other `gray`; root keeps its frame | Tokens |

**Keep specific:** section 4. **Not changed by this pass and still the audit's:** neck first on phones (A), Present (B), the first-run view (C), links that fit the screen, 44 px widths, the small cues, string numbers.

## Keep specific to this app
From the spec's section 4.

| Kept | Reason | Status |
|---|---|---|
| The five CAGED colors, the two-color split, the Color-safe set, the ruler | [F] CAGED is this app's position system (TC 18 Nov); Standard stays the default (29 Nov) | *Stands* |
| Marker labels tied to the marker; neck sizes XS–XL | The neck is read at a glance | Audit item 98, open |
| 34 px controls with a fine pointer | The neck has to stay high on a laptop | [O] |
| The neck drawing: board, nut, frets, inlays | The instrument | Values re-pointed to the family tokens (7.2) |

## Layout mock-up (12 Dec)
The structure drawn to this spec and Chord Paths' layout, with measures and the selector table: `docs/reviews/Conformity_Mockup_2026-12-12.md` (HANDOFF §4 items 120–135). Items 107–110 are settled (12 Dec, item 118 a).

## Proposed spec changes from this app (FretViz v0.63, 14 Dec 2026)
Built here only (TC 14 Dec, item 175: "FretViz + a spec note"); the spec in the ChordCharts repo, ChordCharts, TheoryViz and SteelViz are unchanged. For the next family pass. Record `docs/reviews/Device_Feedback_2026-12-14.md`.

| Spec | Now (3.8.3 etc.) | Proposed (built in FretViz v0.63) | Why |
|---|---|---|---|
| 3.8.3 Pane tabs | Two equal 44 px boxed buttons, quiet edge, the open one lit (ink fill) | Underline tabs: the two names on one full-width 1 px `line` rule; the open name in `ink` with a 3 px `ink` bar on the rule under it, the other `muted`; no box, no fill; equal halves, 44 px tall (`core/design.css` `.ptabs`) | [F] On a phone four levels shared one look: Explore tabs, a view switch (Voicing · Arpeggio), the pane tabs and the options are all segmented or boxed. [O] Tabs that look like tabs separate "where the controls are" from "what is chosen" (TC's 14 Dec device run; his 29 Nov "tabs should read as tabs, not buttons") |
| 3.8.4 Readout | One panel line under the picture; its buttons drop to a second line when they leave the name under 150 px | The button sits at the right of the title line; under the keep rule it drops to a second line only where the name would wrap. ☆ is gone in FretViz (Saved removed, item 180) | Item 181; [F] on a 390 px phone 199 of 240 Scale titles keep Whole neck beside them, none wraps |
| 3.8.5 Lists | A list's filters as a row of controls under its header | A funnel button in the list's header row (the count as a badge on its corner); the filters on as chips with ✕ beside it; the filters in a sheet titled Filter, Clear all in its head (`core/ui.jsx` `ListFilter`). The neck's own Filter sheet is named Show | Item 178 a: one place per filter job, the list header carries its own state |
| 3.8 Pinned picture | The picture and its readout pinned while they take 60 % of the window or less | FretViz: the neck and the readout's first row pinned in Rows and in views with no list; the rest pinned only within 60 %; nothing pinned in Cards or past 75 % | Items 174 a, 176 a, 184; app-specific until another app has a list under a tall picture |

## For the design build
Order in the family: ChordCharts first, then Chord Paths, the steel app, then this app, after HANDOFF §4 items 93–104 are answered and the watch-first session (item 56). Prompt: the spec's section 11.
