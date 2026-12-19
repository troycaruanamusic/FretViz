// FretViz · the guitar neck: fret markers, column widths and string-set names. Strings, open pitches, labels,
// gauges and the fret count are the tuning's (tunings.js).
export const MARKERS = {3:1,5:1,7:1,9:1,12:2,15:1,17:1,19:1,21:1};
// Column widths at full size: the open column, then frets 1 to the last tapering 60 → 34 px, so a 30 px dot fits every fret.
// Each column is minmax(w px, w fr): the neck fills the width when that fits and scrolls at full size below it (RS-01).
const COL_CACHE = new Map();
export function colPx(frets) {
  if (!COL_CACHE.has(frets)) COL_CACHE.set(frets, [64, ...Array.from({ length: frets }, (_, i) => Math.round(60 * Math.pow(34 / 60, i / (frets - 1))))]);
  return COL_CACHE.get(frets);
}
// Neck size (Build C, E9 model; TC 25 Nov: the v0.43 neck, and about 15 % either side, kept per browser like Theme).
// String row height, note tile (chord tones and the shape's notes), small tile (other scale notes, open squares), the In key
// ladder's outlined shapes, label size, string-label column, inlay dot, the × at the nut, column scale.
// v0.57 (TC 30 Nov, HANDOFF §4 item 29 a): five sizes. v0.50–v0.56's XS, S, M and L are now S, M, L and XL at the same
// sizes (L is the v0.43 neck), and a new XS is about 15 % under the old XS, with 10 px labels: the one size under the 11 px
// floor (BR-05), as asked.
export const NECK_SIZES = [["XS", "Extra small"], ["S", "Small"], ["M", "Medium"], ["L", "Large"], ["XL", "Extra large"]];
export const NECK = {
  XS: { cellH: 28, tile: 20, small: 16, ladder: 16, font: 10, labW: 19, inlay: 7, mute: 10, k: 0.61 },
  S: { cellH: 33, tile: 23, small: 18, ladder: 19, font: 11, labW: 22, inlay: 8, mute: 11, k: 0.72 },
  M: { cellH: 39, tile: 26, small: 20, ladder: 22, font: 11, labW: 26, inlay: 9, mute: 13, k: 0.85 },
  L: { cellH: 46, tile: 30, small: 24, ladder: 26, font: 11, labW: 30, inlay: 11, mute: 15, k: 1 },
  XL: { cellH: 53, tile: 34, small: 28, ladder: 30, font: 12, labW: 34, inlay: 13, mute: 17, k: 1.15 },
};
export const neckOf = (size) => NECK[size] || NECK.L;
// A marker's label (design build, 13 Dec; family spec 7.2, audit item 98 as the 12 Dec mock-up drew it): half the marker's side,
// 600 Condensed: S 12, M 13, L 15, XL 17 px; XS keeps its 10 px (TC 30 Nov).
export const labelPx = (g) => (g.font <= 10 ? g.font : Math.round(g.tile / 2));
// Kept per browser, not in the link (as Theme, Round 15). v0.57 stores the new names under a new key; a size stored by
// v0.50–v0.56 under the old key is read one step up (XS → S, S → M, M → L, L → XL), so it keeps its look, and moved over.
const SIZE_KEY = "ft:neck";
const OLD_SIZE_KEY = "ft:necksize";
const OLD_TO_NEW = { XS: "S", S: "M", M: "L", L: "XL" };
// null until a size is picked (v0.51): until then the size follows the screen at load (firstView).
export function storedNeckSize() {
  try {
    const ls = window.localStorage, v = ls.getItem(SIZE_KEY);
    if (NECK[v]) return v;
    const o = OLD_TO_NEW[ls.getItem(OLD_SIZE_KEY)];
    if (!o) return null;
    ls.setItem(SIZE_KEY, o); ls.removeItem(OLD_SIZE_KEY);
    return o;
  } catch (e) { return null; }
}
export function saveNeckSize(v) { try { window.localStorage.setItem(SIZE_KEY, v); } catch (e) { /* storage unavailable */ } }
// The grid columns of a neck: the string-label column, then the open column and every fret. The neck is always the whole 21 frets
// (v0.65, item 210, TC 16 Dec; Frets, with its 0–15 and 5- and 7-fret windows, zoomed it from v0.44 to v0.64): it fills the width
// where that fits, else it swipes sideways and centers what is chosen.
const colsAt = (tuning, g) => colPx(tuning.frets).map((n) => (g.k === 1 ? n : Math.round(n * g.k)));
export const neckCols = (tuning, g) => `${g.labW}px ${colsAt(tuning, g).map((w) => `minmax(${w}px, ${w}fr)`).join(" ")}`;
// The least width of a neck, the string-label column included; the page adds 32 px and the neck 24 px.
export const NECK_PAD = 32 + 24;
export const neckMinWidth = (tuning, g) => g.labW + colsAt(tuning, g).reduce((a, w) => a + w, 0);
// First run (v0.51, review §6.3; v0.65 without Frets): Neck size from the screen until one is picked in Settings. vw: the page
// width without a desktop scroll bar; vh: the window height; ww: the window's own width (the 1,600 px rule reads it, as a desktop
// scroll bar must not move a 1,600 px window under it).
//   Upright phone (under 700 px wide, taller than wide): M; about seven frets show and the neck swipes.
//   Phone on its side (under 500 px tall): S; the six strings and fret numbers then fit the height.
//   A room's screen (v0.60, audit item 95 b): 1,600 px wide or more, XL, the largest labels the app draws (17 px).
//   Anything else (tablet, laptop): the largest of L, M and S that shows the whole neck; else M.
export const SHORT_H = 500;
export const WIDE_W = 1600;
export function firstView(tuning, vw, vh, ww = vw) {
  if (vw < 700 && vh >= vw) return { size: "M", kind: "upright phone" };
  if (vh < SHORT_H) return { size: "S", kind: "phone on its side" };
  const fits = (size) => NECK_PAD + neckMinWidth(tuning, NECK[size]) <= vw;
  if (ww >= WIDE_W && fits("XL")) return { size: "XL", kind: "room screen" };
  return { size: ["L", "M", "S"].find(fits) || "M", kind: "wide screen" };
}
// The screen at load: a desktop scroll bar (up to 17 px) is kept free where the pointer is a mouse.
export function screenView(tuning) {
  try {
    const fine = window.matchMedia("(pointer: fine)").matches;
    return firstView(tuning, document.documentElement.clientWidth - (fine ? 17 : 0), window.innerHeight, window.innerWidth);
  } catch (e) { return { size: "L", kind: "unknown" }; }
}
// Three-string set names, top string first. These and the drop-2 / drop-3 sets assume six strings; they are redesigned with
// the other tunings, which this app no longer plans (TC, 25 Nov).
export const SET_NAME = ["1–3", "2–4", "3–5", "4–6"];
// Inlays (Round 15): a single dot sits on the line between the middle strings (3 and 4 on six), the double at 12 between
// strings 2–3 and 4–5. Cell (s, f) carries the dot on its lower edge, so the dot sits between string s and s + 1.
const inlayRows = (strings, n) => n === 2 ? [Math.floor(strings / 2) - 2, Math.floor(strings / 2)] : [Math.floor(strings / 2) - 1];
export const inlayAt = (strings, s, f) => !!MARKERS[f] && inlayRows(strings, MARKERS[f]).includes(s);
