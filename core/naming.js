// Shared core · naming a set of notes as a chord (v0.65, item 211; TC 16 Dec: a shape never comes back without a name). The list
// and the rule are SteelViz's (its streamline round, PR #52, site/index.html: Q and identify; the list follows ChordCharts'), so
// both fretboard apps read the same notes as the same chord. Spelling and suffixes are FretViz's (7sus4, m7♭5).
//
// The order of names:
//   1. every note accounted for and the root in the bass;
//   2. every note accounted for over another bass note (a slash);
//   3. a name with its 5th or 3rd left out, marked (no 5), (no 3);
//   4. a named chord over a bass note outside it (D/C);
//   5. the nearest chord inside the notes plus the rest (C7 add ♯9, ♭13);
//   6. a cluster: its notes as numbers from the bass.
// Two notes: the power chord, else the interval. One note: its name.
// One exception, as SteelViz: a minor chord with a raised 5th or a ♭6 holds a plain chord's notes (E G C is C/E, not Em♯5), so it
// ranks after that chord's inversion.
import { KEY_NAME, LETTERS, NOTES_SHARP, NOTES_FLAT } from "./notes.js";
import { accs, spellAt } from "./spelling.js";

const mod = (n) => ((n % 12) + 12) % 12;
const SEMI = { 1: 0, 2: 2, 3: 4, 4: 5, 5: 7, 6: 9, 7: 11, 9: 2, 11: 5, 13: 9 };
const ACC = { bb: -2, b: -1, "#": 1 };
// A formula token: "b7", "#11", "5?" (? = may be left out by custom).
const tokOf = (t) => { const [, a = "", d] = /^(bb|b|#)?(\d+)/.exec(t); return { tok: a + d, opt: t.endsWith("?"), deg: +d, iv: mod(SEMI[d] + (ACC[a] || 0)), label: accs(a) + d }; };

// [key, suffix, formula, rank, altered]. The Chord tab's 19 types keep their keys; rank orders names that fit equally well.
const LIST = [
  ["major", "", "1 3 5", 0], ["minor", "m", "1 b3 5", 0.5],
  ["dom7", "7", "1 3 5? b7", 1], ["min7", "m7", "1 b3 5? b7", 1.5], ["dom9", "9", "1 3 5? b7 9", 2], ["min9", "m9", "1 b3 5? b7 9", 2.5],
  ["dom11", "11", "1 3? 5? b7 9? 11", 3], ["min11", "m11", "1 b3 5? b7 9? 11", 3.5], ["dom13", "13", "1 3 5? b7 9? 13", 4], ["min13", "m13", "1 b3 5? b7 9? 13", 4.5],
  ["dom7add11", "7add11", "1 3 5? b7 11", 5], ["min7add11", "m7add11", "1 b3 5? b7 11", 5.5],
  ["maj7", "maj7", "1 3 5? 7", 6], ["mmaj7", "m(maj7)", "1 b3 5? 7", 6.5], ["maj9", "maj9", "1 3 5? 7 9", 7], ["mmaj9", "m(maj9)", "1 b3 5? 7 9", 7.5],
  ["maj13", "maj13", "1 3 5? 7 9? 13", 8], ["maj7s5", "maj7♯5", "1 3 #5 7", 9, 1], ["maj7b5", "maj7♭5", "1 3 b5 7", 10, 1], ["maj7s11", "maj7♯11", "1 3 5? 7 #11", 11, 1],
  ["maj9s11", "maj9♯11", "1 3 5? 7 9 #11", 12, 1], ["maj9s5", "maj9♯5", "1 3 #5 7 9", 13, 1], ["maj13s11", "maj13♯11", "1 3 5? 7 9? #11 13", 14, 1],
  ["sus2", "sus2", "1 2 5", 15], ["sus4", "sus4", "1 4 5", 16], ["7sus4", "7sus4", "1 4 5? b7", 17], ["7sus2", "7sus2", "1 2 5? b7", 17.5],
  ["maj7sus2", "maj7sus2", "1 2 5? 7", 17.6], ["maj7sus4", "maj7sus4", "1 4 5? 7", 17.7], ["9sus4", "9sus4", "1 4 5? b7 9", 18], ["13sus4", "13sus4", "1 4 5? b7 9? 13", 19],
  ["7sus4b9", "7sus4♭9", "1 4 5? b7 b9", 20, 1], ["7sus4b9b13", "7sus4♭9♭13", "1 4 5? b7 b9 b13", 21, 1], ["7sus4b13", "7sus4♭13", "1 4 5? b7 b13", 23, 1],
  ["add13", "6", "1 3 5 6", 24], ["m6", "m6", "1 b3 5 6", 24.5], ["69", "6/9", "1 3 5? 6 9", 25], ["m69", "m6/9", "1 b3 5? 6 9", 25.5],
  ["add9", "add9", "1 3 5 9", 26], ["madd9", "m(add9)", "1 b3 5 9", 26.5], ["add11", "add11", "1 3 5 11", 27], ["madd11", "m(add11)", "1 b3 5 11", 28.5],
  ["dim", "dim", "1 b3 b5", 29], ["dim7", "dim7", "1 b3 b5 bb7", 30], ["dimmaj7", "dim(maj7)", "1 b3 b5 7", 31, 1], ["m7b5", "m7♭5", "1 b3 b5 b7", 32], ["m9b5", "m9♭5", "1 b3 b5 b7 9", 33],
  ["aug", "aug", "1 3 #5", 34, 1], ["aug7", "aug7", "1 3 #5 b7", 35, 1], ["ms5", "m♯5", "1 b3 #5", 37, 1], ["mb6", "m♭6", "1 b3 5 b6", 38, 1], ["m7s5", "m7♯5", "1 b3 #5 b7", 39, 1],
  ["7b5", "7♭5", "1 3 b5 b7", 40, 1], ["7b9", "7♭9", "1 3 5? b7 b9", 42, 1], ["7s9", "7♯9", "1 3 5? b7 #9", 43, 1], ["7s11", "7♯11", "1 3 5? b7 #11", 44, 1], ["7b13", "7♭13", "1 3 5? b7 b13", 45, 1],
  ["7alt", "7alt", "1 3 b7 | b5 #5 b9 #9", 46, 1], ["7b9b13", "7♭9♭13", "1 3 5? b7 b9 b13", 47, 1], ["7b9s11", "7♭9♯11", "1 3 5? b7 b9 #11", 48, 1], ["7s9s11", "7♯9♯11", "1 3 5? b7 #9 #11", 49, 1],
  ["9b5", "9♭5", "1 3 b5 b7 9", 50, 1], ["9s5", "9♯5", "1 3 #5 b7 9", 51, 1], ["9s11", "9♯11", "1 3 5? b7 9 #11", 52, 1], ["13b9", "13♭9", "1 3 5? b7 b9 13", 53, 1],
  ["13s11", "13♯11", "1 3 5? b7 9? #11 13", 54, 1], ["13s9", "13♯9", "1 3 5? b7 #9 13", 55, 1], ["7b9s9", "7♭9♯9", "1 3 5? b7 b9 #9", 56, 1], ["7b9s5", "7♭9♯5", "1 3 #5 b7 b9", 57, 1],
  ["7b9b5", "7♭9♭5", "1 3 b5 b7 b9", 58, 1], ["7s9s5", "7♯9♯5", "1 3 #5 b7 #9", 59, 1], ["7s9b5", "7♯9♭5", "1 3 b5 b7 #9", 60, 1], ["7s9b13", "7♯9♭13", "1 3 5? b7 #9 b13", 61, 1], ["5", "5", "1 5", 62],
];
const RESPELLED = new Set(["ms5", "mb6", "m7s5"]);
const TYPES = LIST.map(([key, sfx, f, rank, altered]) => {
  const [base, alts] = f.split(" | ").map((s) => s.split(" ").map(tokOf)), toks = [...base, ...(alts || [])];
  return { key, sfx, rank, altered: !!altered, base, alts: alts || null, toks, ivs: new Set(toks.map((t) => t.iv)), minor: base.some((t) => t.tok === "b3") };
});
export const TYPE_KEYS = TYPES.map((t) => t.key);
const IV_TOK = ["1", "b2", "2", "b3", "3", "4", "b5", "5", "b6", "6", "b7", "7"];
const ADD_TOK = ["1", "b9", "9", "#9", "3", "11", "#11", "5", "b13", "13", "b7", "7"];
export const IV_NAME = ["unison", "minor 2nd", "major 2nd", "minor 3rd", "major 3rd", "perfect 4th", "tritone", "perfect 5th", "minor 6th", "major 6th", "minor 7th", "major 7th"];

// How type c on this root holds the notes (rel: intervals from the root), or null.
function fit(root, c, rel, bass) {
  if (!rel.every((r) => c.ivs.has(r)) || (c.alts && !c.alts.some((t) => rel.includes(t.iv)))) return null;
  // A 3rd may be missing from a seventh or extended chord only, never a minor one's, and not beside a 4th (that is a sus chord)
  // or a ♯9 (it would read as the minor 3rd).
  const rootless = !rel.includes(0), shell = c.base.some((t) => t.deg === 7) && !rel.includes(5) && !c.toks.some((t) => t.tok === "#9");
  let no3 = false, no5 = false, quiet = 0;
  for (const t of c.base) {
    if (t.iv === 0 || rel.includes(t.iv)) continue;
    if (t.tok === "3" && shell) no3 = true;
    else if (t.tok === "5" && c.base.length > 3) no5 = true;
    else if (t.opt && t.deg === 9) quiet++;                    // an 11th or 13th chord's 9th is left out by custom: not marked
    else return null;
  }
  const miss = (no3 ? 1 : 0) + (no5 ? 1 : 0), low = bass === root;
  const tier = miss ? 2 : RESPELLED.has(c.key) ? 1.5 : low ? 0 : 1;
  const score = (low ? 18 : 0) - quiet * 9 - (no3 ? 6 : 0) - (c.alts ? 10 : 0) - c.ivs.size * 2 - (c.altered ? 8 : 0) - c.rank * 0.3;
  return { root, c, rootless, no3, no5, miss, tier, score };
}
const byRule = (x, y) => x.tier - y.tier || x.miss - y.miss || y.score - x.score;
const relTo = (pcs, root) => pcs.map((p) => mod(p - root));

// A complete chord over a bass note outside it (D/C).
function overBass(pcs, bass) {
  const up = pcs.filter((p) => p !== bass);
  if (up.length < 3) return null;
  let best = null;
  up.forEach((root) => TYPES.forEach((c) => {
    const r = RESPELLED.has(c.key) ? null : fit(root, c, relTo(up, root), null);
    if (r && !r.rootless && !r.miss && (!best || r.score > best.score)) best = r;
  }));
  return best && { ...best, over: true };
}
// The nearest chord inside the notes, the rest as added notes: the most notes held (a missing 3rd or 5th counts against it), then
// the root in the bass, then the plainest name. Three to five semitones in a row hold no chord.
function inside(pcs, bass) {
  if (pcs.length < 6 && pcs.some((p) => pcs.every((q) => mod(q - p) < pcs.length))) return null;
  let best = null;
  pcs.forEach((root) => {
    const rel = relTo(pcs, root);
    TYPES.forEach((c) => {
      if (c.alts) return;
      const r = fit(root, c, rel.filter((x) => c.ivs.has(x)), bass), held = c.toks.filter((t) => rel.includes(t.iv)).length;
      if (!r || held < 2) return;
      const sc = held * 100 - r.miss * 65 + (root === bass ? 40 : 0) - (c.altered ? 30 : 0) - (RESPELLED.has(c.key) ? 60 : 0) - c.rank * 0.3;
      if (!best || sc > best.sc) best = { ...r, sc, rel };
    });
  });
  if (!best) return null;
  const { c, rel } = best;
  const added = rel.filter((r) => !c.ivs.has(r)).map((r) => tokOf(r === 3 && !c.ivs.has(4) ? "b3" : r === 6 && !c.ivs.has(7) ? "b5" : ADD_TOK[r]));
  return { ...best, added: added.sort((x, y) => x.deg - y.deg || x.iv - y.iv) };
}

// A note outside the chord's own formula (a foreign bass, an added note), spelled by its degree, but never as E♯, B♯, C♭, F♭ or a
// double (item 225: a leftover E read F♭).
function plainSpell(li, t, pc) {
  const n = spellAt(li + t.deg - 1, pc);
  return !/##|bb|E#|B#|Cb|Fb/.test(n) ? n : (n.includes("#") ? NOTES_SHARP : NOTES_FLAT)[pc];
}
const INV = ["Root position", "1st inversion", "2nd inversion", "3rd inversion"];
// A name as the app shows it. toks: the notes it holds, in formula order; deg(iv) and note(pc): the neck's labels.
function describe(r, bass, pcs) {
  const { root, c } = r, rn = KEY_NAME[c.minor ? "minor" : "major"][root], li = LETTERS.indexOf(rn[0]);
  const biv = mod(bass - root), inC = c.toks.find((t) => t.iv === biv), foreign = [...(r.added || [])];
  if (r.over) foreign.push(tokOf(biv === 6 ? "#4" : IV_TOK[biv]));
  const toks = [...c.toks, ...foreign].filter((t) => pcs.includes(mod(root + t.iv)));
  const own = (t) => !foreign.includes(t);
  const at = (pc) => toks.find((t) => t.iv === mod(pc - root));
  const spell = (pc) => { const t = at(pc) || (inC && mod(pc - root) === biv ? inC : null); return t ? accs(own(t) ? spellAt(li + t.deg - 1, pc) : plainSpell(li, t, pc)) : accs(NOTES_FLAT[pc]); };
  const tag = (r.no3 ? " (no 3)" : "") + (r.no5 ? " (no 5)" : ""), plus = r.added && r.added.length ? " add " + r.added.map((t) => t.label).join(", ") : "";
  const slash = bass === root || r.rootless ? "" : "/" + spell(bass);
  const bt = at(bass), k = c.base.findIndex((t) => t.iv === biv);
  // A 3- or 4-note chord's inversion is its bass tone's place in the formula, as the Chord tab counts it; a longer one's by the
  // 3rd, 5th or 7th. Any other bass note is named alone.
  const n = r.over || !inC ? -1 : c.base.length <= 4 ? k : { 1: 0, 2: 1, 3: 1, 4: 1, 5: 2, 7: 3 }[inC.deg] ?? -1;
  return {
    id: `${root}.${c.key}${r.over ? "-over" : r.added ? "-add" : ""}`, kind: r.over ? "over" : r.added ? "add" : "chord", root, type: c.key, sfx: c.sfx,
    omit: r.no3 || r.no5, name: accs(rn) + c.sfx + tag + slash + plus, rootName: accs(rn), toks,
    inv: n === 0 ? INV[0] : n > 0 ? `${INV[n]} (${bt.label} in the bass)` : `${bt ? bt.label : ""} in the bass`,
    deg: (iv) => { const t = toks.find((x) => x.iv === iv); return t ? t.label : ""; }, note: spell,
  };
}
// Names with no chord: an interval, one note, a cluster as numbers from the bass.
const PLAIN = ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"];
function plain(kind, bass, pcs, name, inv) {
  const toks = pcs.map((p) => tokOf(IV_TOK[mod(p - bass)])).sort((a, b) => a.iv - b.iv);
  return { id: `${bass}.${kind}`, kind, root: bass, type: null, sfx: "", omit: false, name, rootName: PLAIN[bass], toks, inv,
    deg: (iv) => { const t = toks.find((x) => x.iv === iv); return t ? t.label : ""; }, note: (pc) => PLAIN[pc] };
}

// notes: MIDI numbers. Returns { first, also, bassed }: the name, other names for the same notes, and the names that need a root not
// in the notes ("If the bass plays": { bass, names }). null for no notes.
export function nameNotes(notes) {
  if (!notes.length) return null;
  const pcs = [];
  [...notes].sort((a, b) => a - b).forEach((m) => { if (!pcs.includes(mod(m))) pcs.push(mod(m)); });
  const bass = pcs[0];
  if (pcs.length === 1) return { first: plain("note", bass, pcs, PLAIN[bass], notes.length > 1 ? (notes.every((m) => m === notes[0]) ? "Unison" : "Octave") : "One note"), also: [], bassed: [] };
  if (pcs.length === 2) {
    const root = pcs.find((r) => pcs.includes(mod(r + 7)));
    if (root === undefined) return { first: plain("interval", bass, pcs, `${PLAIN[bass]}–${PLAIN[pcs[1]]}`, IV_NAME[mod(pcs[1] - bass)][0].toUpperCase() + IV_NAME[mod(pcs[1] - bass)].slice(1)), also: [], bassed: [] };
    return { first: { ...describe({ root, c: TYPES.find((t) => t.key === "5") }, bass, pcs), inv: root === bass ? "Perfect 5th" : "Perfect 4th (5 in the bass)" }, also: [], bassed: [] };
  }
  const all = [], rootless = [];
  for (let root = 0; root < 12; root++) { const rel = relTo(pcs, root); TYPES.forEach((c) => { const r = fit(root, c, rel, bass); if (r) (r.rootless ? rootless : all).push(r); }); }
  all.sort(byRule);
  const over = overBass(pcs, bass), top = all[0] || over, mk = (r) => describe(r, bass, pcs);
  const in1 = top ? null : inside(pcs, bass);
  const first = top ? mk(top) : in1 ? mk(in1) : plain("numbers", bass, pcs, pcs.map((p) => tokOf(IV_TOK[mod(p - bass)])).sort((a, b) => a.iv - b.iv).map((t) => t.label).join(" "), `From ${PLAIN[bass]}, no common name`);
  // Other names for the same notes: the best on each other root, the main root's next one, a triad over the bass.
  const also = [];
  if (top) {
    const used = { [top.root]: top === over ? 2 : 1 };
    all.slice(1).forEach((r) => {
      const n = used[r.root] || 0;
      if (n >= (r.root === top.root ? 2 : 1) || r.miss > 1 || (r.c.altered && !top.c.altered)) return;
      used[r.root] = n + 1; also.push(mk(r));
    });
    if (over && over !== top && (over.c.key === "major" || over.c.key === "minor") && !used[over.root]) also.push(mk(over));
  }
  // If the bass plays a root that is not there: its names with one note left out at most, the two best on each root.
  const by = new Map();
  rootless.filter((r) => r.miss <= 1 && !r.c.altered).sort(byRule).forEach((r) => by.set(r.root, [...(by.get(r.root) || []), r]));
  const bassed = [...by.values()].sort((x, y) => byRule(x[0], y[0])).slice(0, 6).map((rs) => ({ bass: describe(rs[0], rs[0].root, pcs).rootName, names: rs.slice(0, 2).map((r) => describe(r, r.root, pcs).name) }));
  return { first, also, bassed };
}
