// FretViz · URL state: the parameter table, reading and writing.
import { same } from "../../core/util.js";
import { LETTERS, LETTER_PC } from "../../core/notes.js";
import { MODES, OTHER_SCALES } from "../../core/scales.js";
import { spellAt, normSpell } from "../../core/spelling.js";
import { QUAL_COMMON, QUAL_MORE, QUAL_T } from "../../core/chords.js";
import { NOTE_IN, noteTok, oneOf, intIn, listIn } from "../../core/link.js";
import { CH_QUALS, CH_TYPE_KEYS, chIvs, chTon } from "./chordshapes.js";
import { STANDARD } from "./tunings.js";
import { emptyShape, shapeTok, shapeIn, nameTok, nameIn } from "./identify.js";
import { PATH_DEFAULTS, pathStrOk } from "./pathlist.jsx";
import { parentPatch } from "./state.js";

const STR_TOK = ["13", "24", "35", "46"];
const STR7_TOK = ["14", "25", "36"];
const STR3_TOK = ["15", "26"];
const ARP_KEYS = ["triad", ...QUAL_COMMON.map(([k]) => k).filter((k) => k !== "major" && k !== "minor"), ...QUAL_MORE.flatMap(([, qs]) => qs.map(([k]) => k))];
// [parameter, state part, field, default, encode, decode]. Part "lg" holds older parameters that still decide what a link opens:
// read, never written, so the link is rewritten in the new form. A parameter that names nothing any more is left out of the table
// and so read past: more and dots (to v0.63); since the streamline round (v0.65) range (Frets), str and astr (the Strings dimmer),
// over, oroot, onum and notes (Over), other (Show all notes is in Settings, per browser), octup and copies (copies 12 frets up),
// view, cview, csort and cdesc (Rows and Cards), num (Numbers from), and labels=nns (reads as Numbers).
const URL_FIELDS = [
  // Build A (E9 model): four tabs. The v0.41 pages neck, chords and atlas are read and mapped in queryToState. The structural
  // pass (v0.59): Scale · Chord · Chord finder · Harmony. The link keeps its words (decision 80; HANDOFF §3: the link format
  // keeps its old spelling): p=identify is Chord finder, cv=all is Chord · Arpeggio. p=modes (to v0.58) is read and opens
  // Harmony (Modes to v0.62, Chords since v0.63, item 183); cv=inkey (v0.42–v0.58) opens Harmony · Chords.
  ["p", "top", "page", "scale", String, oneOf("scale", "chord", "identify", "harmony", "modes", "neck", "chords", "atlas")],
  // Chord tab: Voicing | Arpeggio (all). inkey is read only (above).
  ["cv", "top", "cshow", "voicing", String, oneOf("voicing", "all", "inkey")],
  // Harmony tab (v0.59): its view. Written on every Harmony view (stateToQuery), never left to the default. v0.63 (item 183):
  // Modes is out for now, so hv=modes (v0.59–v0.62) is read and opens Chords (queryToState).
  ["hv", "top", "hv", "chords", String, oneOf("chords", "modes")],
  ["key", "cfg", "keyRoot", 0, null, NOTE_IN],
  ["mode", "cfg", "keyMode", "major", String, oneOf("major", "minor")],
  ["show", "cfg", "scope", "pentatonic", String, oneOf("arpeggio", "pentatonic", "blended", "blues", "scale")],
  ["chord", "cfg", "arpMode", "diatonic", (v) => (v === "quality" ? "any" : "inkey"), (v) => ({ any: "quality", inkey: "diatonic" })[v]],
  ["q", "cfg", "arp", "triad", String, oneOf(...ARP_KEYS)],
  ["croot", "cfg", "root", 0, (v) => noteTok(v), NOTE_IN],
  ["cmode", "cfg", "tonality", "major", String, oneOf("major", "minor")],
  ["scale", "cfg", "mode", "ionian", String, oneOf(...MODES.map(([k]) => k), ...OTHER_SCALES.map(([k]) => k))],
  ["pos", "cfg", "pos", null, String, (v) => (v === "all" ? "all" : intIn(1, 5)(v))],
  ["focus", "cfg", "focus", [], (v) => v.join("."), listIn(0, 11)],
  ["labels", "top", "labelMode", "degree", String, oneOf("degree", "name", "none")],
  ["deg", "ch", "deg", 0, (v) => String(v + 1), (v) => { const n = intIn(1, 7)(v); return n === undefined ? undefined : n - 1; }],
  ["set", "ch", "strSet", 0, (v) => STR_TOK[v], (v) => (STR_TOK.includes(v) ? STR_TOK.indexOf(v) : undefined)],
  ["inv", "ch", "inv", 0, String, intIn(0, 2)],
  ["chords", "ch", "sev", false, () => "7", (v) => (v === "7" ? true : undefined)],
  ["set7", "ch", "strSet7", 0, (v) => STR7_TOK[v], (v) => (STR7_TOK.includes(v) ? STR7_TOK.indexOf(v) : undefined)],
  ["inv7", "ch", "inv7", 0, String, intIn(0, 3)],
  ["drop", "ch", "drop3", false, () => "3", (v) => (v === "3" ? true : undefined)],
  ["set3", "ch", "strSet3", 0, (v) => STR3_TOK[v], (v) => (STR3_TOK.includes(v) ? STR3_TOK.indexOf(v) : undefined)],
  ["inv3", "ch", "inv3", 0, String, intIn(0, 3)],
  ["minor", "ch", "harm", false, () => "harmonic", (v) => (v === "harmonic" ? true : undefined)],
  // The Modes tab's own Parent key (to v0.58): read, never written; it becomes the shared Key (decision 75; queryToState).
  // Harmony · Modes' own fields (v0.42–v0.62: mview, find, findmode, hit, open) are read past, since Modes left the build (v0.63).
  ["parent", "lg", "parent", 0, (v) => noteTok(v), NOTE_IN],
  // v0.41's Atlas: its mode and Show decide the tab; everything else it held is read past.
  ["atlas", "lg", "am", "scales", String, oneOf("scales", "chords", "identify")],
  ["ashow", "lg", "show", "scale", String, oneOf("scale", "pentatonic", "blues")],
  // Chord tab, Voicing: the list's filters (Type, Strings, Inversion) and the voicing on the neck (a shape id: kind, strings,
  // inversion, u for its copy 12 up). The chord is the Chord tab's one Root and Type (croot, q, cmode above); v0.41's own Atlas chord
  // (achord, aq) is read only, and v0.43's voicing types (vt): one type becomes Type.
  ["achord", "lg", "croot", 0, (v) => noteTok(v), NOTE_IN],
  ["aq", "lg", "cq", "major", String, oneOf(...CH_QUALS.map(([k]) => k))],
  ["vt", "lg", "vt", null, (v) => (v.length ? v.join(".") : "none"), (v) => (v === "none" ? [] : ((a) => (a.every((t) => CH_TYPE_KEYS.includes(t)) && new Set(a).size === a.length ? CH_TYPE_KEYS.filter((t) => a.includes(t)) : undefined))(v.split(".")))],
  ["ctype", "at", "ctype", "all", String, oneOf("all", ...CH_TYPE_KEYS)],
  ["ainv", "at", "cinv", null, (v) => ["root", "1", "2", "3"][v], (v) => { const i = ["root", "1", "2", "3"].indexOf(v); return i < 0 ? undefined : i; }],
  ["aset", "at", "cset", null, String, (v) => (/^[1-6]{3,6}$/.test(v) && [...v].every((d, i) => !i || d > v[i - 1]) ? v : undefined)],
  ["clit", "at", "clit", null, String, (v) => (/^[A-Za-z0-9]{1,12}$/.test(v) ? v : undefined)],
  // Chord finder (Round 16): its own shape (frets low string to high, x muted: x.3.2.0.1.0) and the chosen name (root and
  // type: A.min7, C.major-over; identify.js); with no name the shape's first name is chosen. Standard tuning: the app's only tuning (TC, 25 Nov).
  ["ishape", "at", "ishape", emptyShape(STANDARD), shapeTok, (v) => shapeIn(v, STANDARD)],
  ["iname", "at", "iname", null, nameTok, nameIn],
  // The Scale tab's list (Build B): Positions (the default since v0.65, item 218) or Runs, the chosen path (lowest string, first
  // fret, notes per string: 5-8-332) and its step, the Runs sort and filters. A position row is the board's Position (pos above).
  ["list", "at", "pl", "pos", String, oneOf("runs", "pos")],
  ["path", "at", "pid", null, String, (v) => (/^\d{1,2}-\d{1,2}-[1-9]{1,8}$/.test(v) ? v : undefined)],
  ["step", "at", "pstep", 0, (v) => String(v + 1), (v) => { const n = intIn(1, 24)(v); return n === undefined ? undefined : n - 1; }],
  ["sort", "at", "psort", "lo", String, oneOf("path", "strs", "nps", "lo", "span", "start", "pos")],
  ["desc", "at", "pdesc", false, () => "1", (v) => (v === "1" ? true : undefined)],
  // v0.50: Strings in string numbers (all, n3 = any three, 2-4, 5).
  ["pstr", "at", "pstr", "all", String, (v) => (/^(all|n[1-6]|[1-6](-[1-6])?)$/.test(v) ? v : undefined)],
  ["oct", "at", "poct", 1, String, intIn(1, 2)],
  // v0.49: Span is exact (pspan=7: runs spanning 7 frets).
  ["pspan", "at", "pspan", "any", String, (v) => (v === "any" ? v : intIn(0, 21)(v))],
];
const URL_DEFAULT = {
  top: { page: "scale", cshow: "voicing", hv: "chords", labelMode: "degree" },
  cfg: { root: 0, tonality: "major", scope: "pentatonic", arp: "triad", pos: null, focus: [], keyRoot: 0, keyMode: "major", arpMode: "diatonic", mode: "ionian", keySpell: null },
  ch: { deg: 0, strSet: 0, inv: 0, sev: false, strSet7: 0, inv7: 0, drop3: false, strSet3: 0, inv3: 0, harm: false },
  at: { ...PATH_DEFAULTS, ctype: "all", cinv: null, cset: null, clit: null, ishape: emptyShape(STANDARD), iname: null },
  lg: { parent: 0, am: "scales", show: "scale", croot: 0, cq: "major", vt: null },
};
// The Chord tab's quality as one key: the triads by their 3rd, else the Any chord quality.
export const chordQ = (c) => (c.arp === "triad" ? c.tonality : c.arp);
// A quality as the chord state holds it (the Neck's Any chord rule): a triad by its 3rd, a quality with a 3rd takes its own.
export const qualPatch = (q, ton) => (q === "major" || q === "minor" ? { arp: "triad", tonality: q } : { arp: q, tonality: QUAL_T[q] || ton });
export function stateToQuery(st) {
  const q = new URLSearchParams();
  URL_FIELDS.forEach(([k, part, f, d, enc]) => {
    if (part === "lg") return;
    const v = st[part][f];
    if (!same(v, d) || (k === "key" && st.cfg.keySpell)) q.set(k, enc ? enc(v) : st.cfg.keySpell ? spellAt(LETTERS.indexOf(st.cfg.keySpell), v).replace("#", "s") : noteTok(v, st.cfg.keyMode));
  });
  // A Harmony view is always named, so the default can change (Intervals, decision 78) without moving an older link.
  if (st.top.page === "harmony" && !q.has("hv")) q.set("hv", st.top.hv);
  const t = q.toString();
  return t ? "?" + t : "";
}
// A 3-notes-per-string pattern's id: three notes on each of the six strings.
const is3nps = (id) => /-3{6}$/.test(id);
export function queryToState(search) {
  const q = new URLSearchParams(search);
  const st = { top: { ...URL_DEFAULT.top }, cfg: { ...URL_DEFAULT.cfg }, ch: { ...URL_DEFAULT.ch }, at: { ...URL_DEFAULT.at }, lg: { ...URL_DEFAULT.lg } };
  URL_FIELDS.forEach(([k, part, f, d, , dec]) => {
    if (!q.has(k)) return;
    const v = dec(q.get(k));
    if (v !== undefined && !(typeof v === "number" && v < 0)) st[part][f] = v;
  });
  // A key written with another letter than the standard name (key=Gb, key=Cb, key=Ds) carries that letter while it costs
  // no more accidentals than the automatic one (Round 9). Any letter with one accidental at most is read.
  const kt = /^([A-G])(b|s)?$/.exec(q.get("key") || "");
  if (kt) {
    const pc = (LETTER_PC[LETTERS.indexOf(kt[1])] + (kt[2] === "b" ? 11 : kt[2] === "s" ? 1 : 0)) % 12;
    st.cfg = normSpell({ ...st.cfg, keyRoot: pc, keySpell: kt[1] });
  }
  // v0.41 links (Build A): each page opens the tab that now holds it. The key letter above was settled as v0.41 settled it
  // (under the Neck's layer); it is checked again for the layer the tab now shows, so the rewritten link opens the same.
  //   Neck: Show: Chord → Chord, All positions; any other Show → Scale.  Chords → Chord, In key.
  //   Atlas: Scales → Scale (its Show becomes the bar's); Chords → Chord, Voicing (its chord becomes the Chord
  //   tab's); Identify → Identify (Chord finder).  Modes → Harmony (Chords since v0.63).
  // The structural pass (v0.59): Chord → In key → Harmony · Chords; Modes → Harmony, its Parent key as the shared Key
  // (C when the link names none, as the chart showed). The rest of the link is read as it was.
  // Show: Chord is no longer a scale layer: the Scale tab keeps the default layer and the chord stays in croot, q, cmode.
  const raw = q.has("p") ? st.top.page : "neck";
  const arp = st.cfg.scope === "arpeggio";
  if (arp) st.cfg.scope = URL_DEFAULT.cfg.scope;
  if (raw === "neck") { st.top.page = arp ? "chord" : "scale"; if (arp) st.top.cshow = "all"; }
  else if (raw === "chords") { st.top.page = "harmony"; st.top.hv = "chords"; }
  else if (raw === "atlas") {
    const am = st.lg.am;
    if (am === "scales") { st.top.page = "scale"; st.cfg.scope = st.lg.show; }
    else if (am === "chords") {
      st.top.page = "chord"; st.top.cshow = "voicing";
      st.cfg = { ...st.cfg, root: st.lg.croot, arpMode: "quality", ...qualPatch(st.lg.cq, chTon(st.lg.cq)) };
    } else st.top.page = "identify";
  }
  if (raw === "chord" && st.top.cshow === "inkey") { st.top.page = "harmony"; st.top.hv = "chords"; }
  if (st.top.cshow === "inkey") st.top.cshow = URL_DEFAULT.top.cshow;
  if (raw === "modes") { st.top.page = "harmony"; st.cfg = parentPatch(st.cfg, st.lg.parent); }
  // Harmony is Chords alone since v0.63 (item 183): Modes links (p=modes, hv=modes) open Chords on the Key they name.
  if (st.top.page === "harmony") st.top.hv = "chords";
  st.cfg = normSpell(st.cfg);
  // A hand-edited link: a quality with a 3rd takes its own Major / Minor, as a click would.
  if (st.cfg.arp !== "triad" && QUAL_T[st.cfg.arp]) st.cfg.tonality = QUAL_T[st.cfg.arp];
  // The list (v0.65, item 218: Positions is the default). Links to v0.64 left list out when it was Runs, so one that names a run or
  // a run filter opens Runs; a 3-per-string path is a position.
  if (!q.has("list") && ((st.at.pid && !is3nps(st.at.pid)) || ["oct", "pstr", "pspan"].some((k) => q.has(k)))) st.at.pl = "runs";
  // A chosen path takes Position's place (Build B), so a hand-edited link with both keeps the path; the Strings filter
  // keeps only the string counts its Octaves can have, as the control does.
  if (st.at.pid) st.cfg.pos = null;
  if (!pathStrOk(st.at.poct, st.at.pstr, STANDARD.strings)) st.at.pstr = "all";
  // v0.43's voicing types (Build C): a link with one type opens on that Type; several or none open on All.
  if (!q.has("ctype") && st.lg.vt && st.lg.vt.length === 1) st.at.ctype = st.lg.vt[0];
  // A 3-note chord has no 3rd inversion; the control drops it, so a hand-edited link does too.
  if (st.at.cinv === 3 && chIvs(chordQ(st.cfg)).length === 3) st.at.cinv = null;
  return st;
}
export const URL_INIT = typeof location !== "undefined" ? queryToState(location.search) : queryToState("");
