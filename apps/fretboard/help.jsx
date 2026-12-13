// Fretboard Trainer · Help.
import React from "../../core/react.js";
import { VERSION } from "./version.js";
import { EXAMPLES } from "./examples.js";
import { FEEDBACK, CHANGES, showDate, feedbackHref } from "./about.js";

// Help, opened from the head's ⋯ menu (IA-02, decision 2 = b; design build 13 Dec: ⋯ → Help, a page in place of the view). Examples set trainer state only (UX-06, UX-15, decision 13 = a).
// v0.49 (TC 29 Nov): rewritten shorter; matter of fact, thing first, no second person.
// v0.56 (BACKLOG §1 item 6): Feedback, Privacy and Changes at the end, with a line of jump links at the top. Feedback is left
// out while about.js has no address. The mail carries the version and the link of the view behind Help (the address bar
// still holds it while Help is open).
// v0.60 (audit item 104 a; audit §2 item 9: 6,770 px tall on a phone): Help in sections that open, each a disclosure with the
// family chevron, as Harmony · Modes' rows; the opening paragraph and Examples stay open. A jump link opens its section.
const JUMPS = [["help-feedback", "Feedback"], ["help-privacy", "Privacy"], ["help-changes", "Changes"]];
function Sec({ id, title, open = false, children }) {
  return (
    <details id={id} className="hsec" data-hsec={id} open={open || undefined}>
      <summary className="hsum"><h2 className="hhd">{title}</h2></summary>
      <div className="hbody">{children}</div>
    </details>
  );
}
export function Help({ onExample }) {
  const jump = (id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.open = true;
    el.scrollIntoView({ block: "start" });
    const sm = el.querySelector("summary");
    if (sm) sm.focus({ preventScroll: true });
  };
  const P = ({ children }) => <p className="hp">{children}</p>;
  return (
    <div className="helpw" data-help>
      <nav aria-label="Help sections" className="hjump">
        {JUMPS.filter(([id]) => FEEDBACK || id !== "help-feedback").map(([id, l], i) => (
          <React.Fragment key={id}>{i > 0 && <span aria-hidden="true"> · </span>}<button type="button" onClick={() => jump(id)} className="btn link" data-jump={id}>{l}</button></React.Fragment>
        ))}
      </nav>
      <P>Scales, chords and the five CAGED positions on a standard-tuned neck, frets 0–21. Four tabs: Scale, Chord, Chord finder and Harmony. Chord has two views of its own, Voicing and Arpeggio; Harmony has Chords and Modes. Each view shows the neck first, a line under it naming what is on the neck (the readout), one sentence on the view, then the controls in two groups: what to show (Key, Scale, the chord) and how to show it (View: Frets, Dot color, Labels, Filter). On a phone the two groups are two tabs under the neck (the tab's name · View); on a wider screen they sit in rows. A list follows. While the neck and its readout take 60% of the window height or less, they stay at the top as the list scrolls.</P>
      <Sec id="help-app" title="Using the app">
      <P><b>Settings.</b> The gear in the head opens a sheet: Theme; Hand; Neck size (XS, S, M, L, XL); CAGED colors, Standard or Color-safe (a set that stays apart with red-green or blue-yellow color-vision loss, used wherever CAGED colors appear). Kept in this browser, not in links, so a shared link opens in each reader's own settings. Left-handed mirrors every neck, card and ruler, nut on the right, with string 1 (high e) still on top, as left-handed chord and scale charts draw it; the window's ‹ › follow the screen. Text keeps its reading order, as tab does for either hand: Frets columns run low E to high e, and run steps, chips and the Harmony · Chords strip run left to right.</P>
      <P><b>Shared controls.</b> Key and Major / Minor are shared by Scale and Harmony. Frets is the part of the neck shown: Full neck, 0–15, or a 5- or 7-fret window that ‹ › slide a fret at a time; the lists keep only what fits inside it. A bare address, and a link with no Frets in it, opens Frets to fit the screen, and Neck size fits it until a size is picked: on an upright phone, the 7-fret window at M; on a screen 1,600 px wide or more, 0–15 at XL, for a room. A window fitted to a link slides to hold the link's position or run. A link leaves Frets out while it is the screen's fit, so it opens to fit each reader's screen; any other Frets stays in it. A bare address opens on Position 1 C. Labels is one setting for every neck: Degrees (Intervals on the Chord and Harmony tabs), Notes or None; Harmony · Chords adds NNS. Strings are numbered 1 (high e) to 6 (low E) everywhere: 2–4 is strings 2, 3 and 4.</P>
      <P><b>Copy link.</b> In the ⋯ menu in the head. The address holds the tab, key and settings, so a copied link opens the same view. Links from earlier versions open where their view now lives: Identify in Chord finder, Chord → All positions in Chord → Arpeggio, Chord → In key in Harmony · Chords, Modes in Harmony · Modes (its parent key as the Key), Highlight: Chord tones as Over: Scale's chord.</P>
      <P><b>Saved views.</b> The star at the end of the readout saves the view on the neck: the same settings a copied link holds, named from the readout. A filled star marks a view already saved; a tap on it removes it from Saved, with Undo at the foot of the window for a few seconds. Saved, in the ⋯ menu, lists them in a sheet, newest first: a tap opens one on its tab; Rename (with an optional note), Delete and the up and down arrows to reorder. The four Examples below start the list. Saved views are kept in this browser only: clearing the site's data or a private window loses them, and an app installed on iPhone or iPad keeps its own list. Export writes them all to a file; Import adds a file's views and never replaces one.</P>
      <P><b>Install and offline.</b> The app installs from the browser: Share → Add to Home Screen on iPhone and iPad, Install app in Chrome or Edge. After one visit it opens and runs with no connection, installed or not. A new version downloads in the background and runs from the next open.</P>
      <P><b>Markers.</b> Each note is a rounded square labeled at half its size; the root has a ring inside its edge in the label's color. Open squares with muted labels are notes outside the current filter, path or voicing. A dashed ring around a note marks a window note moved from below the nut to the next lower string. Inlays sit at frets 3, 5, 7, 9, 12 (double), 15, 17, 19 and 21. Each string is labeled by its number and open note: 1 e to 6 E.</P>
      </Sec>

      <Sec id="help-scale" title="Scale tab">
      <P><b>Key.</b> Note names follow the key signature; notes outside it follow the scale or chord formula (C dim7: C E♭ G♭ B𝄫). The root takes the spelling with fewer accidentals for the scale shown (F♯ Ionian, G♭ Lydian).</P>
      <P><b>Scale.</b> The seven modes (chosen under Mode; Ionian is listed as Major / Ionian, Aeolian as Minor / Aeolian), Pentatonic, Blues (♭3 in major, ♭5 in minor), Major and minor (both pentatonics), Harmonic minor, Melodic minor, Lydian dominant, Altered (read as a dominant scale), Phrygian dominant, Diminished half-whole, Diminished whole-half and Whole tone. A mode or scale sets Major or Minor by its 3rd; positions and chord tones follow.</P>
      <P><b>Over.</b> A chord or second scale set against the scale: Scale's chord (its 1, 3, 5 and 7, or the chord it is played over), a Chord-tab quality or a scale, on its own root. Notes in both are large light squares, scale-only notes small gray ones, Over-only notes dashed outlines, inside the position, run or string set; the line under the readout lists each group. Numbers from: Scale root or Over root. Degree in key, under the readout, sets Over to one of the key's triads. Dot color and Highlight are off while Over is on.</P>
      <P><b>Positions.</b> 1 C to 5 D, chosen in the list under the neck. A position dims the notes outside its window. A scale note missing from the window is added from just outside it (not Pentatonic); a window note below the nut moves to the next lower string, with a dashed ring. All shows the five windows together. The ruler under the fret numbers names each window, in its color whenever the dots carry window colors: with CAGED dots and no position chosen, every window; with a position or a run chosen, the windows it uses; gray with Neutral dots.</P>
      <P><b>Dot color.</b> CAGED colors each note by its window, split where two windows share it; Neutral gives chord tones the text color and other notes gray. The CAGED palette (Standard or Color-safe) is in Settings.</P>
      <P><b>Filter.</b> A sheet from the View controls; the button counts the filters on. Strings: one three-string set. Highlight: All, or Pick, which shows the degrees as tiles: a tap on a tile or a dot picks that degree, a second tap releases it, and a tap on a dot also switches to Pick. Show other notes: notes outside the scale as plain labels. In All, and while Over is on, dots cannot be tapped and Highlight is off.</P>
      <P><b>The readout.</b> The line under the neck names what is on it and every filter on. In the Filter sheet each filter on is a chip whose ✕ removes it; Clear all removes them all.</P>
      <P><b>Runs.</b> The scale from its root, in order on adjacent strings, low to high. On two or more strings, 1 to 4 notes per string within 5 frets; on one string, the whole octave. Filters: Octaves (1 on one to three strings; 2 on five or six strings within 5 frets), Strings (any number of strings, or one set, such as 2–4) and Span (the run's exact fret span; − and + step through the spans in the list).</P>
      <P><b>Positions list.</b> All positions (above the cards in Cards), the five windows, and, for 7-note scales other than the diminished scales and Whole tone, the seven 3-notes-per-string patterns.</P>
      <P><b>Octave up.</b> Off: each run, window and pattern once, at its lowest place inside Frets, and a Position or All once on the neck (with any part of the window at the nut). On: the copy 12 frets up as well.</P>
      <P><b>The list.</b> Columns: Path, Strings, Per string (notes on each string, low to high), Frets, Span, Starts (string number · degree) and Position (the fewest windows that hold every note). A heading sorts; a second tap reverses. Rows or Cards. A tap puts the row on the neck. Major and minor has no runs.</P>
      <P><b>Under the neck.</b> The readout names the chosen row; its arrows go to the row before or after it, and Whole neck clears it. Under the readout, the row's notes low to high: the arrows there step through them, and the note in step is ringed on the neck.</P>

      </Sec>

      <Sec id="help-chord" title="Chord tab">
      <P><b>Views.</b> The first control of the Chord tab. Voicing: one voicing on the neck, every voicing of the chord in the list. Arpeggio: the chord's tones across the neck. Both share Root and Quality.</P>
      <P><b>Quality.</b> Major, Minor, 7, maj7, m7, sus4; sus2, aug, dim; 7sus4, m7♭5, dim7, aug7; 6, add9, add11, m6, m(add9), m(add11). The added note reads 9 or 11 (Cadd9: R 3 5 9); sus2 and sus4 keep 2 and 4.</P>
      <P><b>Voicing.</b> The chosen voicing, or the list's first, in the color of its CAGED form; the chord's other tones as open squares; × on each string left out. The readout: the voicing's details, arrows for the voicing before or after it, and Arpeggio (the chord at the voicing's window); Labels: Notes names its tones on the neck. The ruler lights the windows that hold the whole voicing, or the fewest that hold it between them.</P>
      <P><b>Voicing types.</b> CAGED forms (major, minor, 7, maj7, m7). Open position: everyday shapes in frets 0–4 from a hand-picked list; No 5th marks one without its 5th. Closed triads on strings 1–3 to 4–6. Drop 2 on 1–4, 2–5, 3–6. Drop 3 on 5 3 2 1 and 6 4 3 2. Shells: R 3 7 or R 7 3, root in the bass. A shape that is not a CAGED form takes the color of the window that holds it, split where two do, neutral where none does.</P>
      <P><b>Voicing list.</b> Every voicing inside Frets, each copy a row. Columns: Type, Name (a slash name gives the bass note), Inversion, Strings, Frets (low E to high e, x not played), Span and CAGED form. Filters: Type and Strings (menus), Inversion.</P>
      <P><b>Arpeggio.</b> The chord from Root and Quality, every chord tone across the neck, numbered from the chord's root. Position (Off, the five windows, All), Dot color, Filter and the readout work as on the Scale tab.</P>

      </Sec>

      <Sec id="help-finder" title="Chord finder tab">
      <P><b>The board.</b> One note per string. A tap on a fret places a note; a second tap removes it and mutes the string. The button by each string name switches it between muted (×) and open (○). The readout names the chord. Undo takes back the last tap; Clear mutes every string.</P>
      <P><b>Names.</b> From three different notes: the exact chord, or a 4-note chord without its 5th (No 5th). Names with the root in the bass come first; an inversion is a slash name. Choosing a name relabels the dots.</P>
      <P><b>Shapes.</b> A shape that is one of the Chord tab's voicings shows its family, this one lit; each card's Arpeggio opens Chord → Arpeggio on it; any other shape comes first, then the chord's five lowest voicings. With no name, the notes are listed with any chord the shape holds plus one extra note. The shape and the chosen name are in the link.</P>

      </Sec>

      <Sec id="help-harmony" title="Harmony tab">
      <P><b>Views.</b> The first control of the Harmony tab. Chords: the seven chords of the key on one string set. Modes: the modes of the key's parent major. Both read Key and Major / Minor.</P>
      <P><b>Chords.</b> The key's seven triads on one string set, or its seventh chords as Drop 2 or Drop 3 (under Type), all on the neck: the chosen chord filled and labeled, the others outlined, each with its numeral and in the color of its CAGED form. A chord past fret 21 drops an octave. The strip under the readout chooses a chord; its arrows and the arrow keys step. Strings and Inversion set the shape (the bass note names the inversion). Minor scale (sevenths in a minor key): Natural or Harmonic. Frets does not apply. Arpeggio, in the readout, opens Chord → Arpeggio on the chosen chord (V7: G7 in C); harmonic minor's i(maj7) and III+maj7 have none.</P>
      <P><b>Modes.</b> The seven modes of one parent major key, Ionian to Locrian: degree, mode, quality, root, tones, and the chord to solo over in Nashville numbers. The lit, ringed tone marks each mode's characteristic tone. The parent is the Key's: a major key is its own parent; a minor key shows its relative major, Aeolian marked; with the Scale tab on a mode, that mode's parent, the mode marked (D Dorian: C major). Labels: Notes or Degrees.</P>
      <P><b>Find a parent key.</b> A root and a mode give the parent key (D Dorian: C major); the Key moves to it and the row is marked.</P>
      <P><b>Rows.</b> Show … in Scale opens the mode on the Scale tab. The arrow opens solo over, vamp, color note, avoid / resolve and feel. Avoid and resolve are a jazz guideline; country, blues and rock use those notes freely.</P>

      </Sec>

      <Sec id="help-examples" title="Examples" open>
      <ul className="hlist">
        {EXAMPLES.map(([k,l]) => (
          <li key={k}><button type="button" onClick={() => onExample(k)} className="btn link">{l}</button></li>
        ))}
      </ul>
      </Sec>
      {FEEDBACK && <Sec id="help-feedback" title="Feedback">
        <P>Mistakes (a wrong note, fret, spelling or chord name), problems and ideas: <a href={feedbackHref(VERSION, location.href)} className="hlink" data-feedback>{FEEDBACK}</a>. The mail opens with the version and the link to the view open before Help, so the view can be checked as it was seen.</P>
      </Sec>}

      <Sec id="help-privacy" title="Privacy">
      <P>Nothing is collected: no account, no sign-in, no analytics, no ads, no cookies, and nothing is sent to another site. Theme, Hand, Neck size, CAGED colors and Saved views are kept in this browser's local storage, on this device only; they leave it only in a link made with Copy link or a file made with Export, and clearing the site's data removes them. A link holds musical settings only: tab, key, filters and the chosen run, voicing or shape. For offline use the browser also keeps a copy of the app's own files. The site's host receives the request any web page receives when the app loads or updates.{FEEDBACK ? " Feedback opens the device's mail app; nothing is sent until the mail is sent from there." : ""}</P>

      </Sec>

      <Sec id="help-changes" title="Changes">
      <ul style={{ margin: 0, paddingLeft: 0, listStyle: "none" }}>
        {CHANGES.map(([d, v, t]) => (
          <li key={v} className="hp" style={{ margin: "0 0 4px" }}><span className="text-muted">{showDate(d)} · {v}</span> {t}</li>
        ))}
      </ul>
      </Sec>
      <p className="text-xs text-muted" style={{ margin: "16px 0 0" }}>Fretboard Trainer {VERSION}</p>
    </div>
  );
}
