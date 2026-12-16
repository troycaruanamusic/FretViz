// FretViz · the intro cards (v0.64, item 200 a, TC 15 Dec; the form of SteelViz's): a welcome card over the neck on the first run
// in a browser (ft:welcome), and a quick tour of one card per tab, low on the screen, where Next moves the app to the next tab so
// the screen itself is the picture. Help reopens both. Copy: no second person (HANDOFF §3).
import React, { useEffect } from "../../core/react.js";
import { Btn, PANE_Q, useMedia } from "../../core/ui.jsx";

const KEY = "ft:welcome";
// Storage that cannot be read (a private window, a sandboxed frame) would show the card on every open, so it counts as seen.
export function welcomeSeen() { try { return window.localStorage.getItem(KEY) === "1"; } catch (e) { return true; } }
export function saveWelcome() { try { window.localStorage.setItem(KEY, "1"); } catch (e) { /* storage unavailable */ } }

// focus: opened from Help, so focus moves to the card; on the first run the page keeps it.
export function Welcome({ onTour, onClose, focus = false }) {
  // Under 861 px the controls sit in pane tabs; from there on both groups show, so the line names them without tabs.
  const panes = useMedia(PANE_Q);
  const ref = React.useRef(null);
  useEffect(() => { if (focus && ref.current) ref.current.querySelector("button").focus({ preventScroll: true }); }, []);
  return (
    <section ref={ref} className="welcome" role="dialog" aria-labelledby="welcome-t" data-welcome>
      <h2 id="welcome-t">Welcome to FretViz</h2>
      <p><b>FretViz shows scales, chords and the CAGED system on the guitar neck.</b></p>
      <ol>
        <li>Pick a tab: <b>Scale</b>, <b>Chord</b>, <b>Chord finder</b> or <b>Harmony</b>.</li>
        <li>{panes ? "Choose what to show in the tab's first pane; Frets, Labels and Strings are under View." : "Choose what to show in the controls under the neck: the tab's own first, then Frets, Labels and Strings."}</li>
        <li>Tap a row in the list, or step with ‹ › under the neck.</li>
      </ol>
      <div className="introw">
        <Btn onClick={onTour} data-tourstart>Take a quick tour</Btn>
        <Btn quiet onClick={onClose} data-explore>Start exploring</Btn>
      </div>
    </section>
  );
}

// [tab, name, text]. The tab names are the app's.
export const TOUR = [
  ["scale", "Scale", "One scale across the neck in its five CAGED windows. Tap a run or a position in the list; ‹ › steps through the list."],
  ["chord", "Chord", "Every voicing of a chord, or its arpeggio across the neck. Tap a voicing to put it on the neck."],
  ["identify", "Chord finder", "Tap one note per string to name the chord, with the voicings that match it."],
  ["harmony", "Harmony", "The seven chords of a key on one string set; ‹ › or the tiles step through them in order."],
];
const TURN = " Turn the phone sideways for more of the neck.";

// i: the card; onGo(i) moves the app to that card's tab; onSkip stays in the tab (Escape too); onDone goes back to the view the
// tour began in. Not modal: the app behind it works, and the card is always the open tab's (main.jsx).
export function Tour({ i, onGo, onSkip, onDone }) {
  const upright = useMedia("(max-width:699px) and (orientation:portrait)");
  const [tab, name, text] = TOUR[i], last = i === TOUR.length - 1;
  const ref = React.useRef(null);
  useEffect(() => { const b = ref.current && ref.current.querySelector("[data-tournext]"); if (b) b.focus({ preventScroll: true }); }, [i]);
  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape" && !document.querySelector(".scrim")) onSkip(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });
  return (
    <section ref={ref} className="tour" role="dialog" aria-labelledby="tour-t" data-tour={tab}>
      <div className="tourh"><h2 id="tour-t">{name}</h2><span className="text-xs text-muted">{i + 1} of {TOUR.length}</span></div>
      <p aria-live="polite">{text}{tab === "harmony" && upright ? TURN : ""}</p>
      <div className="introw">
        {!last && <Btn quiet onClick={onSkip} data-tourskip>Skip</Btn>}
        <Btn onClick={() => (last ? onDone() : onGo(i + 1))} data-tournext>{last ? "Done" : `Next: ${TOUR[i + 1][1]}`}</Btn>
      </div>
    </section>
  );
}
