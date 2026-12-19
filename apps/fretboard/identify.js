// FretViz · the Chord finder's matcher (build plan step 7, Identify mock-up of 19 Nov; v0.65, item 211, TC 16 Dec): every tapped
// shape gets a name. A shape is one entry per string, string 1 first: null (muted) or a fret. The chord list and the order of
// names are core/naming.js, shared with SteelViz; this file reads a shape for it, ties a name to the Chord tab's types and holds
// the link's tokens. To v0.64 a name needed an exact match with the Chord tab's 19 types (or a 4-note chord without its 5th).
import { NOTE_IN, noteTok } from "../../core/link.js";
import { nameNotes, TYPE_KEYS } from "../../core/naming.js";
import { CH_QUALS, CH_TYPE_KEYS, chIvs, chName, chordCards } from "./chordshapes.js";
import { OPEN_ROWS } from "./openvoicings.js";

// A note with no chord to spell it from (mock-up call 8): C♯ E♭ F♯ A♭ B♭.
export const PLAIN = ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"];
const pcOf = (tuning, c) => (tuning.open[c.s] + c.f) % 12;
const absOf = (tuning, c) => tuning.openAbs[c.s] + c.f;

// The played cells (s, f), the distinct pitch classes low to high (first sounding), and the bass note.
export function shapeInfo(tuning, shape) {
  const cells = [];
  shape.forEach((f, s) => { if (f !== null && f !== undefined) cells.push({ s, f }); });
  const low = [...cells].sort((a, b) => absOf(tuning, a) - absOf(tuning, b));
  const pcs = [];
  low.forEach((c) => { const p = pcOf(tuning, c); if (!pcs.includes(p)) pcs.push(p); });
  return { cells, pcs, bassPc: low.length ? pcOf(tuning, low[0]) : null };
}

// Every generated shape of a chord, copies 12 up included, made once per tuning, root and quality.
const GEN = new Map();
function genCards(tuning, root, q) {
  const id = `${tuning.id}|${root}|${q}`;
  if (!GEN.has(id)) GEN.set(id, chordCards(tuning, root, q, CH_TYPE_KEYS, true));
  return GEN.get(id);
}
const MENU = new Set(CH_QUALS.map(([k]) => k));
// The names of a shape: { list: [the name, then the other names for the same notes], bassed: [{ bass, names }] }. Each name as
// naming.js gives it, with q, the Chord tab's type (null for a type outside its 19, or a name with a note outside its chord), and
// gen, the generated shape of that chord on the same cells (mock-up call 7: CAGED first, then the types in their order), or null.
export function readings(tuning, shape) {
  const { cells } = shapeInfo(tuning, shape), r = nameNotes(cells.map((c) => absOf(tuning, c)));
  if (!r) return { list: [], bassed: [] };
  const key = (cs) => cs.map((c) => c.s * 100 + c.f).sort((a, b) => a - b).join(","), mine = key(cells);
  const tie = (n) => {
    const q = n.kind === "chord" && MENU.has(n.type) ? n.type : null;
    return { ...n, q, gen: q ? genCards(tuning, n.root, q).find((c) => key(c.cells) === mine) || null : null };
  };
  return { list: [r.first, ...r.also].map(tie), bassed: r.bassed };
}

// Link format of a chosen name: root and type (A.min7), with -over for a chord over a foreign bass note (C.major-over).
export const nameTok = (v) => { const i = v.indexOf("."); return noteTok(+v.slice(0, i)) + v.slice(i); };
export function nameIn(v) {
  const m = /^([A-G][bs]?)\.([A-Za-z0-9]+)(-over|-add)?$/.exec(v), r = m ? NOTE_IN(m[1]) : -1;
  return r >= 0 && TYPE_KEYS.includes(m[2]) ? `${r}.${m[2]}${m[3] || ""}` : undefined;
}
// Link format: frets low string to high, x for muted, dot-separated ("x.3.2.0.1.0"); the all-muted shape is the default.
export const emptyShape = (tuning) => Array.from({ length: tuning.strings }, () => null);
export const shapeTok = (shape) => [...shape].reverse().map((f) => (f === null ? "x" : String(f))).join(".");
export function shapeIn(v, tuning) {
  const a = String(v).split(".");
  if (a.length !== tuning.strings) return undefined;
  const fs = a.map((t) => (t === "x" ? null : /^\d{1,2}$/.test(t) && +t <= tuning.frets ? +t : undefined));
  return fs.includes(undefined) ? undefined : fs.reverse();
}

// The open-position list's check (Round 17), run by the build: a row that fails stops it, with the line and the reason. Each
// row needs a note name, one of the app's quality keys and a fret or x for every string, low E to high e, all within frets
// 0–4; its notes must spell its chord (every tone, or a 4-note chord without its perfect 5th; the root in the shape); and it must not repeat another row or a generated shape of its chord (any type, lowest copy or 12 up).
export function openProblems(tuning) {
  const out = [], seen = new Map(), keys = CH_QUALS.map(([k]) => k), gen = CH_TYPE_KEYS.filter((t) => t !== "open");
  const key = (cs) => cs.map((c) => c.s * 100 + c.f).sort((a, b) => a - b).join(",");
  OPEN_ROWS.forEach((o) => {
    const p = [];
    if (o.root < 0) p.push(`root "${o.rootTok}" is not a note name (C, F#, Bb …)`);
    if (!keys.includes(o.q)) p.push(`quality "${o.q}" is not one of ${keys.join(", ")}`);
    if (o.frets.length !== tuning.strings || o.frets.some((f) => Number.isNaN(f))) p.push(`frets need ${tuning.strings} entries, low E to high e, each x or a fret number`);
    else if (o.frets.some((f) => f !== null && f > 4)) p.push("a fret above 4 (open position is frets 0–4)");
    if (!p.length) {
      const { cells, pcs } = shapeInfo(tuning, o.frets);
      const ivs = chIvs(o.q), has = ivs.map((iv) => pcs.includes((o.root + iv) % 12));
      const spells = pcs.every((c) => ivs.includes((c - o.root + 12) % 12)) && has.every((h, k) => h || (ivs.length === 4 && ivs[k] === 7));
      if (!spells) p.push(`its notes ${pcs.map((c) => PLAIN[c]).join(" ")} don't spell ${chName(o.root, o.q)}`);
      else {
        const k = `${o.root}|${o.q}|${key(cells)}`;
        if (seen.has(k)) p.push(`same shape as line ${seen.get(k)}`);
        else seen.set(k, o.line);
        const g = chordCards(tuning, o.root, o.q, gen, true).find((c) => key(c.cells) === key(cells));
        if (g) p.push(`already generated (${g.mark}${g.k ? ", 12 up" : ""})`);
      }
    }
    if (p.length) out.push(`line ${o.line} (${o.text}): ${p.join("; ")}`);
  });
  return out;
}
