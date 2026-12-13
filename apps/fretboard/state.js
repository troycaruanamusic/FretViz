// Fretboard Trainer · shared state rules.
import { QUAL_T } from "../../core/chords.js";
import { MODES, MODE_Q } from "../../core/scales.js";

// The chord kept on a Key, Major / Minor or Show change: in Any chord the quality stays, with its own Major / Minor where it
// has one (UX-10, UX-11; Major or Minor affects the key's chords and scales only, UX-16). Otherwise the key's tonic triad.
export const keepChord = (c, km) => (c.arpMode === "quality"
  ? { arp: c.arp, tonality: c.arp === "triad" ? c.tonality : QUAL_T[c.arp] || km }
  : { arp: "triad", tonality: km });

// A Key or Major / Minor change (Build A). The Chord tab's chord has its own Root since the tabs split (TC, 25 Nov: one chord
// for Voicing and All positions), so it follows the key only when it is picked from the key (In key degrees): then it goes
// back to the key's tonic triad, as in v0.41. An Any chord keeps its root and quality. km: the Major / Minor after the change.
export const keyPatch = (c, p, km = p.keyMode || c.keyMode) => {
  const n = { ...c, ...p };
  return c.arpMode === "diatonic" ? { ...n, root: n.keyRoot, ...keepChord(c, km) } : n;
};

// Harmony · Modes (structural pass, v0.59; call 9 of the 3 Dec record): Find a parent key, and a v0.58 Modes link's Parent key,
// move the shared Key to p major. The Scale tab's Major / Minor rule applies (KeyGroup): a mode of major's seven goes back to
// Ionian, so the chart shows p itself; a scale with a major 3rd stays; anything else goes to Ionian.
export const parentPatch = (c, p) => {
  const n = keyPatch(c, { keyRoot: p, keyMode: "major" }, "major");
  const seven = MODES.some(([k]) => k === c.mode);
  return { ...n, keySpell: null, mode: c.scope === "scale" && seven ? "ionian" : MODE_Q(c.mode) === "major" ? c.mode : "ionian" };
};
