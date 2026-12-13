// Fretboard Trainer · one sentence per view (v0.59: Chord · Arpeggio, Harmony · Chords (inkey) and Harmony · Modes (hmodes)) (v0.57, TC 30 Nov, HANDOFF §4 item 35 a); since the design build (TC 13 Dec, item
// 133 a) under the neck's readout, over the pane tabs. What the view
// shows, matter of fact, no second person. The Filter panel's own lines are in neck.jsx.
export const DESC = {
  scale: "One scale or mode across the neck, with its runs and CAGED positions listed below.",
  voicing: "One voicing of a chord on the neck, with every voicing of that chord listed below.",
  all: "One chord's arpeggio: every chord tone across the neck, with its five CAGED positions.",
  inkey: "The seven chords of a key in one shape on one string set, stepped through in order.",
  identify: "One note per string, tapped on the neck, named as a chord, with the voicings that match it.",
  hmodes: "The seven modes of the key's parent major, with a finder for a mode's parent key.",
};
export const Desc = ({ view }) => <p className="vdesc" data-desc={view}>{DESC[view]}</p>;
