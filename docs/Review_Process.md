# Design review process: FretViz, SteelViz, TheoryViz

Version 1, 16 Dec 2026. Every build and review chat for these three apps reads this first. It holds TC's approved rules (P1, 16 Dec) and the process built around them. Where an older plan differs, this wins.

## 1. Why it exists
**The problem:** density was reported again and again and answered by rearranging controls, not removing them.

| Date | What TC or a user said | What was done |
|---|---|---|
| 16 Nov | Pages or tabs to reduce clutter | Pages added |
| 25 Nov | The app is bloated; functions bleed together | New four-tab structure, plus paths, lists, sorts and filters |
| 30 Nov | Too many ways of segmenting markers | Merged into one Filter sheet; Over approved the same day |
| 2 Dec | A student needed the app explained; still too dense; each option must add clear value | Five-check rule adopted |
| 13-15 Dec | Device notes | Three layout rounds; on the 15th the sheet's controls moved back onto the page |
| 16 Dec | A singer is overwhelmed | Streamline review |

**Why nothing caught it**
1. The five-check rule tested additions only. Nobody tested what was already there, or the total.
2. Claude proposed, built and reviewed, with its own earlier reasons in view. Reviews asked "is this drawn well and consistent?", not "is this needed?".
3. The hands-on test with users stayed last on the list while features went ahead of it.
4. Decisions came in long lists (208 in a month) that gave small and large choices the same weight and did not say what a reversal would cost.

## 2. Rules (TC, 16 Dec: yes, all three apps)
1. No new control before beta. A fix may replace one, not add one.
2. At most four controls per tab on a phone, settings aside.
3. Every proposal states the strongest case against it and says when it reverses a decision.
4. The app's five core tasks are run on every build.
5. Three to five real users before the next feedback round; feedback goes in one batch.

Added by this process:
6. **The same complaint twice means remove, not rearrange.** The next round must lower the control count.
7. At most seven decisions a round, biggest first. Small ones are Claude's, logged in one line. (The December streamline rounds are the one exception.)

## 3. What each app is for (confirmed by TC, 16 Dec: C1)
| App | Purpose | Five core tasks |
|---|---|---|
| FretViz | See where a scale or chord sits on the guitar neck, and play it | a major scale · a familiar chord · switch to note names · name a shape · start over |
| SteelViz | See where a scale or chord sits on this steel tuning, and which pedals and levers make it | step through a pocket · a chord with A+B · a scale run with its pedals · name a grip · start over |
| TheoryViz | See how chords and scales relate, and how one chord moves to the next | the chords of a key · which chords share a note · compare two scales · a chord between two chords · start over |

A feature that serves none of its app's five tasks needs a reason to stay.

## 4. Principles that a single round may not change
- The instrument or drawing comes first; controls come under it.
- One home per job. One word per job, the same word in all three apps.
- On the page: what changes while playing or teaching. In Settings: what is set once.
- Each app's own idea stays its own: CAGED colors and ruler (FretViz), pockets and pedal badges (SteelViz), color = scale degree and the wheel (TheoryViz).
- Musical correctness and standard spelling come before layout. A chord a user plays always gets a name.
- 44 px touch targets, text contrast, Color-safe, left-handed (FretViz).
- Old links and saved settings keep working.
- FretViz is standard tuning only. No second person in copy. American spelling.

Changing one of these is a family decision: checked against all three apps, and logged in each.

## 5. Three kinds of change
| Kind | Examples | What happens |
|---|---|---|
| Fix | wrong note or spelling, broken layout, unreadable text | Done at once, reported |
| Adjust | wording, order or a default inside one tab | One line; counts toward the seven |
| Reverse or restructure | undoes a recorded decision; adds, removes or moves a control; touches section 4 or another app | Decision card first |

### Decision card
1. The change, in one line.
2. What it reverses: date, and the reason at the time.
3. What is new since then, graded: **A** error · **B** a user failed a core task, or two users said the same · **C** TC's own use on a device, or a blind review · **D** preference.
4. Effects: other tabs · the other two apps · section 4 · links, settings, Help and intro.
5. What is lost, and who would miss it.
6. The strongest case against.
7. Recommendation, with confidence. What result would show it was wrong.

### When a decision may be reversed
- **A:** now.
- **B:** next round.
- **C:** next round if it lowers the control count or fixes a core task; otherwise it waits for users.
- **D:** waits for the next user test. TC can overrule; it is logged as "TC's call, untested".
- **Changed twice already:** no third change without showing users the options. The card says so in its first line.
- If a later instruction conflicts with a recorded one, the chat stops and shows the card. It does not quietly follow the newer one.

## 6. The round
1. **Collect.** Notes go in one list. Nothing is built from a single note, errors aside.
2. **Count and cut.** Controls per tab, then: what can go? Only then, what should change?
3. **Decide.** Seven cards or fewer, TC says yes or no to each.
4. **Build.** One round, one PR.
5. **Check.** The five tasks with taps before and after; control count before and after; the list of reversals; the family check (same job, same word, same place?).
6. **Fresh eyes,** before user tests and after any restructure: a new chat, another model if possible, told the purpose and audience but not the history, the decisions or what anyone wants. Claims are checked before they are passed on, and disagreements are reported as disagreements.
7. **Users.** Three to five, first minute unaided, then the tasks. Watch first; explain nothing.
8. **Look back.** One line in the log: what this round missed and why.

Limit: an AI review is a filter, not evidence of what people do. Step 7 is the only real test.

## 7. Decisions that have already moved more than once
- **FretViz overlay:** cut 25 Nov, added 13 Dec, cut 16 Dec (209). It returns only on grade B evidence.
- **Label names:** FretViz changed on 26 Nov and 15 Dec. Settled for the family on 16 Dec (F1); no further change before users are tested.
- **FretViz octave copies:** up for cutting 25 Nov, toggle 29 Nov, cut 16 Dec (217).
- **FretViz neck filters:** on the bar, in a sheet 30 Nov, on the page 15 Dec, cut 16 Dec (210, 212, 213, 215).
- **FretViz Frets:** limits the lists too 25 Nov, 5- and 7-fret windows 29 Nov, zoom only 15 Dec, cut 16 Dec (210).
- **FretViz Rows and Cards:** both 25 Nov, the switch cut 16 Dec (224).

## 8. Open and answered
- C1: **confirmed by TC, 16 Dec**, as drafted (section 3).
- F1: **settled by TC, 16 Dec.** The control is Labels: Numbers · Letters in all three apps (FretViz keeps None as a third, and shows 1 in place of R). On the page in FretViz and TheoryViz; SteelViz keeps it in Settings (a logged exception: its phone screen already holds the pedal rack and the dock).
- F2: SteelViz marks a chord's root R in Chords and 1 in Pockets. **a) 1 everywhere, as FretViz (TC, 16 Dec; built in SteelViz 0.9.52).**
- F3: the chord naming rule for FretViz's Chord finder (never "no chord") applies to SteelViz's Identify too: **a) yes (TC, 16 Dec; built in SteelViz 0.9.52, `E.identify`).** Built in FretViz v0.65 (`core/naming.js`) from SteelViz's list and code: the same names on all 24,576 note sets.
