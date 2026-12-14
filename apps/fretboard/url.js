// FretViz · URL state: the parameter table, reading and writing.
import { same } from "../../core/util.js";
import { LETTERS, LETTER_PC } from "../../core/notes.js";
import { MODES, OTHER_SCALES } from "../../core/scales.js";
import { spellAt, normSpell } from "../../core/spelling.js";
import { QUAL_COMMON, QUAL_MORE, QUAL_T } from "../../core/chords.js";
import { NOTE_IN, noteTok, oneOf, intIn, listIn } from "../../core/link.js";
import { CH_QUALS, CH_TYPE_KEYS, CH_FRETS, chIvs, chTon } from "./chordshapes.js";
import { fretsIn } from "./guitar.js";
import { STANDARD } from "./tunings.js";
import { emptyShape, shapeTok, shapeIn } from "./identify.js";
import { PATH_DEFAULTS, pathStrOk } from "./pathlist.jsx";
import { parentPatch } from "./state.js";
import { OVER_TYPES } from "./over.js";

const STR_TOK = ["13", "24", "35", "46"];
const STR7_TOK = ["14", "25", "36"];
const STR3_TOK = ["15", "26"];
const ARP_KEYS = ["triad", ...QUAL_COMMON.map(([k]) => k).filter((k) => k !== "major" && k !== "minor"), ...QUAL_MORE.flatMap(([, qs]) => qs.map(([k]) => k))];
// [parameter, state part, field, default, encode, decode]. Part "lg" holds v0.41 parameters that are read but never written
// (Build A): old links open the matching view, and the link is rewritten in the new form.
const URL_FIELDS = [
  // Build A (E9 model): four tabs. The v0.41 pages neck, chords and atlas are read and mapped in queryToState. The structural
  // pass (v0.59): Scale · Chord · Chord finder · Harmony. The link keeps its words (decision 80; HANDOFF §3: the link format
  // keeps its old spelling): p=identify is Chord finder, cv=all is Chord · Arpeggio. p=modes (to v0.58) is read and opens
  // Harmony · Modes; cv=inkey (v0.42–v0.58) opens Harmony · Chords.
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
  // Numbers from (Chord · All positions, to v0.58) is cut (decision 76): read, never written.
  ["num", "lg", "diaLabel", "key", String, oneOf("key", "chord")],
  ["pos", "cfg", "pos", null, String, (v) => (v === "all" ? "all" : intIn(1, 5)(v))],
  ["str", "cfg", "strGroup", null, (v) => STR_TOK[v], (v) => (STR_TOK.includes(v) ? STR_TOK.indexOf(v) : undefined)],
  ["focus", "cfg", "focus", [], (v) => v.join("."), listIn(0, 11)],
  ["labels", "top", "labelMode", "degree", String, oneOf("degree", "name", "nns", "none")],
  // Highlight: Chord tones (to v0.60) became Over: Scale's chord (v0.61, items 46 and 48): notes=ct is read, never written, and
  // opens as over=ct (queryToState).
  ["notes", "lg", "isolate", false, () => "ct", (v) => (v === "ct" ? true : undefined)],
  // Over (v0.61; the Scale tab): the set (ct = Scale's chord, a Chord-tab quality or a scale key: pmaj, dorian, altered), its
  // root (only for a chosen set) and Numbers from (onum=over: the Over root). No over: None.
  ["over", "cfg", "over", null, String, oneOf("ct", ...OVER_TYPES)],
  ["oroot", "cfg", "overRoot", 0, (v) => noteTok(v), NOTE_IN],
  ["onum", "cfg", "overNum", "scale", String, oneOf("scale", "over")],
  ["other", "top", "ghost", false, () => "shown", (v) => (v === "shown" ? true : undefined)],
  // Dot color (v0.57–v0.62) is gone (v0.63, item 177): the dots are always CAGED, so dots=neutral is read, never written.
  ["dots", "lg", "dotColour", "caged", String, oneOf("caged", "neutral")],
  // Frets (Build C): the part of the neck the Scale and Chord tabs show (Neck size is per browser, not here). v0.60 (audit item
  // 100 a): a link with no Frets value opens the Frets that fit the screen, as a bare address does, so the default is null
  // ("fit"; main.jsx resolves it from the screen). The app leaves Frets out while it equals the writer's screen fit and writes
  // any other value, Full neck (0-21) included (TC 13 Dec, item 152 c; PR #47 first wrote every value): a laptop link at Full
  // neck fits a phone, and a phone link at its 7-fret window 0–6 opens a laptop at Full neck.
  ["range", "top", "range", null, String, fretsIn],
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
  ["behind", "lg", "behind", false, () => "shown", (v) => (v === "shown" ? true : undefined)],
  // The Modes tab's own Parent key (to v0.58): read, never written; Harmony · Modes reads the shared Key (decision 75), so a
  // Modes link's parent becomes the Key (queryToState).
  ["parent", "lg", "parent", 0, (v) => noteTok(v), NOTE_IN],
  // Harmony · Modes' own fields (Notes / Degrees, the finder, the rows opened): read, never written since Modes left the app
  // for now (v0.63, item 183; modes.jsx is kept out of the build, BACKLOG).
  ["mview", "lg", "mview", "notes", String, oneOf("notes", "numbers")],
  ["find", "lg", "lkRoot", "", (v) => noteTok(+v), (v) => { const n = NOTE_IN(v); return n < 0 ? undefined : String(n); }],
  ["findmode", "lg", "lkMode", "", (v) => String(+v + 1), (v) => { const n = intIn(1, 7)(v); return n === undefined ? undefined : String(n - 1); }],
  ["hit", "lg", "hit", null, (v) => String(v + 1), (v) => { const n = intIn(1, 7)(v); return n === undefined ? undefined : n - 1; }],
  ["open", "lg", "open", [], (v) => v.map((i) => i + 1).join("."), (v) => { const a = listIn(1, 7)(v); return a && a.map((i) => i - 1); }],
  // The scale cards (Round 11; under the Scale tab's neck in Build A) gave way to the path list in Build B: their Lay out by,
  // Window, Modes from, Copies and lit card are read but never written, like v0.41's Atlas mode, Show, Strings, Chord tones
  // and Neck map (lg). Card size stays: the Chord tab's voicing cards use it.
  ["atlas", "lg", "am", "scales", String, oneOf("scales", "chords", "identify")],
  ["ashow", "lg", "show", "scale", String, oneOf("scale", "pentatonic", "blues")],
  ["by", "lg", "by", "position", String, oneOf("position", "mode", "key")],
  ["apos", "lg", "apos", 2, String, intIn(1, 5)],
  ["from", "lg", "from", "root", String, oneOf("root", "parent")],
  ["astr", "lg", "str", null, (v) => STR_TOK[v], (v) => (STR_TOK.includes(v) ? STR_TOK.indexOf(v) : undefined)],
  ["copies", "lg", "up", false, () => "12", (v) => (v === "12" ? true : undefined)],
  ["tones", "lg", "ct", "larger", String, oneOf("larger", "same")],
  // Card size went with Build C's voicing list (Neck size took its place for the big neck): read, never written.
  ["size", "lg", "size", "standard", String, oneOf("standard", "large")],
  ["map", "lg", "map", null, (v) => (v ? "on" : "off"), (v) => ({ on: true, off: false })[v]],
  ["lit", "lg", "lit", null, String, (v) => (/^[A-Za-z0-9]{1,12}$/.test(v) ? v : undefined)],
  // Chord tab, Voicing: the list's filters (Type, Strings, Inversion), the voicing on the neck (a shape id: kind, strings,
  // inversion, u for its copy 12 up), Rows or Cards and the sort (Build C). The chord is the Chord tab's one Root and
  // Quality (croot, q, cmode above); v0.41's own Atlas chord (achord, aq) is read only. v0.43's card controls (Lay out by,
  // voicing types, Frets, Open strings, Max span, Copies) are read, never written: one voicing type becomes Type.
  ["achord", "lg", "croot", 0, (v) => noteTok(v), NOTE_IN],
  ["aq", "lg", "cq", "major", String, oneOf(...CH_QUALS.map(([k]) => k))],
  ["cby", "lg", "cby", "family", String, oneOf("family", "inversion", "strings", "position")],
  ["vt", "lg", "vt", null, (v) => (v.length ? v.join(".") : "none"), (v) => (v === "none" ? [] : ((a) => (a.every((t) => CH_TYPE_KEYS.includes(t)) && new Set(a).size === a.length ? CH_TYPE_KEYS.filter((t) => a.includes(t)) : undefined))(v.split(".")))],
  ["ctype", "at", "ctype", "all", String, oneOf("all", ...CH_TYPE_KEYS)],
  ["ainv", "at", "cinv", null, (v) => ["root", "1", "2", "3"][v], (v) => { const i = ["root", "1", "2", "3"].indexOf(v); return i < 0 ? undefined : i; }],
  ["frets", "lg", "cfrets", "any", String, oneOf(...CH_FRETS.map(([k]) => k).filter((k) => k !== "any"))],
  ["aset", "at", "cset", null, String, (v) => (/^[1-6]{3,6}$/.test(v) && [...v].every((d, i) => !i || d > v[i - 1]) ? v : undefined)],
  ["aopen", "lg", "copen", "allow", String, oneOf("none")],
  ["span", "lg", "cspan", 4, String, intIn(3, 6)],
  ["acopies", "lg", "cup", false, () => "12", (v) => (v === "12" ? true : undefined)],
  ["clit", "at", "clit", null, String, (v) => (/^[A-Za-z0-9]{1,12}$/.test(v) ? v : undefined)],
  ["cview", "at", "cview", "cards", String, oneOf("rows", "cards")],
  ["csort", "at", "csort", "lo", String, oneOf("kind", "name", "inv", "strs", "lo", "span", "form")],
  ["cdesc", "at", "cdesc", false, () => "1", (v) => (v === "1" ? true : undefined)],
  // Identify (Round 16): its own shape (frets low string to high, x muted: x.3.2.0.1.0) and the chosen name (root and
  // quality: A.min7); with no name the shape's first name is chosen. Standard tuning: the app's only tuning (TC, 25 Nov).
  ["ishape", "at", "ishape", emptyShape(STANDARD), shapeTok, (v) => shapeIn(v, STANDARD)],
  ["iname", "at", "iname", null, (v) => { const [r, q] = v.split("."); return noteTok(+r) + "." + q; }, (v) => {
    const m = /^([A-G][bs]?)\.([A-Za-z0-9]+)$/.exec(v), r = m ? NOTE_IN(m[1]) : -1;
    return r >= 0 && CH_QUALS.some(([k]) => k === m[2]) ? `${r}.${m[2]}` : undefined;
  }],
  // The Scale tab's list (Build B): Runs or Positions, the chosen path (lowest string, first fret, notes per string: 5-8-332)
  // and its step, the sort, the Runs filters and Rows or Cards. A window row is the board's Position (pos above).
  ["list", "at", "pl", "runs", String, oneOf("runs", "pos")],
  ["path", "at", "pid", null, String, (v) => (/^\d{1,2}-\d{1,2}-[1-9]{1,8}$/.test(v) ? v : undefined)],
  ["step", "at", "pstep", 0, (v) => String(v + 1), (v) => { const n = intIn(1, 24)(v); return n === undefined ? undefined : n - 1; }],
  ["sort", "at", "psort", "lo", String, oneOf("path", "strs", "nps", "lo", "span", "start", "pos")],
  ["desc", "at", "pdesc", false, () => "1", (v) => (v === "1" ? true : undefined)],
  // v0.50: Strings in string numbers (all, n3 = any three, 2-4, 5); Starts on and Set (pset) are gone.
  ["pstr", "at", "pstr", "all", String, (v) => (/^(all|n[1-6]|[1-6](-[1-6])?)$/.test(v) ? v : undefined)],
  ["oct", "at", "poct", 1, String, intIn(1, 2)],
  // v0.49: Span is exact (pspan=7: runs spanning 7 frets; was any or 5 for ≤ 5), Set the string set (the lowest string's place,
  // 0 = low E) and Octave up (copies=shown; hidden by default).
  ["pspan", "at", "pspan", "any", String, (v) => (v === "any" ? v : intIn(0, 21)(v))],
  ["octup", "at", "pcopy", "low", () => "shown", (v) => (v === "shown" ? "all" : undefined)],
  ["view", "at", "pview", "rows", String, oneOf("rows", "cards")],
];
const URL_DEFAULT = {
  top: { page: "scale", cshow: "voicing", hv: "chords", labelMode: "degree", ghost: false, more: false, range: null },
  cfg: { root: 0, tonality: "major", scope: "pentatonic", arp: "triad", pos: null, focus: [], keyRoot: 0, keyMode: "major", arpMode: "diatonic", diaLabel: "key", strGroup: null, mode: "ionian", keySpell: null,
    over: null, overRoot: 0, overNum: "scale" },
  ch: { deg: 0, strSet: 0, inv: 0, sev: false, strSet7: 0, inv7: 0, drop3: false, strSet3: 0, inv3: 0, harm: false },
  at: { ...PATH_DEFAULTS,
    ctype: "all", cinv: null, cset: null, clit: null, cview: "cards", csort: "lo", cdesc: false,
    ishape: emptyShape(STANDARD), iname: null },
  lg: { isolate: false, diaLabel: "key", parent: 0, behind: false, am: "scales", show: "scale", str: null, ct: "larger", map: null, croot: 0, cq: "major", by: "position", apos: 2, from: "root", up: false, lit: null,
    size: "standard", cby: "family", vt: null, cfrets: "any", copen: "allow", cspan: 4, cup: false,
    dotColour: "caged", mview: "notes", lkRoot: "", lkMode: "", hit: null, open: [] },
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
  // Over's root is written only for a chosen set, and Numbers from only while Over is on, so a link holds no Over field that
  // draws nothing.
  if (!st.cfg.over || st.cfg.over === "ct") q.delete("oroot");
  if (!st.cfg.over) q.delete("onum");
  // A Harmony view is always named, so the default can change (Intervals, decision 78) without moving an older link.
  if (st.top.page === "harmony" && !q.has("hv")) q.set("hv", st.top.hv);
  // More (Build A): the bar's More panel, open or not.
  if (st.top.more) q.set("more", "1");
  const t = q.toString();
  return t ? "?" + t : "";
}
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
  //   Atlas: Scales → Scale (its Show and Strings become the bar's); Chords → Chord, Voicing (its chord becomes the Chord
  //   tab's); Identify → Identify (Chord finder).  Modes → Harmony · Modes.
  // The structural pass (v0.59): Chord → In key → Harmony · Chords; Modes → Harmony · Modes, its Parent key as the shared Key
  // (C when the link names none, as the chart showed); since v0.63 Harmony · Chords (below). The rest of the link is read as it was.
  // Show: Chord is no longer a scale layer: the Scale tab keeps the default layer and the chord stays in croot, q, cmode.
  const raw = q.has("p") ? st.top.page : "neck";
  const arp = st.cfg.scope === "arpeggio";
  if (arp) st.cfg.scope = URL_DEFAULT.cfg.scope;
  if (raw === "neck") { st.top.page = arp ? "chord" : "scale"; if (arp) st.top.cshow = "all"; }
  else if (raw === "chords") { st.top.page = "harmony"; st.top.hv = "chords"; }
  else if (raw === "atlas") {
    const am = st.lg.am;
    if (am === "scales") { st.top.page = "scale"; st.cfg.scope = st.lg.show; st.cfg.strGroup = st.lg.str; }
    else if (am === "chords") {
      st.top.page = "chord"; st.top.cshow = "voicing";
      st.cfg = { ...st.cfg, root: st.lg.croot, arpMode: "quality", ...qualPatch(st.lg.cq, chTon(st.lg.cq)) };
    } else st.top.page = "identify";
  }
  if (raw === "chord" && st.top.cshow === "inkey") { st.top.page = "harmony"; st.top.hv = "chords"; }
  if (st.top.cshow === "inkey") st.top.cshow = URL_DEFAULT.top.cshow;
  if (raw === "modes") { st.top.page = "harmony"; st.top.hv = "modes"; st.cfg = parentPatch(st.cfg, st.lg.parent); }
  // v0.63 (item 183): Harmony · Modes is out for now; its links (p=modes to v0.58, hv=modes v0.59–v0.62) open Harmony · Chords
  // on the same Key (a v0.58 Modes link's Parent key, as above).
  if (st.top.hv === "modes") st.top.hv = "chords";
  st.cfg = normSpell(st.cfg);
  // A hand-edited link: a quality with a 3rd takes its own Major / Minor, as a click would.
  if (st.cfg.arp !== "triad" && QUAL_T[st.cfg.arp]) st.cfg.tonality = QUAL_T[st.cfg.arp];
  st.top.more = q.get("more") === "1";
  // Highlight: Chord tones (notes=ct, to v0.60) opens as Over: Scale's chord, unless the link names an Over (v0.61). While
  // Over is on, Highlight is off, so a picked degree (focus) in the same link is dropped, as the control drops it.
  if (st.lg.isolate && !q.has("over")) st.cfg.over = "ct";
  if (st.cfg.over) st.cfg.focus = [];
  if (!st.cfg.over) st.cfg.overNum = "scale";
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
