// OUT OF THE BUILD since v0.65 (item 209, TC 16 Dec): kept for its return, imported by nothing. The neck's marks and the relation line
// are in v0.64 (main 0493321, neck.jsx); BACKLOG §4 says what to bring back. It returns only if users ask (grade B, Review_Process §7).
// FretViz · Over (v0.61; HANDOFF §4 items 45–48, 82–85, 125, 129; mock-ups of 2, 3 and 12 Dec): one reference set
// against the Scale tab's scale, a chord or a second scale on its own root. Every note on the neck is then shared, scale only,
// Over only or neither (the membership view, item 47). This file holds the data: the menu, each set's intervals and names,
// the root's spelling and the link tokens. The controls are over.jsx; the neck's marks are neck.jsx.
import { DEG_LABEL, DEG_OVERRIDE, MODE_IV, MODE_MENU, MODE_NAME, OTHER_SCALES } from "../../core/scales.js";
import { QUAL_COMMON, QUAL_MORE, DIATONIC } from "../../core/chords.js";
import { KEY_NAME, LETTERS } from "../../core/notes.js";
import { accs, spellAt, keySpelling, neckLetter } from "../../core/spelling.js";
import { chIvs, chSuffix, chRootName } from "./chordshapes.js";

// The menu (item 83 a; selector table, 12 Dec): None and Scale's chord first, then every Chord-tab quality, then the scales.
// The scales are the Scale tab's: both pentatonics and both blues scales by their 3rd, the seven modes (Ionian and Aeolian also
// named as the major and minor scale, as the Mode menu names them), then the other scales.
export const OVER_CHORDS = [...QUAL_COMMON, ...QUAL_MORE.flatMap(([, qs]) => qs)];
const PENT = [["pmaj", "Major pentatonic", [0, 2, 4, 7, 9]], ["pmin", "Minor pentatonic", [0, 3, 5, 7, 10]],
  ["bmaj", "Major blues", [0, 2, 3, 4, 7, 9]], ["bmin", "Minor blues", [0, 3, 5, 6, 7, 10]]];
export const OVER_SCALES = [...PENT.map(([k, l]) => [k, l]), ...MODE_MENU, ...OTHER_SCALES];
const SCALE_IV = Object.fromEntries([...PENT.map(([k, , iv]) => [k, iv]), ...Object.entries(MODE_IV)]);
const IS_SCALE = new Set(OVER_SCALES.map(([k]) => k));
export const OVER_TYPES = [...OVER_CHORDS.map(([k]) => k), ...OVER_SCALES.map(([k]) => k)];
export const OVER_MENU = [["none", "None"], ["ct", "Scale's chord"], { group: "Chords", items: OVER_CHORDS }, { group: "Scales", items: OVER_SCALES }];

export const isScaleType = (t) => IS_SCALE.has(t);
export const overIvs = (t) => (isScaleType(t) ? SCALE_IV[t] : chIvs(t));
// A set with a minor 3rd and no major 3rd is minor: its root takes the minor key names (C♯, G♯), as the Chord tab's roots do.
const minorish = (t) => { const iv = overIvs(t); return iv.includes(3) && !iv.includes(4); };
// The degree names of the set, as the Chord and Scale tabs name them (aug ♯5, add9 9, Lydian ♯4, altered ♯2 ♯5).
export const overDeg = (t, iv) => (DEG_OVERRIDE[t] && DEG_OVERRIDE[t][iv]) || DEG_LABEL[iv];

// The Over root's name (Claude's call 7 of this round): a root in the key (the key's Ionian or Aeolian) is spelled as the key
// spells it, so IV in D♭ is G♭; any other root takes the standard name for its 3rd, as on the Chord tab.
export function overRootName(cfg, r, t) {
  const sp = keySpelling(cfg.keyRoot, cfg.keyMode, neckLetter(cfg));
  if (sp[r]) return accs(sp[r].name);
  return isScaleType(t) ? accs(KEY_NAME[minorish(t) ? "minor" : "major"][r]) : chRootName(r, t);
}
export const letterOf = (name) => LETTERS.indexOf(name[0]);
// A note of the set spelled from the Over root's letter by its degree (D over B: D♯ as the 3rd).
export const overNote = (rootLi, t, iv, pc) => { const d = /(\d+)$/.exec(overDeg(t, iv)); return accs(spellAt(rootLi + (d ? +d[1] - 1 : 0), pc)); };

// The set's name: "A major pentatonic", "B major", "B diminished", "E7", "D Dorian", "E altered".
export function overTypeName(rootName, t) {
  if (isScaleType(t)) {
    if (t === "ionian") return `${rootName} major`;
    if (t === "aeolian") return `${rootName} minor`;
    // The names the Scale tab's summary uses (MODE_NAME: Dorian, harmonic minor, Lydian dominant, whole tone).
    return `${rootName} ${MODE_NAME[t] || OVER_SCALES.find(([k]) => k === t)[1].toLowerCase()}`;
  }
  if (t === "major" || t === "minor") return `${rootName} ${t}`;
  if (t === "dim") return `${rootName} diminished`;
  if (t === "aug") return `${rootName} augmented`;
  return rootName + chSuffix(t);
}

// Scale's chord (item 83 a; it replaces Highlight: Chord tones, item 46): the scale's own chord tones as the Board finds them
// (its 1, 3, 5 and 7 that the layer holds; the chord a Build D scale is played over). Named by its quality.
const CT_SUFFIX = { "0,4,7": " major", "0,3,7": " minor", "0,4,7,11": "maj7", "0,3,7,10": "m7", "0,4,7,10": "7", "0,3,6,10": "m7♭5",
  "0,3,7,11": "m(maj7)", "0,3,6,9": "dim7", "0,4,8,10": "aug7", "0,4,10": "7 (no 5th)", "0,3,6": " diminished", "0,4,8": " augmented" };
export const ctName = (rootName, ivs) => rootName + (CT_SUFFIX[[...ivs].sort((a, b) => a - b).join(",")] || "");

// Degree in key (items 48, 82 a, 129 a): the key's I–vii° (or i–♭VII), its triads, for a tap to set Over.
export const degreeRow = (cfg) => DIATONIC[cfg.keyMode].map(([rn, off, q]) => ({ rn, root: (cfg.keyRoot + off) % 12, type: q === "maj" ? "major" : q === "min" ? "minor" : "dim" }));

// The Over the board draws, from the Scale tab's state: null (None), or { kind: "ct" | "pick", type, root, num }. Scale's
// chord takes its root and intervals from the board (neck.jsx), where the scale's chord tones are found.
export const overOf = (cfg) => (cfg.over ? { kind: cfg.over === "ct" ? "ct" : "pick", type: cfg.over, root: cfg.overRoot, num: cfg.overNum } : null);
