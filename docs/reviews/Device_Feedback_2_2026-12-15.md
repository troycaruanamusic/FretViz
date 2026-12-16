# FretViz · device-feedback round 2 (15 Dec 2026, v0.64)

TC's phone notes on v0.63 and the answers of 15 Dec: 191–201 all as recommended; 202 a with the scale-position rule (Project doc `claude/fretviz-device-feedback-2-2026-12-15.md`); #50's 184–190 and 170–173 as recommended, so 172 b (the Legend's drawn marks), which was recommended but not built, is built here. Branch `device-feedback-2-2026-12-15` from `main` 5837f89 (v0.63), PR into `main`. Scripts, measures and boards: `docs/reviews/device_feedback_2_2026-12-15/`.

Labels: **[F]** measured or read from the code, **[I]** inference, **[O]** Claude's call or opinion.

## 1. What was built
| Item | Built | Where |
|---|---|---|
| 191 a Frets and the lists | The lists (runs, positions, voicings) cover the whole neck at every Frets value. A row outside the frets shown slides a window to the lowest place that holds it; a row wider than the window widens Frets to 0–15, or to Full neck past fret 15. It happens once, when what is on the neck changes or the row is tapped again; Frets moved by hand stays put and drops nothing. A link or Back that names its Frets opens as written. Position tiles are never off | `guitar.js` `fitKey`, `neck.jsx` `useFit`, `main.jsx` `askFit` `hold`, `pathlist.jsx`, `atlaschords.jsx` |
| 192 a Back to top | At the foot of a list taller than half the window, beside Show more; focus goes to the open tab | `listfoot.jsx` |
| 193 a Show more | "Show all 38" when the rest fits one more page, else "Show 24 more" | `listfoot.jsx` |
| 194 a Harmony tiles | No form name; the bar stays; the readout ends "… root position · A form"; the form stays in the tile's spoken label | `chords.jsx` |
| 195 a Highlight | Degree tiles, none lit = every note; a tile or a dot picks or drops. No All · Pick. Grayed, with one line saying why, while Over is on or All positions show | `neck.jsx`, `app.css` `.picks` |
| 196 a Show sheet | Gone with its badge, chips and Clear all. View holds Frets, Labels, Strings, Highlight, Other notes, in that order on Scale and Arpeggio (Arpeggio leads with Position) | `neck.jsx` |
| 197 a Strings | A dropdown: All strings · 1–3 · 2–4 · 3–5 · 4–6. Harmony's stays segmented | `neck.jsx` |
| 198 a Labels | Degrees on Scale, Intervals on every chord view, Chord finder included; NNS on Harmony only | `atlasidentify.jsx` |
| 199 a Names | The Scale menu's first entry is Modes; "1 window", "1 pattern" | `scale.jsx`, `pathlist.jsx` |
| 200 a Intro cards | Welcome card over the neck on the first run in a browser (`ft:welcome`); a tour of one card per tab; Help reopens both. Skip or Escape stays in the tab, Done goes back; no history steps. TC's draft texts, with one change [O]: from 861 px, where there are no pane tabs, line 2 reads "Choose what to show in the controls under the neck: the tab's own first, then Frets, Labels and Strings." | `intro.jsx`, `main.jsx`, `help.jsx` |
| 201 a 5-fret window | Kept | — |
| 202 Tint | Scale tab, one Position on: per copy of the window, every note below its lowest root, and above its highest root every note not in the window's chord form, on a tinted flat tile. Position cards are drawn the same way. Never on Arpeggio, Voicing, Harmony, a run, All, or while Over is on | `neck.jsx` `posTint`, `chordshapes.js` `formCells`, `core/marker.js` `flat`, `core/design.css` `--t-*` |
| 172 b Legend | 12 lines, each with its mark drawn beside it from the neck's own classes | `help.jsx`, `app.css` `.hleg` |

Also [O]: Position's tiles take a 3 px gap, so they are 44 px wide at 360 px (43 before).

## 2. The tint (202)
- **The rule on the C form in C major** [F]: tinted E, F, G on string 6; A, B on string 5; D on string 2; F, G on string 1. The open high E stays full. This is TC's own example.
- **"The form's chord tones"** are the notes of the open chord shape as it is played (C x32010, A x02220, G 320003, E 022100, D xx0232; minor Cm x3101x, Am x02210, Gm 310033, Em 022000, Dm xx0231), major or minor by the scale's windows. A scale whose own chord differs (Locrian's ♭5, Whole tone's ♯5) uses the same shapes; a shape note the scale lacks is simply not there.
- **Shade.** Dark and Stage: the window color mixed toward the neck, as SteelViz does, to one luminance. Light and High contrast: a pale mix.
- **Second cue.** The tile keeps its width and takes 70 % of its height, so it reads without color, and the large / small difference (chord tones) is kept.
- **Contrast, read back from the page** [F] (lowest of the five windows):

| Theme | Set | Tint against the neck | Carried by | Label on the tint |
|---|---|---|---|---|
| Dark | Standard · Color-safe | 3.28 · 3.27 | the fill alone | 4.83 · 4.82 |
| Stage | Standard · Color-safe | 4.01 · 3.99 | the fill alone | 4.83 · 4.82 |
| Light | Standard · Color-safe | 4.40 · 3.95 | the tile's 1 px edge | 9.67 · 9.95 |
| High contrast | Standard · Color-safe | 21 · 21 | the tile's 1 px edge | 11.34 · 12.89 |

On a light neck no paler fill can reach 3 : 1 (the full colors measure 1.4–2.9 there in Light), so the edge carries it, as it already does for the full tiles.

## 3. Checks (built page, Chrome)
- `check_feedback2.py` (new): **79 / 79**. An independent model of the tint (windows, shapes and formulas typed in the script) against the page: 1,200 positions (12 keys × 10 scales × 5 windows, Octave up off and on), 0 differences. Contrast as above. 191–201 and 172 b.
- `check_device.py` **46 / 46**, `check_round.py` **54 / 54**, `check_behavior.py` **30 / 30**, `check_over.py` **46 / 46** against v0.63 (with a position's tint taken back out, the neck's markup is identical to v0.63 on 32 link × width pairs). Expectations moved: the Show sheet (196); the form's name read from the tile's label (194); a link's run or position outside its Frets is kept (191); Highlight's tiles (195); the version.
- `linkcheck.js` in the build: 38 links (three added), and `more=` joins the words a rewritten link must not hold.
- Frames (`capture_feedback2.py`): 158 of v0.64 beside 130 of v0.63, Light and Dark, 360, 390, 834, 1,280 px and a phone on its side: 0 page errors, **0 label wraps or cuts**, 0 sideways page scroll; touch targets under 44 px: only Help's mail link, as before.

## 4. Measures [F]
- Pinned height unchanged on Scale. Harmony's strip is 20 px shorter (164 → 144), so at 390 × 844 the strip stays pinned with the neck (501 of 506 px); in v0.63 it scrolled away. At 360 × 780 it still scrolls.
- A phone's C major list: 4 runs → 54; pentatonic 4 → 38. The page is longer by as much, hence Back to top.
- Help with its sections closed: 751 px at 390 px wide (one phone screen).

## 5. Not done here
- 187 a (underline pane tabs in the family spec and TheoryViz): their own repos, next rounds there.
- A phone on its side: the tour's card covers the right part of the neck; there is no free room at 390 px tall.
- Device pass: not run (`docs/DEVICE_CHECKLIST.md` D48–D58).
