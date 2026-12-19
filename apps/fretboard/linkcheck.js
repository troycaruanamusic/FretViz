// FretViz · the link-redirect check (structural pass, v0.59). Links written by v0.41 to v0.64 must open where their view now lives;
// values that name nothing any more (the streamline round, v0.65) are read past. Run by the build's data check (build.mjs): any problem
// fails the build. Each row: [a link as an older version wrote it, the version, the place it must open, fields that must hold].
// A place is the tab and, on Chord and Harmony, the view, in the app's names. Fields are read from the state url.js gives.
import { queryToState, stateToQuery } from "./url.js";

const TAB = { scale: "Scale", chord: "Chord", identify: "Chord finder", harmony: "Harmony" };
const CHORD_VIEW = { voicing: "Voicing", all: "Arpeggio" };
const HARMONY_VIEW = { chords: "Chords" };
export const placeOfState = (st) => (TAB[st.top.page] || "?" + st.top.page) + (st.top.page === "chord" ? " · " + CHORD_VIEW[st.top.cshow] : st.top.page === "harmony" ? " · " + HARMONY_VIEW[st.top.hv] : "");

export const LINKS = [
  ["", "every version (bare address)", "Scale", {}],
  ["?p=neck", "v0.41", "Scale", {}],
  ["?key=G&show=blues", "v0.41 (no page: the Neck)", "Scale", { "cfg.keyRoot": 7, "cfg.scope": "blues" }],
  ["?p=neck&show=arpeggio&chord=any&croot=G&q=dom7", "v0.41", "Chord · Arpeggio", { "cfg.root": 7, "cfg.arp": "dom7" }],
  ["?p=chords&key=G&deg=5", "v0.41", "Harmony · Chords", { "cfg.keyRoot": 7, "ch.deg": 4 }],
  ["?p=atlas&atlas=scales&ashow=blues", "v0.41", "Scale", { "cfg.scope": "blues" }],
  ["?p=atlas&atlas=chords&achord=A&aq=min7", "v0.41", "Chord · Voicing", { "cfg.root": 9, "cfg.arp": "min7" }],
  ["?p=atlas&atlas=identify", "v0.41", "Chord finder", {}],
  // v0.63 (item 183): Harmony · Modes is out for now; Modes links open Harmony · Chords on the Key they name (the parent).
  ["?p=modes", "v0.41–v0.58", "Harmony · Chords", { "cfg.keyRoot": 0, "cfg.keyMode": "major" }],
  ["?p=modes&parent=Eb&mview=numbers", "v0.41–v0.58", "Harmony · Chords", { "cfg.keyRoot": 3, "cfg.keyMode": "major" }],
  ["?p=modes&key=A&mode=minor&find=E&findmode=3&hit=3", "v0.42–v0.58 (finder: E Phrygian, parent C)", "Harmony · Chords", { "cfg.keyRoot": 0, "cfg.keyMode": "major" }],
  ["?p=modes&parent=D&show=scale&scale=dorian&key=E&mode=minor", "v0.42–v0.58 (Scale on a mode)", "Harmony · Chords", { "cfg.keyRoot": 2, "cfg.keyMode": "major", "cfg.mode": "ionian" }],
  ["?p=chord&cv=inkey", "v0.42–v0.58", "Harmony · Chords", {}],
  ["?p=chord&cv=inkey&key=D&mode=minor&chords=7&minor=harmonic&deg=5&labels=nns", "v0.46–v0.58", "Harmony · Chords", { "cfg.keyRoot": 2, "cfg.keyMode": "minor", "ch.sev": true, "ch.harm": true, "ch.deg": 4, "top.labelMode": "degree" }],
  ["?p=chord&cv=inkey&chords=7&drop=3&set3=26&inv3=2", "v0.48–v0.58 (drop 3)", "Harmony · Chords", { "ch.drop3": true, "ch.strSet3": 1, "ch.inv3": 2 }],
  ["?p=chord", "v0.42–v0.58", "Chord · Voicing", {}],
  ["?p=chord&cv=all", "v0.42–v0.58 (All positions, Pick by: Degree in key)", "Chord · Arpeggio", { "cfg.root": 0, "cfg.arp": "triad" }],
  ["?p=chord&cv=all&num=chord&key=G", "v0.42–v0.58 (Numbers from: Chord; the chord is croot, C, as v0.58 drew it)", "Chord · Arpeggio", { "cfg.root": 0, "cfg.keyRoot": 7 }],
  ["?p=chord&cv=all&chord=any&croot=E&q=min7&pos=2", "v0.42–v0.58", "Chord · Arpeggio", { "cfg.root": 4, "cfg.arp": "min7", "cfg.pos": 2 }],
  ["?p=identify&ishape=x.3.2.0.1.0", "v0.42–v0.58 (Identify)", "Chord finder", { "at.ishape": [0, 1, 0, 2, 3, null] }],
  ["?p=scale&more=1", "v0.57 (the Filter sheet open; its filters are in View since v0.64)", "Scale", {}],
  ["?key=G&str=24&focus=0.4&other=shown", "v0.57–v0.64 (Strings and Other notes are gone; the picked notes stay)", "Scale", { "cfg.focus": [0, 4] }],
  ["?p=harmony&hv=modes&key=G", "v0.59–v0.62", "Harmony · Chords", { "cfg.keyRoot": 7 }],
  ["?p=harmony&hv=modes&key=D&mode=minor&mview=numbers&hit=2&open=1.4", "v0.59–v0.62 (Modes' own fields)", "Harmony · Chords", { "cfg.keyRoot": 2, "cfg.keyMode": "minor" }],
  ["?p=harmony", "v0.59 (no view named)", "Harmony · Chords", {}],
  // v0.65 (item 210): Frets is gone; whatever it held, the link opens its position, run or voicing on the whole neck.
  ["?key=G&show=scale&range=0-21", "v0.60–v0.64 (Full neck)", "Scale", { "cfg.keyRoot": 7 }],
  ["?key=G&range=w7-5&pos=2", "v0.50–v0.64 (a window)", "Scale", { "cfg.pos": 2, "at.pl": "pos" }],
  ["?p=chord&cv=voicing&clit=cEu&range=w5-0", "v0.50–v0.64 (a voicing outside its Frets)", "Chord · Voicing", { "at.clit": "cEu" }],
  // v0.65 (item 218): Positions is the default list. Links to v0.64 left Runs out, so one with a run or a run filter opens Runs.
  ["?key=G&path=4-10-123&range=w7-0", "v0.50–v0.64 (a run)", "Scale", { "at.pid": "4-10-123", "at.pl": "runs" }],
  ["?key=G&oct=2&pstr=6", "v0.50–v0.64 (run filters)", "Scale", { "at.pl": "runs", "at.poct": 2, "at.pstr": "all" }],
  ["?key=C&show=scale&path=5-1-333333", "v0.45–v0.64 (a 3-per-string pattern)", "Scale", { "at.pid": "5-1-333333", "at.pl": "pos" }],
  ["?key=G&list=pos&view=cards&octup=shown&pos=4", "v0.49–v0.64 (Positions as Cards, Octave up)", "Scale", { "at.pl": "pos", "cfg.pos": 4 }],
  ["?key=G&list=runs", "v0.65", "Scale", { "at.pl": "runs" }],
  ["?p=chord&croot=A&q=min7&chord=any&cview=rows&csort=span&cdesc=1", "v0.44–v0.64 (voicings as sorted Rows)", "Chord · Voicing", { "cfg.root": 9, "cfg.arp": "min7" }],
  // v0.65 (item 209): Over is gone (notes=ct was Highlight: Chord tones to v0.60).
  ["?key=E&show=scale&notes=ct", "v0.57–v0.60 (Highlight: Chord tones)", "Scale", { "cfg.keyRoot": 4, "cfg.scope": "scale" }],
  ["?key=E&over=pmaj&oroot=A&onum=over", "v0.61–v0.64 (Over)", "Scale", { "cfg.keyRoot": 4, "cfg.scope": "pentatonic" }],
  // v0.65 (item 211): a chosen name in the Chord finder, of any type.
  ["?p=identify&ishape=x.3.2.2.1.0&iname=C.add13", "v0.42–v0.64 (C6 chosen)", "Chord finder", { "at.iname": "0.add13" }],
  ["?p=identify&ishape=x.x.0.0.1.0&iname=D.9sus4", "v0.65 (a type outside the Chord tab's 19)", "Chord finder", { "at.iname": "2.9sus4" }],
  // v0.63 (item 177): Dot color is gone; dots=neutral (v0.57–v0.62) opens as CAGED and is not written again.
  ["?key=G&dots=neutral", "v0.57–v0.62 (Dot color: Neutral)", "Scale", { "cfg.keyRoot": 7 }],
  ["?key=G&pos=all&dots=neutral&labels=name", "v0.57–v0.62 (Neutral, All)", "Scale", { "cfg.pos": "all", "top.labelMode": "name" }],
  ["?p=chord&cv=all&croot=D&q=min7&dots=caged", "v0.57–v0.62 (Dot color: CAGED, written by hand)", "Chord · Arpeggio", { "cfg.root": 2, "cfg.arp": "min7" }],
];

const get = (st, path) => path.split(".").reduce((o, k) => (o == null ? o : o[k]), st);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// One line per problem, empty when every link opens where it should and its rewritten form reads back the same.
export function linkProblems() {
  const p = [];
  for (const [q, ver, place, fields] of LINKS) {
    const st = queryToState(q);
    if (placeOfState(st) !== place) p.push(`linkcheck: ${q || "(bare)"} (${ver}) opens ${placeOfState(st)}, not ${place}`);
    for (const [k, v] of Object.entries(fields)) if (!same(get(st, k), v)) p.push(`linkcheck: ${q} (${ver}): ${k} is ${JSON.stringify(get(st, k))}, not ${JSON.stringify(v)}`);
    // The link the app writes for it reads back to the same view and writes the same link again.
    const w = stateToQuery(st), st2 = queryToState(w);
    if (placeOfState(st2) !== place || stateToQuery(st2) !== w) p.push(`linkcheck: ${q} rewritten as ${w} does not read back the same`);
    if (/[?&](p=modes|cv=inkey|p=chords|num=|parent=|notes=|dots=|hv=modes|mview=|find=|findmode=|hit=|open=|more=|range=|str=|astr=|over=|oroot=|onum=|other=|octup=|view=|cview=|csort=|cdesc=|labels=nns)/.test(w)) p.push(`linkcheck: ${q} is rewritten as ${w}, which still holds an old word`);
  }
  return p;
}
