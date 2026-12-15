// FretViz · one sentence per view (v0.59: Chord · Arpeggio and Harmony · Chords (inkey); Harmony · Modes' (hmodes) left
// with Modes in v0.63) (v0.57, TC 30 Nov, HANDOFF §4 item 35 a); since the design build (TC 13 Dec, item
// 133 a) under the neck's readout, over the pane tabs. What the view
// shows, matter of fact, no second person. The Show sheet's own lines are in neck.jsx.
export const DESC = {
  scale: "One scale or mode across the neck, with its runs and CAGED positions listed below.",
  voicing: "One voicing of a chord on the neck, with every voicing of that chord listed below.",
  all: "One chord's arpeggio: every chord tone across the neck, with its five CAGED positions.",
  inkey: "The seven chords of a key in one shape on one string set, stepped through in order.",
  identify: "One note per string, tapped on the neck, named as a chord, with the voicings that match it.",
};
export const Desc = ({ view }) => <p className="vdesc" data-desc={view}>{DESC[view]}</p>;
