// Fretboard Trainer · the four Examples (Help) as a pure step from one state to the next, so Help and the starter saved
// views (v0.54, TC 29 Nov: they appear in Saved on first run and stay in Help) give the same view.
// An Example sets trainer state only, Strings included; Labels, View and Other notes stay (UX-15, decision 13 = a). A chosen
// path goes, as on any Key or Position change (Build B). st: { top, cfg, ch, md, at }, as url.js reads it.
// v0.61: "Chord tones in the scale" opens Over: Scale's chord (Highlight: Chord tones went into Over, items 46 and 48).
// v0.59 (structural pass): "Chords in the key" opens Harmony · Chords on the key's I (it opened Chord · All positions with
// Pick by: Degree in key, which decision 76 cut); "♭7 of a dominant 7th" opens Chord · Arpeggio (All positions to v0.58).
import { normSpell } from "../../core/spelling.js";

export const EXAMPLES = [["interlock", "All five positions"], ["chordtones", "Chord tones in the scale"], ["dom7", "♭7 of a dominant 7th"], ["walk", "Chords in the key"]];

export function exampleState(st, p) {
  const c = st.cfg;
  const at = { ...st.at, pid: null, pstep: 0 };
  const to = (cfg, page, cshow = st.top.cshow, hv = st.top.hv, ch = st.ch) => ({ ...st, top: { ...st.top, page, cshow, hv }, cfg: normSpell(cfg), at, ch });
  // An Example's own view has no Over (v0.61), but "Chord tones in the scale" is Over: Scale's chord (was Highlight: Chord tones).
  const noOver = { over: null, overNum: "scale" };
  if (p === "interlock") return to({ ...c, ...noOver, scope: "pentatonic", pos: "all", strGroup: null, focus: [] }, "scale");
  if (p === "chordtones") return to({ ...c, ...noOver, over: "ct", scope: "scale", pos: null, strGroup: null, focus: [] }, "scale");
  if (p === "dom7") return to({ ...c, ...noOver, arpMode: "quality", arp: "dom7", tonality: "major", keyMode: "major", root: c.keyRoot, pos: null, strGroup: null, focus: [10] }, "chord", "all");
  if (p === "walk") return to({ ...c, ...noOver, pos: null, strGroup: null, focus: [] }, "harmony", undefined, "chords", { ...st.ch, deg: 0 });
  return st;
}

// A starter view saved before v0.59 under the name "Chords in the key" still holds the old example's link (Chord · All
// positions on the key's I, by degree), which now opens Chord · Arpeggio on that chord. Such a view, and only that one (the
// starter's name and an unchanged by-degree chord), takes the example's new link when the list is read (saved.jsx).
export function migrateStarter(v, read, write) {
  if (v.name !== "Chords in the key") return v;
  const st = read(v.q);
  if (st.top.page !== "chord" || st.top.cshow !== "all" || st.cfg.arpMode !== "diatonic") return v;
  return { ...v, q: write(exampleState(st, "walk")) };
}
