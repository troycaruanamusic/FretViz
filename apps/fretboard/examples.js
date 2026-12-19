// FretViz · Help's Examples as a pure step from one state to the next. An Example sets trainer state only; Labels and Settings stay
// (UX-15, decision 13 = a). A chosen path goes, as on any Key or Position change (Build B). st: { top, cfg, ch, at }, as url.js
// reads it. "Chord tones in the scale" left with Over in v0.65 (item 209): the larger tiles mark them on every scale.
import { normSpell } from "../../core/spelling.js";

export const EXAMPLES = [["interlock", "All five positions"], ["dom7", "♭7 of a dominant 7th"], ["walk", "Chords in the key"]];

export function exampleState(st, p) {
  const c = st.cfg;
  const at = { ...st.at, pid: null, pstep: 0 };
  const to = (cfg, page, cshow = st.top.cshow, ch = st.ch) => ({ ...st, top: { ...st.top, page, cshow }, cfg: normSpell(cfg), at, ch });
  if (p === "interlock") return to({ ...c, scope: "pentatonic", pos: "all", focus: [] }, "scale");
  if (p === "dom7") return to({ ...c, arpMode: "quality", arp: "dom7", tonality: "major", root: c.keyRoot, pos: null, focus: [10] }, "chord", "all");
  if (p === "walk") return to({ ...c, pos: null, focus: [] }, "harmony", undefined, { ...st.ch, deg: 0 });
  return st;
}
