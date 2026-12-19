# FretViz v0.65 · the streamline round (17 Dec 2026)

Items 209–225 and F1 of the 16 Dec blind review (Project doc `claude/family-blind-review-2026-12-16.md`; 211 as its section 4c), run under `docs/Review_Process.md`. TC's answers: P1 yes; 209–219 yes, 214 as Labels on the page; 220–225 a; F1 a; L1 a (the restyle is a later round); 203, 204, 206, 207 as built; C1 as drafted. One round, one PR; 211 stayed in it. Labels: [F] fact · [I] inference · [O] opinion.

## 1. Built
| Item | What |
|---|---|
| 209 | Over is out of the build. `over.js` and `over.jsx` stay in the repo; the neck's part is in v0.64 (0493321). |
| 210 | The neck is always frets 0–21: it fits from 834 px up and swipes on a phone, centered on what is chosen. A tap on the chosen row brings it back; a step through a run follows the note. |
| 211 | The Chord finder names every shape (§2). |
| 212 | No Highlight tiles. A tap on a note lights it everywhere; "Picked …" with ✕ under the neck. |
| 213 | Show all notes, in Settings, per browser. |
| 214, F1 | Labels on every tab: Numbers · Letters · None; the root reads 1; NNS gone. |
| 215 | No pane tabs, no Strings dimmer. Arpeggio's Position tiles sit with its chord. |
| 216 | One Scale menu beside Key: Common (Major, Minor, pentatonics, blues) · Modes · More. |
| 217 | Runs and positions listed once; Filter on Runs only (Octaves, Strings, Span). |
| 218 | The Scale list opens on Positions. |
| 219 | A chord opens on its familiar shape. |
| 220 | Start over: ⋯, and a tap on the name. Back undoes it. |
| 221 | Harmony: Play this chord opens Chord · Voicing on the familiar shape; strings and inversion under one fold. |
| 222 | Minor scales open on the E shape; positions read "E shape, frets 5–8". |
| 223 | The welcome card: one sentence, one button. No tour. |
| 224 | Cards for chords and positions, rows for runs. |
| 225 | Minor numerals ♭III ♭VI ♭VII; no F♭ for a leftover E; Am/C before C6 (no 5); an open shape at fret 12 reads "Open shape, 12 frets up". |

## 2. The Chord finder's names (211)
- The list and the rule are SteelViz's from its streamline PR #52 (`build/streamline`), not `main`'s older ones, so both apps agree; in `core/naming.js`, with FretViz's suffixes (7sus4, m7♭5) and spelling. [F]
- Every shape of three or more strings at frets 0–7 in a four-fret span, **138,920, none without a name** (a superset of the review's 104,802 playable ones). [F]
- `check_names.py` reads 27,396 names and 2,772 "if the bass plays" names back from their text with its own formulas: 0 wrong. Against SteelViz's engine: 24,576 note sets, 0 differences. [F]
- The review's grips (54 listed): 41 read the usual name first. The other 13, not forced:

| Shape | Usual | First name here | Under Also |
|---|---|---|---|
| xx0010 | C/D | Cadd9/D | D9sus4 (no 5) |
| 3x3211 | F/G | Fadd9/G | G9sus4 (no 5) |
| 302210 | Am/G | Am7/G | C6/G |
| x7678x | E7♯9 | E7alt | E7♯9 (no 5) |
| x3445x | Cmaj7♯11 | Cmaj7♭5 | Cmaj7♯11 (no 5) |
| 1x2200 | Fmaj7♯11 | Fmaj7♭5 | Fmaj7♯11 (no 5) |
| 3x344x | G7♯5 | Gaug7 (the app's name for it) | G7alt · F9♭5 (no 3)/G |
| 5x553x | Am11 | D7sus4/A | Am7add11 (no 5) |
| x53533 | Dm11 | G7sus4/D | Dm7add11 (no 5) |
| xx0210 | Am7/D | D7sus2 | Am(add11)/D · D9 (no 3) · C6/9 (no 5)/D |
| x02100 | Amaj9 | Amaj7sus2 | Eadd11/A · Amaj9 (no 3) · B13sus4 (no 5)/A |
| x02000 | Em(add11)/A or A9sus | A7sus2 | Em(add11)/A · A9 (no 3) · G6/9 (no 5)/A |
| x00033 | A9sus or G/A (no B in the shape, so neither fits) | Gsus2/A | Dsus4/A · A7sus4 (no 5) |

## 3. The five core tasks, 390 × 844, taps (a menu = 2)
| Task | v0.64 | v0.65 |
|---|---|---|
| A major scale (G) | 4, under the name "Modes" | 4, "Major" |
| A familiar chord (open G) | 4, and a search: it opened on x x 0 0 0 x, the open G 1,518 px down | **3**, opens on it |
| Switch to note names | 2 | **1** |
| Name a shape (x32210) | 6: "C6" | 6: "Am/C" |
| … and C9 (x3233x) | 6: "No name" | 6: "C9 (no 5)" |
| Start over | no control; 4 taps to undo two changes by hand | **1** |

## 4. Controls on the page at 390 px
A switch, a menu, a row of tiles or a fold counts as one; the head, the neck and its readout, and what sits inside a list are not counted (TheoryViz's and SteelViz's count). In brackets: the list's own switch and Filter.

| View | v0.64 | v0.65 |
|---|---|---|
| Scale · Positions | 11 (3) | **3** (1) |
| Scale · Runs | 11 (3) | **3** (2) |
| Chord · Voicing | 7 (2) | **4** (1) |
| Chord · Arpeggio | 11 | **5** |
| Chord finder | 3 | **2** |
| Harmony | 7 | **5**, the fold included |

**Over the limit of four:** Arpeggio (Position joined it by 215 a) and Harmony (the fold, by the review's own result). Item 228.

## 5. Reversals
Approved with the items: Over (30 Nov, 3 and 13 Dec) · Frets and its windows (25 and 29 Nov, 13 Dec 95 b and 152 c, 15 Dec 191 a, 201 a) · the Chord finder's exact-match rules (19, 23 Nov) · Highlight, Strings and Other notes on the page (15 Dec) · NNS labels (26 Nov) · pane tabs (12, 14 Dec) · Major / Minor beside Key, the Mode menu (29 Nov, 12 Dec) · Octave up (29 Nov) · Runs first · position numbers · the tour (15 Dec) · Rows and Cards, voicings sorted by column (25 Nov) · the Chord finder's Undo (the review's "neck · Clear · Labels").
None beyond them. One recorded decision was left alone and raised instead: voicings still list their copy 12 frets up (TC 25 Nov), item 227.

## 6. Claude's calls, one line each
- **Familiar shape:** the CAGED shape at the nut; else an open-position one, root first; else the lower of the E and A barre shapes. The item's words, "lowest CAGED shape", would open A♭ on 4 3 1 1 1 4 and Gm on 3 1 0 0 3 3.
- **Voicing cards:** known shapes first, then the other types, each up the neck (was by lowest fret).
- **Minor and major:** a change between them moves C shape ↔ E shape; a shape picked by hand stays.
- **"Shape"** replaces "form", "window" and the position numbers wherever a player reads them. Links keep `pos=4`.
- **Start over keeps Labels,** as SteelViz's Reset view and TheoryViz's Start over do.
- **Key sits beside the Scale menu** in one row, as Root beside its type on Chord.
- **Clear sits by the name** on the Chord finder, as Whole neck does on Scale.
- **Runs lost the Starts column:** every run starts on the root of its lowest string.
- **Neck size from the screen:** M upright phone, S on its side, else the largest of L, M, S that shows the whole neck, XL from 1,600 px.
- **Positions unpin the neck,** as cards have since 176 a; a card tap scrolls up to it.
- **Blend:** "Major and minor" keeps the shapes in use (major or minor), as its Major / Minor switch is gone.

## 7. Family check
Same job, same word: Labels (Numbers · Letters) and the root as 1 in all three; Also, More, If the bass plays, (no 5), (no 3), "no common name" as SteelViz. **One mismatch:** Start over here and in TheoryViz, Reset view in SteelViz (item 229).

## 8. Checks (headless Chrome)
- `check_streamline.py` 75 / 75: the items on the page, the 15 Dec tint model on 600 positions, 24 chords on their familiar shape and all 228 chords opening on one, old links, pinning, left-handed, landscape, five screen widths, offline.
- `linkcheck.js` in the build: 41 links from v0.41 on, removed values read past.
- `check_names.py`, `names_dump.mjs`, `core_tasks.py` as above.
- Frames: 192 of v0.65 (110 of v0.64 beside them) at 360, 390, 834 and 1,280 px and a phone on its side, Light and Dark: 0 errors, 0 label wraps or cuts, no sideways page scroll, every touch target 44 px but the mail link in Help (dark half in `measures_frames.json`).
- axe-core, WCAG 2.2 AA, 32 states: nothing new; the one finding left is v0.64's (Harmony's muted labels over the string line). The neck is a tab stop now, so a keyboard can scroll it.
- Not checked: a real phone, tablet or projector; iOS Safari; real users.

## 9. Look back (process step 8)
[I] Every removed control had been added with a reason and none was counted against a total. Building the cuts also showed that four of them (Frets, Rows and Cards, Octave up, Strings) existed mostly to manage other controls.
