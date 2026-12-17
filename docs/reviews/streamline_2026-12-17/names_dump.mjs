// Streamline round (v0.65, item 211): the names the Chord finder gives, for check_names.py.
//   1. every shape of three or more strings at frets 0–7 whose fretted notes span four frets or fewer (a superset of the 104,802
//      playable shapes of the 16 Dec review): counts, and any without a name;
//   2. every set of 1 to 12 notes over every bass note (24,576): its first name, other names and names over a bass note.
//   3. with a SteelViz page as the third argument: the same sets through its engine (E9CF.identify), compared name by name.
// Usage: node names_dump.mjs <repo> <out.json> [<SteelViz site/index.html>]
import fs from "node:fs"; import path from "node:path"; import vm from "node:vm"; import { createRequire } from "node:module"; import { pathToFileURL } from "node:url";
const [repo, out, steel] = [path.resolve(process.argv[2]), process.argv[3], process.argv[4]];
const esbuild = createRequire(path.join(repo, "package.json"))("esbuild");
const r = await esbuild.build({ stdin: { contents: 'export { nameNotes } from "./core/naming.js"; export { readings } from "./apps/fretboard/identify.js"; export { STANDARD } from "./apps/fretboard/tunings.js"; export { CH_QUALS } from "./apps/fretboard/chordshapes.js";', resolveDir: repo, loader: "js" }, bundle: true, format: "esm", platform: "node", loader: { ".js": "jsx", ".csv": "text" }, write: false });
const { nameNotes, readings, STANDARD, CH_QUALS } = await import("data:text/javascript;base64," + Buffer.from(r.outputFiles[0].text).toString("base64"));
const OPEN = [64, 59, 55, 50, 45, 40];
// 1
let shapes = 0, unnamed = 0; const kinds = {}, seen = new Map();
for (let n = 0; n < 9 ** 6; n++) {
  let v = n; const f = []; for (let i = 0; i < 6; i++) { f.push((v % 9) - 1); v = Math.floor(v / 9); }
  const on = f.map((x, s) => (x < 0 ? null : OPEN[s] + x)).filter((x) => x !== null); if (on.length < 3) continue;
  const fr = f.filter((x) => x > 0); if (fr.length && Math.max(...fr) - Math.min(...fr) > 3) continue;
  shapes++; const k = [...new Set(on.map((m) => m % 12))].sort((a, b) => a - b).join() + "|" + (Math.min(...on) % 12);
  if (!seen.has(k)) seen.set(k, nameNotes(on).first);
  const a = seen.get(k); if (!a || !a.name) unnamed++; kinds[a.kind] = (kinds[a.kind] || 0) + 1;
}
// 2
const sets = [];
for (let mask = 1; mask < 4096; mask++) { const pcs = [...Array(12).keys()].filter((i) => (mask >> i) & 1);
  for (const b of pcs) { const a = nameNotes([36 + b, ...pcs.filter((p) => p !== b).map((p) => 60 + p)]);
    sets.push({ pcs, b, kind: a.first.kind, first: a.first.name, also: a.also.map((x) => x.name), bassed: a.bassed.map((x) => [x.bass, x.names]), notes: pcs.map((p) => a.first.note(p)), degs: a.first.toks.map((t) => [t.iv, t.label]), root: a.first.root }); } }
// The page's own path (identify.js readings) on the 54 grips is checked in check_streamline.py.
const menu = CH_QUALS.map(([k]) => k);
let parity = null;
if (steel) {
  const m = fs.readFileSync(steel, "utf8").match(/<script>\s*\/\* E9 Chord Finder engine[\s\S]*?<\/script>/), ctx = { module: { exports: {} } };
  vm.createContext(ctx); vm.runInContext(m[0].replace(/^<script>/, "").replace(/<\/script>$/, ""), ctx); const E = ctx.module.exports;
  const plain = (s) => s.replace(/♭/g, "b").replace(/♯/g, "#"), own = (n) => plain(n).replace("7sus4b9b13", "7susb9b13").replace("7sus4b9", "7susb9").replace("7sus4b13", "7b13sus").replace(/(maj)?(7|9|13)sus4/, (x, a, d) => (a ? x : d + "sus")).replace("m7b5", "ø7").replace("m9b5", "ø9");
  let diff = 0; const eg = [];
  for (const s of sets) {
    const a = nameNotes([36 + s.b, ...s.pcs.filter((p) => p !== s.b).map((p) => 60 + p)]), z = E.identify([36 + s.b, ...s.pcs.filter((p) => p !== s.b).map((p) => 60 + p)], "", null);
    const A = [a.first, ...a.also].map((x) => [x.root, own(x.sfx), x.name.includes("(no 3)"), x.name.includes("(no 5)")].join());
    const Z = z.filter((x) => !x.rootless).map((x) => [x.root, x.numbers || x.dyad || x.chord.id === "note" ? "" : x.qual.replace(/ \(no [35]\)/g, "").replace("add4", "add11"), x.name.includes("(no 3)"), x.name.includes("(no 5)")].join());
    const AB = a.bassed.map((x) => own(x.names.join("|"))).join(), ZB = z.filter((x) => x.rootless).map((x) => [x.name, x.second].filter(Boolean).join("|").replace(/add4/g, "add11")).join();
    if (A.join(";") !== Z.join(";") || AB !== ZB) { diff++; if (eg.length < 5) eg.push([a.first.name, A, Z, AB, ZB]); }
  }
  parity = { sets: sets.length, differences: diff, examples: eg };
}
fs.writeFileSync(out, JSON.stringify({ shapes, unnamed, kinds, distinct: seen.size, sets, menu, parity }));
console.log(JSON.stringify({ shapes, unnamed, kinds, distinct: seen.size, sets: sets.length, parity }));
