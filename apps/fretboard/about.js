// FretViz · Help's Feedback, Privacy and Changes (v0.56, BACKLOG §1 item 6; review U12, U16, §6.7).
// FEEDBACK: the address Help's Feedback link writes to (TC 30 Nov, "for now"; mail only). Emptied, the Feedback paragraph and
// its jump link are left out of Help (nothing unbuilt is shown, TC 19 Nov) and the build prints a warning. Set it here only.
export const FEEDBACK = "troycaruanamusic@gmail.com";

// The dated change list, newest first: [date (YYYY-MM-DD), version, what changed]. One line per version a reader would notice;
// detail lives in docs/CHANGELOG.md and the round records. The build checks the order and that the first entry is VERSION.
export const CHANGES = [
  ["2026-12-17", "v0.65", "Fewer controls. One Scale menu, with Major and Minor at its head; positions first, named by their shape (E shape, frets 5–8). Chords open on the shape players know. The Chord finder names every shape, with other names for the same notes. Labels reads Numbers or Letters on every tab, and the root reads 1. Start over, in the ⋯ menu or with a tap on the name. The whole neck always, swiped on a phone. Over, Frets, the View tabs, Strings and Highlight on the neck, Octave up and the tour are gone; Show all notes is in Settings. Harmony: Play this chord."],
  ["2026-12-15", "v0.64", "Lists cover the whole neck, and Frets only zooms it: a tapped row brings its frets into view. In a scale position, notes below the lowest root, and those above the highest root that are not in the chord shape, are drawn lighter and flatter. Strings, Highlight and Other notes sit in View; the Show sheet is gone. A welcome card and a quick tour. Back to top under long lists; the Legend in Help shows its marks."],
  ["2026-12-14", "v0.63", "The neck stays pinned over the rows; on a phone only its title line stays with it when the rest would cover the list, and cards leave it in place. Pane tabs are underlined. Lists filter from a funnel beside their heading; the neck's Filter is now Show. Dot color, Saved views and Harmony · Modes are gone for now. A run's notes carry their window as a colored underline. New home-screen icon."],
  ["2026-12-14", "v0.62", "The app is now FretViz (Fretboard Trainer to v0.61). Help is cut to what the screen cannot say: a Legend of the marks, the Rules behind the notes, the Examples, and links, saving and offline."],
  ["2026-12-13", "v0.61", "Over, on the Scale tab: a chord or a second scale against the scale, each note marked shared, scale only or Over only, with Degree in key to step through the key's triads. Highlight: Chord tones is now Over: Scale's chord. The readout's arrows sit at its left, under the neck; a run's note arrows sit beside its notes, whose windows are named by a colored underline."],
  ["2026-12-13", "v0.60", "A bare address opens on Position 1 C; a screen 1,600 px wide or more opens 0–15 at XL; a link with no Frets fits the screen. The ruler names the window colors whenever the dots carry them. Strings are labeled by number and letter. A dashed ring replaces the hatch on a note moved from below the nut; run steps name their window; Help opens by section. New tab icon."],
  ["2026-12-13", "v0.59", "Tabs: Scale, Chord, Chord finder (was Identify) and Harmony (in Modes' place). Harmony holds Chords (was Chord → In key) and Modes, which now follows the shared Key. Chord → All positions is now Arpeggio, without Pick by and Numbers from; Arpeggio in Harmony · Chords opens the chosen chord there. Links and saved views from earlier versions open where their view now lives."],
  ["2026-12-13", "v0.58", "The family look: new colors in Light and Dark, Fira Sans type, drawn icons, no gold. The neck comes first with a line under it naming what is on it; the controls sit under the neck (in two tabs on a phone). Settings, Filter and Saved open as sheets; Saved, Copy link and Help are in the ⋯ menu."],
  ["2026-11-30", "v0.57", "Settings menu (gear): Theme, Hand, Neck size and CAGED colors. Neck sizes XS to XL. Filter replaces More; ★ un-saves a view; the neck stays in view while the list scrolls; a line describing each view."],
  ["2026-11-30", "v0.56", "Help: Feedback, Privacy and this list of changes."],
  ["2026-11-29", "v0.55", "A color-safe CAGED set that stays apart with red-green or blue-yellow color-vision loss (now Settings → CAGED colors)."],
  ["2026-11-29", "v0.54", "Saved views: ☆ saves the view on the neck; Saved lists them; Export and Import."],
  ["2026-11-29", "v0.53", "Installs from the browser and runs offline after one visit; nothing is loaded from another site."],
  ["2026-11-29", "v0.52", "Left-handed neck (now Settings → Hand)."],
  ["2026-11-29", "v0.51", "A bare address fits Frets and Neck size to the screen."],
  ["2026-11-29", "v0.50", "Tab bar, with Chord's three views as sub-tabs; one bar order on every view; 5- and 7-fret windows; a smaller neck size; strings by number."],
  ["2026-11-29", "v0.49", "Shorter Help; exact Span stepper and string-set filter for runs; Octave up; Labels as a menu on phones."],
  ["2026-11-26", "v0.48", "Window ruler under the Voicing neck; added notes read 9 and 11 (Cadd9)."],
  ["2026-11-26", "v0.47", "Scales: Lydian dominant, Altered, Phrygian dominant, both diminished scales and Whole tone."],
  ["2026-11-26", "v0.46", "NNS labels on Chord → In key (now Harmony · Chords)."],
  ["2026-11-26", "v0.45", "Labels on off-path notes; Intervals on the Chord tab."],
  ["2026-11-25", "v0.44", "Chord: a sortable list of voicings; Frets range and Neck size."],
  ["2026-11-25", "v0.43", "Scale: runs and positions in a sortable list under the neck."],
  ["2026-11-25", "v0.42", "Four tabs: Scale, Chord, Identify and Modes; rounded-square markers."],
  ["2026-11-23", "v0.21–v0.41", "Development versions (Neck, Chords, Modes and Atlas pages). Their links open the tab that now holds the page."],
];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
// "2026-11-30" → "30 Nov 2026".
export const showDate = (iso) => { const [y, m, d] = iso.split("-").map(Number); return `${d} ${MONTHS[m - 1]} ${y}`; };

// The Feedback link: a mail to FEEDBACK with the version in the subject and the view's link in the body, so a reported
// mistake can be opened as it was seen. Nothing else about the device goes in it.
export function feedbackHref(version, link) {
  const subject = `FretViz ${version}`;
  const body = `\n\n---\nFretViz ${version}\nView: ${link}\n`;
  return `mailto:${FEEDBACK}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

// The build's check: one line per problem, empty when good. Warnings print and do not stop the build.
export function aboutProblems(version) {
  const p = [];
  if (FEEDBACK && !/^[^\s@<>"]+@[^\s@<>"]+\.[A-Za-z]{2,}$/.test(FEEDBACK)) p.push(`about.js: FEEDBACK "${FEEDBACK}" is not an e-mail address`);
  if (!CHANGES.length || CHANGES[0][1] !== version) p.push(`about.js: the first change is ${CHANGES[0] && CHANGES[0][1]}, the app is ${version}; add a line for ${version}`);
  CHANGES.forEach(([d, v, t], i) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || Number.isNaN(Date.parse(d))) p.push(`about.js: change ${i + 1} (${v}) has the date "${d}"`);
    if (!t) p.push(`about.js: change ${i + 1} (${v}) says nothing`);
    if (i && d > CHANGES[i - 1][0]) p.push(`about.js: change ${i + 1} (${v}) is newer than the one above it`);
  });
  return p;
}
export const aboutWarnings = () => (FEEDBACK ? [] : ["about.js: FEEDBACK is empty, so Help has no Feedback link (set it before a stable release)"]);
