// FretViz · Help.
import React from "../../core/react.js";
import { VERSION } from "./version.js";
import { EXAMPLES } from "./examples.js";
import { FEEDBACK, CHANGES, showDate, feedbackHref } from "./about.js";
import { Btn } from "../../core/ui.jsx";
import { TILE, ROOT, flat } from "../../core/marker.js";
import { POS_COLOR, POS_SOFT, NEUTRAL_CT, NEUTRAL_OTHER } from "./caged.js";

// Help, opened from the head's ⋯ menu (IA-02, decision 2 = b; design build 13 Dec: ⋯ → Help, a page in place of the view). Examples set trainer state only (UX-06, UX-15, decision 13 = a).
// v0.56 (BACKLOG §1 item 6): Feedback, Privacy and Changes at the end. Feedback is left out while about.js has no address.
// The mail carries the version and the link of the view behind Help (the address bar still holds it while Help is open).
// v0.60 (audit item 104 a): sections that open, each a disclosure with the family chevron; Examples open (item 157 a).
// v0.62, the Help cut (TC 13 Dec, HANDOFF §3; item 169 a): only what the layout cannot say, in TheoryViz's form: a muted lede
// and tip lines (TheoryViz's .lede and .lede.tip), a Legend of the marks (its Legend disclosure), and one-line hints (its .hint).
// What a control, sheet or view sentence already says is left to it: the view sentences (desc.jsx), the Settings note (head.jsx), Chord finder's line (atlasidentify.jsx). The jump links are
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

// The Legend (v0.64, item 172 b, TC 14 Dec; as TheoryViz's): one line per mark, the mark drawn beside it with the neck's own
// classes and tokens, so it follows the theme, CAGED colors and Hand. The drawings are left out for a screen reader.
const Mk = ({ cls = TILE + " fdot", sm = false, style, children }) => <span className={"hlt mk " + cls + (sm ? " sm" : "")} style={style}>{children}</span>;
const onC = { background: POS_COLOR.C, color: "var(--ink)" };
const split = (deg) => `linear-gradient(${deg}, ${POS_COLOR.C} 0 50%, ${POS_COLOR.A} 50% 100%)`;
const LEGEND = [
  [<Mk style={onC}>5</Mk>, "A note, in its window's color. Scale: the chord's tones larger."],
  [<Mk cls={ROOT + " fdot"} style={onC}>R</Mk>, "The root: a ring inside its edge."],
  [<Mk style={{ background: POS_SOFT.C, color: "var(--t-lab)", ...flat(26) }}>6</Mk>, "Lighter and flatter: in a scale position, below its lowest root, or above its highest root and not in the chord shape."],
  [<Mk cls={TILE} sm style={{ border: "1.5px solid var(--edge)", color: "var(--muted)" }}>2</Mk>, "Open square: outside the position, run, voicing or filter."],
  [<Mk style={{ background: split("var(--d135)"), color: "var(--ink)" }}>3</Mk>, "Two colors: a note two windows share."],
  [<Mk style={{ ...onC, outline: "2px dashed var(--text)", outlineOffset: 2 }}>3</Mk>, "Dashed ring: a window's note from below the nut, moved to the next lower string."],
  [<Mk style={{ background: NEUTRAL_CT, color: "var(--n-ct-lab)" }}>5</Mk>, "Over on: in both."],
  [<Mk sm style={{ background: NEUTRAL_OTHER, color: "var(--n-other-lab)" }}>6</Mk>, "Over on: in the scale only."],
  [<Mk cls={TILE} style={{ border: "2px dashed var(--text)", color: "var(--text)" }}>4</Mk>, "Over on: in the Over set only."],
  [<><span className="mk">×</span><span className="mk">○</span></>, "× a string left out; ○ an open string."],
  [<span className="hlr" style={{ "--pos": POS_COLOR.C }}>1 C</span>, "On the ruler: a CAGED window, in its color (gray while Over is on)."],
  [<span className="hlb" style={{ "--pos": split("90deg") }}>5</span>, "A color bar: the note's window; two colors, two windows."],
];
const RULES = [
  "Frets zooms the neck; the lists cover all of it. A row outside the frets shown moves them.",
  "Note names follow the key signature; notes outside it follow the scale or chord formula (C dim7: C E♭ G♭ B𝄫). A root takes the spelling with fewer accidentals for the scale shown (F♯ Ionian, G♭ Lydian).",
  "Blues: ♭3 in major, ♭5 in minor. Altered reads as a dominant scale. Added notes read 9 and 11 (Cadd9: R 3 5 9).",
  "A position takes a scale note missing from its window from just outside it (not Pentatonic).",
  "Octave up off: each run, window and pattern once, at its lowest place on the neck. Position column: the fewest windows that hold every note.",
  "Degree in key: the Key's major or minor triads, whatever the scale or mode.",
  "Harmony · Chords: a chord past fret 21 drops an octave; Frets does not apply.",
  "Chord finder: a name needs three different notes; a 4-note chord may lack its 5th (No 5th).",
  "Left-handed: the neck mirrors, string 1 still on top; text, Frets columns and steps keep reading order.",
];
// v0.63 (item 180): Saved views are gone; a link keeps a view. Item 13 a: one install line per platform.
const LINKS = [
  "A link holds the view: tab, key, filters and the chosen row. It opens to fit each reader's screen unless Frets was set off the fit. Copy link (⋯) keeps or sends a view.",
  "A bare address opens Scale on Position 1 C, Frets and Neck size fitted to the screen.",
  "Links from earlier versions open where their view now lives.",
];
const INSTALL = [
  "iPhone and iPad, Safari: Share → Add to Home Screen.",
  "Android, Chrome: ⋮ → Add to Home screen (or Install app).",
  "Computer, Chrome or Edge: the install button in the address bar, or the browser menu → Install FretViz. Mac, Safari: File → Add to Dock.",
  "Runs offline after one visit. A new version runs from the next open.",
];

export function Help({ onExample, onTour, onWelcome }) {
  const P = ({ children }) => <p className="hp">{children}</p>;
  return (
    <div className="helpw" data-help>
      <p className="hlede">Scales, chords and the five CAGED positions on a standard-tuned neck, frets 0–21.</p>
      <p className="hlede tip">Tap a row to put it on the neck; tap a heading to sort, again to reverse. The funnel above a list filters it.</p>
      <div className="introw" data-helpintro>
        <Btn quiet onClick={onTour} data-helptour>Take the tour</Btn>
        <Btn quiet onClick={onWelcome} data-helpwelcome>Show the welcome card</Btn>
      </div>
      <Sec id="help-legend" title="Legend"><ul className="hleg">{LEGEND.map(([m, t], i) => <li key={i}><span className="hlm" aria-hidden="true">{m}</span><span>{t}</span></li>)}</ul></Sec>
      <Sec id="help-rules" title="Rules"><Lines rows={RULES} /></Sec>
      <Sec id="help-examples" title="Examples" open>
      <ul className="hlist">
        {EXAMPLES.map(([k,l]) => (
          <li key={k}><button type="button" onClick={() => onExample(k)} className="btn link">{l}</button></li>
        ))}
      </ul>
      </Sec>
      <Sec id="help-links" title="Links"><Lines rows={LINKS} /></Sec>
      <Sec id="help-install" title="Install and offline"><Lines rows={INSTALL} /></Sec>
      {FEEDBACK && <Sec id="help-feedback" title="Feedback">
        <P>Mistakes (a wrong note, fret, spelling or chord name), problems and ideas: <a href={feedbackHref(VERSION, location.href)} className="hlink" data-feedback>{FEEDBACK}</a>. The mail opens with the version and the link to the view open before Help, so the view can be checked as it was seen.</P>
      </Sec>}

      <Sec id="help-privacy" title="Privacy">
      <P>Nothing is collected: no account, no sign-in, no analytics, no ads, no cookies, and nothing is sent to another site. Theme, Hand, Neck size, CAGED colors and whether the welcome card was closed are kept in this browser's local storage, on this device only, and clearing the site's data removes them. Saved views from versions before v0.63 stay there unread. A link holds musical settings only: tab, key, filters and the chosen run, voicing or shape. For offline use the browser also keeps a copy of the app's own files. The site's host receives the request any web page receives when the app loads or updates.{FEEDBACK ? " Feedback opens the device's mail app; nothing is sent until the mail is sent from there." : ""}</P>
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
