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
// Each fret column for frets lo to hi: its width at the size (the share it takes of spare room) and its least width. Phone fit
// (v0.51): a range of 7 frets or fewer (the windows) lets a column shrink to the note tile plus 8 px, so the 7-fret window
// fits a 360 px phone at L (M before v0.57; it needed 396 px of neck at that size, 452 px with the page and neck padding); with room to spare the
// columns still taper as on the full neck.
export const FIT_FRETS = 7;
function colMins(tuning, g, lo, hi) {
  const fit = hi - lo + 1 <= FIT_FRETS;
  return colPx(tuning.frets).slice(lo, hi + 1).map((n) => {
    const w = g.k === 1 ? n : Math.round(n * g.k);
    return { w, min: fit ? Math.min(w, g.tile + 8) : w };
  });
}
// The grid columns for frets lo to hi: the string-label column, then each fret's column.
export function neckCols(tuning, g, lo = 0, hi = tuning.frets) {
  return `${g.labW}px ${colMins(tuning, g, lo, hi).map((c) => `minmax(${c.min}px, ${c.w}fr)`).join(" ")}`;
}
// The least width of a neck for frets lo to hi, the string-label column included; the page adds 32 px (p-4) and the neck
// 24 px (p-3).
export const NECK_PAD = 32 + 24;
export const neckMinWidth = (tuning, g, lo = 0, hi = tuning.frets) => g.labW + colMins(tuning, g, lo, hi).reduce((a, c) => a + c.min, 0);
// Frets (Build C, E9 model; mock-up of 25 Nov): the part of the neck shown. The necks draw only these frets; the lists under them
// cover the whole neck since v0.64 (item 191 a; they kept only what fits inside from Build C to v0.63). One setting for the Scale
// and Chord tabs, in the link.
// v0.50 (TC 29 Nov): Full neck, 0–15, or a window of 5 or 7 frets that slides a fret at a time (key w5-3 = frets 3–7). The
// v0.44–v0.49 ranges read as 0–15 (0-12) or Full (the rest).
export const FULL_RANGE = "0-21";
export const WINDOWS = [5, 7];
export const windowKey = (n, lo) => `w${n}-${Math.max(0, lo)}`;
export const fretKind = (key) => (/^w(\d)/.test(key || "") ? "w" + key[1] : key === "0-15" ? "0-15" : "0-21");
// A link's Frets value: a menu range or a window; anything else (an older range) as listed above, or undefined.
export function fretsIn(v) {
  if (v === "0-21" || v === "0-15") return v;
  const m = /^w([57])-(\d{1,2})$/.exec(v);
  if (m) return v;
  if (v === "0-12") return "0-15";
  return /^\d{1,2}-\d{1,2}$/.test(v) ? "0-21" : undefined;
}
export function rangeOf(tuning, key) {
  const w = /^w([57])-(\d+)$/.exec(key || "");
  if (w) {
    const n = +w[1], top = tuning.frets, lo = Math.min(+w[2], top - n + 1), hi = lo + n - 1;
    return { key: windowKey(n, lo), n, lo, hi, top, full: false, label: `${lo}–${hi}` };
  }
  const hi = key === "0-15" ? Math.min(15, tuning.frets) : tuning.frets;
  return { key: hi === tuning.frets ? FULL_RANGE : key, n: 0, lo: 0, hi, top: tuning.frets, full: hi === tuning.frets, label: `0–${hi}` };
}
// First run (v0.51, review §6.3): Frets and Neck size from the screen. Frets applies to a bare address and, since v0.60 (audit
// item 100 a), to a link with no Frets value; Neck size until one is picked (in Settings since v0.57). vw: the page width
// without a desktop scroll bar; vh: the window height; ww: the window's own width (the 1,600 px rule reads it, as a desktop
// scroll bar must not move a 1,600 px window under it).
// v0.57: the same physical sizes under the new names (the upright phone's S before v0.57 is M now).
//   Upright phone (under 700 px wide, taller than wide): the 7-fret window 0–6 at M.
//   Phone on its side (under 500 px tall): Full neck, else 0–15, at S; the six strings and fret numbers then fit the height.
//   A room's screen (v0.60, audit item 95 b, the interim step before Present): 1,600 px wide or more, 0–15 at XL, the largest
//   labels the app draws (17 px), so a projector or classroom display opens at the size that reads farthest.
//   Anything else (tablet, laptop): the first that fits the width of Full neck at L, Full neck at M, 0–15 at L, 0–15 at M;
//   else the 7-fret window at M.
export const SHORT_H = 500;
export const WIDE_W = 1600;
export function firstView(tuning, vw, vh, ww = vw) {
  const w7 = windowKey(7, 0);
  if (vw < 700 && vh >= vw) return { range: w7, size: "M", kind: "upright phone" };
  const fits = ([key, size]) => { const r = rangeOf(tuning, key); return NECK_PAD + neckMinWidth(tuning, NECK[size], r.lo, r.hi) <= vw; };
  const short = vh < SHORT_H;
  const wide = !short && ww >= WIDE_W;
  const order = short ? [[FULL_RANGE, "S"], ["0-15", "S"], [w7, "S"]]
    : [...(wide ? [["0-15", "XL"]] : []), [FULL_RANGE, "L"], [FULL_RANGE, "M"], ["0-15", "L"], ["0-15", "M"], [w7, "M"]];
  const [range, size] = order.find(fits) || order[order.length - 1];
  return { range, size, kind: short ? "phone on its side" : wide && size === "XL" ? "room screen" : "wide screen" };
}
// The screen at load: a desktop scroll bar (up to 17 px) is kept free where the pointer is a mouse.
export function screenView(tuning) {
  try {
    const fine = window.matchMedia("(pointer: fine)").matches;
    return firstView(tuning, document.documentElement.clientWidth - (fine ? 17 : 0), window.innerHeight, window.innerWidth);
  } catch (e) { return { range: FULL_RANGE, size: "L", kind: "unknown" }; }
}
// v0.64 (item 191 a, TC 15 Dec; reverses Build C's other half): Frets zooms the neck only, and the lists cover the whole neck. A
// row (a run, a position, a voicing) that lies outside the frets shown moves them: a window slides to the lowest place that holds
// it, or, where the row is wider than the window, Frets widens to 0–15, else to the full neck. null: the row is already in view.
export function fitKey(r, cells) {
  if (!cells.length || inRange(r, cells)) return null;
  const fs = cells.map((c) => c.f), lo = Math.min(...fs), hi = Math.max(...fs);
  if (r.n && hi - lo < r.n) return windowKey(r.n, hi - r.n + 1);
  return hi <= 15 ? "0-15" : FULL_RANGE;
}
// Cells inside the range.
export const inRange = (r, cells) => cells.every((c) => c.f >= r.lo && c.f <= r.hi);
// Three-string set names, top string first. These and the drop-2 / drop-3 sets assume six strings; they are redesigned with
// the other tunings, which this app no longer plans (TC, 25 Nov).
export const SET_NAME = ["1–3", "2–4", "3–5", "4–6"];
// Inlays (Round 15): a single dot sits on the line between the middle strings (3 and 4 on six), the double at 12 between
// strings 2–3 and 4–5. Cell (s, f) carries the dot on its lower edge, so the dot sits between string s and s + 1.
const inlayRows = (strings, n) => n === 2 ? [Math.floor(strings / 2) - 2, Math.floor(strings / 2)] : [Math.floor(strings / 2) - 1];
export const inlayAt = (strings, s, f) => !!MARKERS[f] && inlayRows(strings, MARKERS[f]).includes(s);
