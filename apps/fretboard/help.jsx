// FretViz · Help.
import React from "../../core/react.js";
import { VERSION } from "./version.js";
import { EXAMPLES } from "./examples.js";
import { FEEDBACK, CHANGES, showDate, feedbackHref } from "./about.js";

// Help, opened from the head's ⋯ menu (IA-02, decision 2 = b; design build 13 Dec: ⋯ → Help, a page in place of the view). Examples set trainer state only (UX-06, UX-15, decision 13 = a).
// v0.56 (BACKLOG §1 item 6): Feedback, Privacy and Changes at the end. Feedback is left out while about.js has no address.
// The mail carries the version and the link of the view behind Help (the address bar still holds it while Help is open).
// v0.60 (audit item 104 a): sections that open, each a disclosure with the family chevron; Examples open (item 157 a).
// v0.62, the Help cut (TC 13 Dec, HANDOFF §3; item 169 a): only what the layout cannot say, in TheoryViz's form: a muted lede
// and tip lines (TheoryViz's .lede and .lede.tip), a Legend of the marks (its Legend disclosure), and one-line hints (its .hint).
// What a control, sheet or view sentence already says is left to it: the view sentences (desc.jsx), the Filter lines
// (neck.jsx), the Settings and Saved notes (head.jsx, saved.jsx), Chord finder's line (atlasidentify.jsx). The jump links are
// cut: with the sections closed Help is one screen on a phone.
function Sec({ id, title, open = false, children }) {
  return (
    <details id={id} className="hsec" data-hsec={id} open={open || undefined}>
      <summary className="hsum"><h2 className="hhd">{title}</h2></summary>
      <div className="hbody">{children}</div>
    </details>
  );
}
const Lines = ({ rows }) => <ul className="hl">{rows.map((r, i) => <li key={i}>{r}</li>)}</ul>;

const LEGEND = [
  "Rounded square: a note. A ring inside its edge: the root.",
  "Open square, muted label: outside the filter, path or voicing.",
  "Square split in two colors: a note two windows share.",
  "Dashed ring: a window's note from below the nut, moved to the next lower string.",
  "Over on: large light square, in both; small gray square, the scale only; dashed outline, Over only.",
  "× a string left out; ○ an open string.",
  "Letters on the ruler: the CAGED windows, in their colors while the dots carry them.",
  "A letter with a color bar under it: that window (Position, the list, a run's steps).",
];
const RULES = [
  "Note names follow the key signature; notes outside it follow the scale or chord formula (C dim7: C E♭ G♭ B𝄫). A root takes the spelling with fewer accidentals for the scale shown (F♯ Ionian, G♭ Lydian).",
  "Blues: ♭3 in major, ♭5 in minor. Altered reads as a dominant scale. Added notes read 9 and 11 (Cadd9: R 3 5 9).",
  "A position takes a scale note missing from its window from just outside it (not Pentatonic).",
  "Octave up off: each run, window and pattern once, at its lowest place inside Frets. Position column: the fewest windows that hold every note.",
  "Degree in key: the Key's major or minor triads, whatever the scale or mode.",
  "Harmony · Chords: a chord past fret 21 drops an octave; Frets does not apply.",
  "Chord finder: a name needs three different notes; a 4-note chord may lack its 5th (No 5th).",
  "Harmony · Modes: avoid and resolve are a jazz guideline; country, blues and rock use those notes freely.",
  "Left-handed: the neck mirrors, string 1 still on top; text, Frets columns and steps keep reading order.",
];
const LINKS = [
  "A link holds the view: tab, key, filters and the chosen row. It opens to fit each reader's screen unless Frets was set off the fit.",
  "A bare address opens Scale on Position 1 C, Frets and Neck size fitted to the screen.",
  "Links from earlier versions open where their view now lives.",
  "Saved views stay in this browser: clearing the site's data or a private window loses them; an app installed on iPhone or iPad keeps its own list.",
  "Installs from the browser (Share → Add to Home Screen; Install app in Chrome or Edge) and runs offline after one visit. A new version runs from the next open.",
];

export function Help({ onExample }) {
  const P = ({ children }) => <p className="hp">{children}</p>;
  return (
    <div className="helpw" data-help>
      <p className="hlede">Scales, chords and the five CAGED positions on a standard-tuned neck, frets 0–21.</p>
      <p className="hlede tip">Tap a row to put it on the neck; tap a heading to sort, again to reverse. ☆ saves the view; ★ removes it, with Undo.</p>
      <Sec id="help-legend" title="Legend"><Lines rows={LEGEND} /></Sec>
      <Sec id="help-rules" title="Rules"><Lines rows={RULES} /></Sec>
      <Sec id="help-examples" title="Examples" open>
      <ul className="hlist">
        {EXAMPLES.map(([k,l]) => (
          <li key={k}><button type="button" onClick={() => onExample(k)} className="btn link">{l}</button></li>
        ))}
      </ul>
      </Sec>
      <Sec id="help-links" title="Links, saving and offline"><Lines rows={LINKS} /></Sec>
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
      <p className="text-xs text-muted" style={{ margin: "16px 0 0" }}>FretViz {VERSION}</p>
    </div>
  );
}
