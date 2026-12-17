// FretViz · the board: gap fill, nut substitutes, the neck with its readout, the Key and the Position tiles. The Scale tab draws it
// with the scale layers, the Chord tab's Arpeggio with the chord (Build A). The streamline round (v0.65, items 209–217) took out
// Over, Frets, the Strings dimmer, the Highlight tiles and the pane tabs; they are in v0.64 (main 0493321).
import React, { useMemo, useEffect } from "../../core/react.js";
import { THEME } from "../../core/theme.js";
import { toggle } from "../../core/util.js";
import { NOTES_SHARP, NOTES_FLAT, LETTERS } from "../../core/notes.js";
import { DEG_LABEL, DEG_OVERRIDE, modeTitle, MODE_IV, MODE_Q, scaleCT, scopeIntervals } from "../../core/scales.js";
import { accs, spellAt, keySpelling, autoLetter, neckLetter } from "../../core/spelling.js";
import { QUAL_NAME } from "../../core/chords.js";
import { Seg, Track, Bar, Chip, Grp, Sel } from "../../core/ui.jsx";
import { MARKERS, inlayAt, neckOf, neckCols, labelPx } from "./guitar.js";
import { NEUTRAL_CT, NEUTRAL_OTHER, POS_COLOR, POS_SOFT, POS_MAJOR, POS_MINOR, CAGED_ANCHOR, shapeName } from "./caged.js";
import { formCells } from "./chordshapes.js";
import { TILE, ROOT, labOn, flat } from "../../core/marker.js";
import { isMirrored } from "../../core/hand.js";
import { keyPatch } from "./state.js";
import { DESC } from "./desc.jsx";

// The Key menu's 12 roots, each spelled as the neck would spell that root in the layer shown, so G♭ in Lydian (Round 9).
export const keyOptions = (cfg) => { const li = neckLetter(cfg); return NOTES_SHARP.map((n, i) => [i, accs(spellAt(cfg.keyRoot === i ? li : autoLetter(i, cfg), i))]); };
// Key: the first dropdown of every tab that has one (design build, 13 Dec; family spec 3.4, TC 9 Dec F5 a: no gold). On the Scale
// tab it stands beside the Scale menu, as the Chord tab's Root stands beside its type (v0.65, item 216: Major and Minor are scales
// in that menu); on Harmony Major / Minor sits beside it, and goes back to Ionian or Aeolian unless the chosen mode already has that
// 3rd (Round 4b). names: other root names (Harmony uses the standard key names, as v0.41's Chords page did).
export const KeySel = ({ cfg, update, names = null }) => <Sel label="Key" cls="key" value={cfg.keyRoot} options={names || keyOptions(cfg)} onChange={(v) => update(keyPatch(cfg, { keyRoot: +v }))} />;
export function KeyGroup({ cfg, update, names }) {
  const { keyMode, mode } = cfg;
  return (
    <Grp cap="Key">
      <KeySel cfg={cfg} update={update} names={names} />
      <Track label="Major or minor">{[["major","Major"],["minor","Minor"]].map(([t,l]) => <Seg key={t} active={keyMode === t} onClick={() => update(keyPatch(cfg, { keyMode: t, mode: keyMode === t && MODE_Q(mode) === t ? mode : t === "major" ? "ionian" : "aeolian" }))}>{l}</Seg>)}</Track>
    </Grp>
  );
}

// The neck's sideways scroll (RS-03; v0.65, item 210: the whole neck always, so on a phone it swipes): frets a to z come into view,
// one fret either side, centered. wide: what is wider than the view starts at its first fret (a run; on a mirrored neck the right
// edge, v0.52), else it stays centered.
export function centerFrets(el, frets, a, z, wide = false) {
  if (!el || el.scrollWidth <= el.clientWidth) return;
  const a0 = el.querySelector(`[data-fret="${Math.max(0, a - 1)}"]`), z0 = el.querySelector(`[data-fret="${Math.min(frets, z + 1)}"]`);
  if (!a0 || !z0) return;
  const box = el.getBoundingClientRect(), x = [a0, z0].map((e) => e.getBoundingClientRect());
  const l = Math.min(x[0].left, x[1].left) - box.left + el.scrollLeft, r = Math.max(x[0].right, x[1].right) - box.left + el.scrollLeft;
  const left = wide && r - l > el.clientWidth ? (isMirrored(el) ? r - el.clientWidth : l) : (l + r) / 2 - el.clientWidth / 2;
  el.scrollTo({ left, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}
// Position as pick tiles (selector table: musical objects by sight): Off, the five CAGED shapes (the letter, its color as a bar
// under it; its number left in v0.65, item 222) and All. A radio group; arrow keys move and choose.
export function PosTiles({ posList, pos, onPick }) {
  const ref = React.useRef(null);
  const items = [[null, "Off", null], ...posList.map((p) => [p.num, p.letter, p]), ["all", "All", null]];
  const onKeyDown = (e) => {
    const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const bs = [...ref.current.querySelectorAll("button:not(:disabled)")], i = bs.indexOf(document.activeElement);
    const b = bs[(i + d + bs.length) % bs.length];
    b.focus(); b.click();
  };
  return (
    <div ref={ref} className="postiles" role="radiogroup" aria-label="Position" onKeyDown={onKeyDown}>
      {items.map(([v, l, p]) => (
        <button key={String(v)} type="button" role="radio" aria-checked={pos === v} tabIndex={pos === v ? 0 : -1}
          className="ptile" data-pos={p ? "1" : undefined} style={p ? { "--pos": POS_COLOR[p.letter] } : undefined} aria-label={p ? shapeName(p) : l} onClick={() => onPick(v)}>
          {l}
        </button>
      ))}
    </div>
  );
}
// The lowest complete copy of window p with its gap fill as exact cells (the neck's gapCells rule), low to high: the window
// row's notes for ‹ ›, its card and its columns. k = 12: the copy 12
// frets up as the neck draws it, each added note 12 frets above the lowest copy's, or, past the last fret, the nearest cell
// outside the copy (the neck's rule for a copy that ends near fret 21).
export function windowCells(tuning, root, set, p, fill, k = 0) {
  if (k) {
    const c0 = windowCells(tuning, root, set, p, fill);
    const base = (((root - CAGED_ANCHOR + p.off) % 12) + 12) % 12 + k, top = base + p.w;
    const out = c0.map((c) => {
      if (!c.gap || c.f + k <= tuning.frets) return { ...c, f: c.f + k, m: c.m + k };
      const m = c.m + k;
      let best = null;
      for (let s = 0; s < tuning.strings; s++) {
        const f = m - tuning.openAbs[s];
        if (f < 0 || f > tuning.frets || (f >= base && f <= top)) continue;
        const d = f < base ? base - f : f - top;
        if (!best || d < best.d || (d === best.d && f > top)) best = { s, f, d };
      }
      return best ? { s: best.s, f: best.f, m, iv: c.iv, gap: true } : null;
    }).filter(Boolean);
    const order = (c) => tuning.openAbs[c.s];
    return out.sort((a, b) => a.m - b.m || order(a) - order(b));
  }
  const base = (((root - CAGED_ANCHOR + p.off) % 12) + 12) % 12, top = base + p.w;
  const inSet = (m) => set.has((((m - root) % 12) + 12) % 12);
  const cells = [], have = new Set();
  for (let s = 0; s < tuning.strings; s++) for (let f = base; f <= top; f++) {
    const m = tuning.openAbs[s] + f;
    if (inSet(m)) { have.add(m); cells.push({ s, f, m, iv: (((m - root) % 12) + 12) % 12, gap: false }); }
  }
  if (fill && have.size) {
    const lo = Math.min(...have), hi = Math.max(...have);
    for (let m = lo + 1; m < hi; m++) {
      if (!inSet(m) || have.has(m)) continue;
      let best = null;
      for (let s = 0; s < tuning.strings; s++) {
        const f = m - tuning.openAbs[s];
        if (f < 0 || f > tuning.frets || (f >= base && f <= top)) continue;
        const d = f < base ? base - f : f - top;
        if (!best || d < best.d || (d === best.d && f > top)) best = { s, f, d };
      }
      if (best) cells.push({ s: best.s, f: best.f, m, iv: (((m - root) % 12) + 12) % 12, gap: true });
    }
  }
  const order = (c) => tuning.openAbs[c.s];
  return cells.sort((a, b) => a.m - b.m || order(a) - order(b));
}

// A window's copies on the neck (its lowest, and the one 12 frets up where it ends by the last fret), each as exact cells with
// its added notes: { k, cells }.
export function windowCopies(tuning, root, set, p, fill) {
  const base = (((root - CAGED_ANCHOR + p.off) % 12) + 12) % 12;
  return [0, 12].filter((k) => base + k + p.w <= tuning.frets).map((k) => ({ k, cells: windowCells(tuning, root, set, p, fill, k) }));
}

// One copy (v0.49, TC 29 Nov). The start of a window's lowest copy that lies wholly inside frets lo to hi: copies
// above it are not shown (the part copy at the nut, below it, stays). With no such copy, nothing is left out (Infinity).
export function lowestStart(root, p, lo, hi) {
  for (let c = (((root - CAGED_ANCHOR + p.off) % 12) + 12) % 12 - 12; c <= hi; c += 12) if (c >= lo && c + p.w <= hi) return c;
  return Infinity;
}
// A cell belongs to a copy up to 9 frets above that copy's start: the window is at most 5 frets wide and its added notes sit
// a fret or two outside it, while the next copy up starts 12 frets higher.
export const COPY_REACH = 9;

// The layers that take the gap fill in a single position.
export const FILL_LAYERS = ["scale", "arpeggio", "blues", "blended"];
// Window gap fill (SH-21, 22, 25 to 28, 30). In the lowest complete copy of window p, the layer's pitches run low to high;
// each pitch missing between the lowest and highest takes the nearest on-board cell outside the window, a tie going above.
// Returns keys s * 12 + (fret mod 12), so the fill repeats with the window 12 frets up or down, as inPos does.
const GAP_CACHE = new Map();
export function gapCells(tuning, root, set, p) {
  const ivs = [...set].sort((a, b) => a - b);
  const id = `${tuning.id}|${root}|${ivs.join(",")}|${p.off}|${p.w}`;
  if (GAP_CACHE.has(id)) return GAP_CACHE.get(id);
  const base = (((root - CAGED_ANCHOR + p.off) % 12) + 12) % 12;
  const top = base + p.w;
  const inSet = (m) => set.has((((m - root) % 12) + 12) % 12);
  const have = new Set();
  for (let s = 0; s < tuning.strings; s++) for (let f = base; f <= top; f++) if (inSet(tuning.openAbs[s] + f)) have.add(tuning.openAbs[s] + f);
  const out = new Set(), cut = new Set();
  out.cut = cut;
  if (have.size) {
    const lo = Math.min(...have), hi = Math.max(...have);
    for (let m = lo + 1; m < hi; m++) {
      if (!inSet(m) || have.has(m)) continue;
      let best = null;
      for (let s = 0; s < tuning.strings; s++) {
        const f = m - tuning.openAbs[s];
        if (f < 0 || f > tuning.frets || (f >= base && f <= top)) continue;
        const d = f < base ? base - f : f - top;
        if (!best || d < best.d || (d === best.d && f > top)) best = { s, f, d };
      }
      if (!best) continue;
      out.add(best.s * 12 + (best.f % 12));
      // A full copy 12 or 24 frets up whose fill would land past the last fret takes the nearest on-board cell outside it
      // instead, which is below it (Round 4b, open item 3 = b). Kept as exact cells (s * 100 + fret) so no other copy changes.
      for (let k = 12; top + k <= tuning.frets; k += 12) {
        if (best.f + k <= tuning.frets) continue;
        let alt = null;
        for (let s = 0; s < tuning.strings; s++) {
          const f = m + k - tuning.openAbs[s];
          if (f < 0 || f > tuning.frets || (f >= base + k && f <= top + k)) continue;
          const d = f < base + k ? base + k - f : f - top - k;
          if (!alt || d < alt.d || (d === alt.d && f > top + k)) alt = { s, f, d };
        }
        if (alt) cut.add(alt.s * 100 + alt.f);
      }
    }
  }
  GAP_CACHE.set(id, out);
  return out;
}

// Nut substitutes. A cell of the window's lower copy (12 frets down, gap fill included) that falls below the nut is played at
// the same pitch on the next lower string, where that cell is not already in the window; the low E string has none.
// Returns keys s * 100 + fret for the substitute cells.
function nutSubs(tuning, root, set, p, gaps) {
  const base = (((root - CAGED_ANCHOR + p.off) % 12) + 12) % 12;
  const lo = base - 12, out = new Set();
  if (lo + p.w < 0) return out;
  const inWinAt = (s, f) => ((((f - base) % 12) + 12) % 12) <= p.w || (gaps !== null && gaps.has(s * 12 + (((f % 12) + 12) % 12)));
  for (let s = 0; s < tuning.strings - 1; s++) for (let f = lo - 1; f < 0; f++) {
    if (!set.has((((tuning.openAbs[s] + f - root) % 12) + 12) % 12) || !inWinAt(s, f)) continue;
    const g = f + tuning.openAbs[s] - tuning.openAbs[s + 1];
    if (g >= 0 && !inWinAt(s + 1, g)) out.add((s + 1) * 100 + g);
  }
  return out;
}

// The tint (v0.64, item 202 and TC's answers of 15 Dec; SteelViz's "lighter: outside the root-to-root path"). In a scale position,
// per copy of window p on the neck: every note below the copy's lowest root, and above its highest root every note but those of the
// window's chord form (the open C shape's high E stays full; D, F and G are tinted), so the chord stays whole inside the scale. The
// form is the major or minor CAGED form (ton). A chord's own views (Arpeggio, Voicing, Harmony) are never tinted. gaps and subs:
// the window's added notes (gapCells, nutSubs), which count as part of it. A copy cut off by the nut or the last fret counts the
// roots it has there; with none, where they would be. Returns keys s * 100 + fret.
export function posTint(tuning, root, set, p, ton, gaps = null, subs = null) {
  const base0 = (((root - CAGED_ANCHOR + p.off) % 12) + 12) % 12, out = new Set();
  const iv = (s, f) => (((tuning.openAbs[s] + f - root) % 12) + 12) % 12;
  const away = (f, b) => (f < b ? b - f : f > b + p.w ? f - b - p.w : 0);
  for (const b of [base0 - 12, base0, base0 + 12]) {
    const near = (f) => away(f, b) < away(f, b - 12) && away(f, b) < away(f, b + 12);
    const cells = [], isSub = (s, f) => b < 0 && subs !== null && subs.has(s * 100 + f);
    for (let s = 0; s < tuning.strings; s++) for (let f = 0; f <= tuning.frets; f++) {
      if (!set.has(iv(s, f))) continue;
      if (!away(f, b) || isSub(s, f) || (gaps !== null && near(f) && (gaps.has(s * 12 + (f % 12)) || gaps.cut.has(s * 100 + f)))) cells.push([s, f, tuning.openAbs[s] + f]);
    }
    if (!cells.length) continue;
    let roots = cells.filter(([s, f]) => iv(s, f) === 0).map((c) => c[2]);
    if (!roots.length) for (let s = 0; s < tuning.strings; s++) for (let f = b; f <= b + p.w; f++) if (iv(s, f) === 0) roots.push(tuning.openAbs[s] + f);
    const lo = Math.min(...roots), hi = Math.max(...roots);
    const form = formCells(tuning, root, ton, p.letter, b), inForm = new Set(form.map((c) => c.s * 100 + c.f)), formM = new Set(form.map((c) => tuning.openAbs[c.s] + c.f));
    for (const [s, f, m] of cells) if (m < lo || (m > hi && !inForm.has(s * 100 + f) && !(isSub(s, f) && formM.has(m)))) out.add(s * 100 + f);
  }
  return out;
}

// Position ruler (DS-03): each window copy on the neck as a labelled span. In All, spans take two lanes so that overlapping
// windows never share one; a single position uses the first lane. Spans are cut at the ends of the neck. Shared by the
// board and, since Round E, the Voicing neck.
// top(p) (v0.49): the start of the highest copy to show; copies above it are left out.
export function rulerSpans(posList, root, lo, hi, top = null) {
  const spans = [];
  posList.forEach((p) => {
    const b = (((root - CAGED_ANCHOR + p.off) % 12) + 12) % 12;
    for (let c = b - 12; c <= Math.min(hi, top ? top(p) : hi); c += 12) {
      const a = Math.max(lo, c), z = Math.min(hi, c + p.w);
      if (z >= a) spans.push({ p, a, z, clipped: a !== c || z !== c + p.w });
    }
  });
  spans.sort((x, y) => x.a - y.a || x.z - y.z);
  const ends = [];
  spans.forEach((sp) => {
    let l = ends.findIndex((e) => e < sp.a);
    if (l < 0) { l = ends.length; ends.push(-1); }
    ends[l] = sp.z; sp.lane = l;
  });
  return { spans, lanes: Math.max(2, ends.length) };
}
// The ruler's grid cells under a neck's fret numbers: names each window span in text, always in two or more lanes so spans
// never overlap (A11y-W3). on(span): lit in its window colour, else low-key grey.
// String labels on a neck (v0.60, audit item 103 a; TC 13 Dec, item 155 c): the string's number and its open note on one line,
// "1 e" to "6 E", as lists and filters name strings by number (TC 29 Nov) and charts name the high string e. 13–14 px wide, so
// it fits the label column at every Neck size (19 px at XS) and the column keeps its width.
export function StrLab({ tuning, s }) {
  return <span className="sl"><b className="sln">{s + 1}</b><span className="sll">{tuning.labels[s]}</span></span>;
}
export function rulerCells(tuning, ruler, lo, hi, on) {
  return [
    ...Array.from({ length: ruler.lanes }, (_, l) => <div key={"rl" + l} style={{ gridRow: tuning.strings + 2 + l, gridColumn: 1, height: 22 }} />),
    ...ruler.spans.map((sp) => {
      const lit = on(sp);
      const c = lit ? POS_COLOR[sp.p.letter] : THEME.line, side = lit ? 2 : 1;
      return (
        <div key={`r${sp.p.num}-${sp.a}`} data-ruler={sp.p.letter} data-on={lit ? "1" : undefined} className={"flex items-end justify-center text-xs " + (lit ? "font-semibold text-body" : "text-muted")}
          style={{ gridRow: tuning.strings + 2 + sp.lane, gridColumn: `${sp.a - lo + 2} / ${sp.z - lo + 3}`, height: 22, margin: "0 2px", paddingBottom: 3, whiteSpace: "nowrap", overflow: "hidden",
            borderBottom: `${lit ? 3 : 1}px solid ${c}`, borderInlineStart: sp.clipped && sp.a === lo ? "none" : `${side}px solid ${c}`, borderInlineEnd: sp.clipped && sp.z === hi ? "none" : `${side}px solid ${c}` }}>
          {/* Left-handed (v0.52): the span mirrors with the neck (logical borders); its name stays left to right. A span cut to one or two frets has
              room for the letter alone. */}
          <span className="ltr">{sp.z - sp.a > 1 ? shapeName(sp.p) : sp.p.letter}</span>
        </div>
      );
    }),
  ];
}

// The board (design build, 13 Dec 2026; family spec 3.8 and the 12 Dec conformity mock-up): the neck first, pinned with its
// readout directly under it; then the view's sentence and one bar of controls (lead; pane tabs left in v0.65, item 215); the list
// under them (children).
// Build B (Scale tab): path, a chosen path on the neck ({ set of s * 100 + fret, wins, lo, hi, chip }); stepCell, the note ‹ ›
// stands on (ringed). foot: the buttons at the right of the readout's title line (Whole neck); under: a row pinned under the
// readout (the chosen path's notes). desc: the view's sentence (desc.jsx).
// nav (v0.61, TC 13 Dec): the readout's ‹ › through the list, at its left end directly under the neck, so stepping sits where
// the eye leaves the neck.
// lowCopies (v0.49, Scale tab; the only way since v0.65, item 217): a Position, All and the ruler show each window's lowest copy
// (and the part copy at the nut below it), not the copy 12 frets up. The whole neck with no position is unchanged.
// list (v0.63, item 176 a): the list's "rows" or "cards"; cards unpin the neck (main.jsx reads data-list).
// The readout (v0.63, items 174 a and 181): its title line (‹ ›, the title, the foot's buttons) stays with the neck in
// .boardwrap; the rest (what is on the neck named, the picked notes, the run's notes) is .rdx, pinned with it while both fit 60 %
// of the window, else scrolling with the page.
export function Board({ tuning, cfg, update, globals, lead = null, boardRef = null, children = null, path = null, stepCell = null, foot = null, under = null, lowCopies = false, desc = "scale", nav = null, list = null }) {
  const { scope, arp, pos, focus, keyRoot, keyMode, mode } = cfg;
  const { labelMode, allNotes, neckSize } = globals;
  // The whole neck, open strings to the last fret, at the chosen Neck size (v0.65, item 210).
  const last = tuning.frets;
  const G = neckOf(neckSize);
  // Only the Arpeggio layer reads the chord root and quality; every other layer uses the key (UX-10).
  const root = scope === "arpeggio" ? cfg.root : keyRoot;
  const tonality = scope === "arpeggio" ? cfg.tonality : keyMode;
  const scopeSet = useMemo(() => new Set(scopeIntervals(tonality, scope, arp, mode)), [tonality, scope, arp, mode]);
  // Chord tones: every tone of the chord; in a scale layer, its 1, 3, 5 and 7 (TH-04), or for a Build D scale the chord it is
  // played over (SCALE_CT); in the other layers, the 1, 3, 5 and 7 of the key's scale where present.
  const ctSet = useMemo(() => {
    if (scope === "arpeggio") return scopeSet;
    const par = MODE_IV[tonality === "major" ? "ionian" : "aeolian"];
    const ct = scope === "scale" ? scaleCT(mode, scopeIntervals(tonality, scope, arp, mode)) : [par[0], par[2], par[4], par[6]];
    return new Set(ct.filter((iv) => scopeSet.has(iv)));
  }, [scope, scopeSet, tonality, arp, mode]);
  const posList = tonality === "major" ? POS_MAJOR : POS_MINOR;
  const interlock = pos === "all";
  const activePos = typeof pos === "number" ? posList.find((p) => p.num === pos) : null;
  const keepLow = lowCopies && (!!activePos || interlock);
  const topOf = (p) => (keepLow ? lowestStart(root, p, 0, last) : Infinity);
  const inReach = (f, p) => !keepLow || f <= topOf(p) + COPY_REACH;
  // Gap fill applies in a single position only: Scale and Chord (v0.23), Blues and Major and minor (Build B, TC 25 Nov).
  // Pentatonic has no gaps and stays unfilled (16 Nov); All is unchanged.
  const gaps = useMemo(() => (activePos && FILL_LAYERS.includes(scope) ? gapCells(tuning, root, scopeSet, activePos) : null), [tuning, activePos, scope, root, scopeSet]);
  // Nut substitutes apply to every layer in a single position; All is unchanged.
  const subs = useMemo(() => (activePos ? nutSubs(tuning, root, scopeSet, activePos, gaps) : null), [tuning, activePos, root, scopeSet, gaps]);
  // Picked notes (Highlight's tiles to v0.64; item 212 a): a tap on a note lights its degree everywhere, another tap drops it, and
  // the readout's ✕ clears them. A pick the position or run does not hold is dropped (UX-13); All ignores them (UX-14).
  const litSet = new Set();
  for (let s = 0; s < tuning.strings; s++) for (let f = 0; f <= last; f++) {
    const iv = (((tuning.open[s] + f - root) % 12) + 12) % 12;
    if (scopeSet.has(iv) && (!(activePos || path) || inWin(s, f))) litSet.add(iv);
  }
  const picked = interlock ? [] : focus.filter((iv) => litSet.has(iv));
  useEffect(() => { if (!interlock && picked.length !== focus.length) update({ focus: picked }); });
  const pickSet = new Set(picked);
  const pickDeg = (iv) => update({ focus: toggle(picked, iv) });
  // The tint (item 202): a scale position's notes outside its root-to-root span.
  const tints = useMemo(() => (activePos && scope !== "arpeggio" ? posTint(tuning, root, scopeSet, activePos, tonality, gaps, subs) : null), [tuning, activePos, scope, root, scopeSet, tonality, gaps, subs]);
  // Degree names follow the scale or chord formula (TH-05); note names follow the key signature (TH-01).
  const degKey = scope === "scale" ? mode : scope === "arpeggio" ? arp : scope;
  const fdeg = (iv) => (DEG_OVERRIDE[degKey] && DEG_OVERRIDE[degKey][iv]) || DEG_LABEL[iv];
  const keyLi = neckLetter(cfg);
  const keySp = useMemo(() => keySpelling(keyRoot, keyMode, keyLi), [keyRoot, keyMode, keyLi]);
  const rootLetter = keySp[root] ? keySp[root].letter : LETTERS.indexOf(NOTES_FLAT[root][0]);
  const spellName = (pc) => {
    const iv = (((pc - root) % 12) + 12) % 12;
    if (!scopeSet.has(iv) && keySp[pc]) return keySp[pc].name;
    const d = /(\d+)$/.exec(scopeSet.has(iv) ? fdeg(iv) : DEG_LABEL[iv]);
    return spellAt(rootLetter + (d ? +d[1] : 1) - 1, pc);
  };
  const noteName = (pc) => accs(spellName(pc));

  function inPos(f, p) {
    const base = (((root - CAGED_ANCHOR + p.off) % 12) + 12) % 12;
    return ((((f - base) % 12) + 12) % 12) <= p.w && inReach(f, p);
  }
  // A gap-fill cell and a nut substitute count as inside the active position.
  // A chosen path (Build B) takes the window's place: its own cells count as inside.
  function inWin(s, f) { if (path) return path.set.has(s * 100 + f); return inPos(f, activePos) || (gaps !== null && inReach(f, activePos) && (gaps.has(s * 12 + (f % 12)) || gaps.cut.has(s * 100 + f))) || (subs !== null && subs.has(s * 100 + f)); }
  const phase = (f, p) => { const b = (((root - CAGED_ANCHOR + p.off) % 12) + 12) % 12; return ((((f - b) % 12) + 12) % 12); };

  // The neck fits the width when full-size dots fit, and swipes below that (RS-01). Neck size (Build C) scales it.
  const cellH = G.cellH;
  const dotBig = G.tile;
  const dotBase = G.small;
  // Marker labels half the marker, 600 Condensed (family spec 7.2, audit item 98 as the 12 Dec mock-up drew it); XS keeps 10 px
  // (TC 30 Nov). labelPx in guitar.js.
  const fontPx = labelPx(G);
  const COLS = neckCols(tuning, G);

  // Position ruler (DS-03): each window copy on the neck as a labelled span (rulerSpans).
  const ruler = useMemo(() => rulerSpans(posList, root, 0, last, keepLow ? topOf : null), [tuning, posList, root, keepLow]);

  // What is chosen comes into view when the neck is wider than the screen: a position's lowest copy on the neck, or a run's own
  // frets, its first notes first (Build B). centerN: a tap on the row already chosen brings it back after a swipe.
  const scrollRef = React.useRef(null);
  useEffect(() => {
    if (path) centerFrets(scrollRef.current, last, path.lo, path.hi, true);
    else if (activePos) { const b = (((root - CAGED_ANCHOR + activePos.off) % 12) + 12) % 12; centerFrets(scrollRef.current, last, b, b + activePos.w); }
  }, [tuning, pos, root, tonality, path && path.id, neckSize, globals.hand, globals.centerN]);
  // A step (‹ › through a run's notes) off the screen brings its fret in (v0.65: the neck no longer widens for a long run).
  useEffect(() => {
    const el = scrollRef.current;
    if (!el || !stepCell || el.scrollWidth <= el.clientWidth) return;
    const c = el.querySelector(`[data-fret="${stepCell.f}"]`);
    if (!c) return;
    const box = el.getBoundingClientRect(), x = c.getBoundingClientRect();
    if (x.left < box.left || x.right > box.right) centerFrets(el, last, stepCell.f, stepCell.f);
  }, [stepCell && stepCell.s * 100 + stepCell.f]);
  const labelOf = (pc, iv) => (labelMode === "name" ? noteName(pc) : labelMode === "degree" ? fdeg(iv) : "");

  const renderRow = (s) => {
    const cells = [];
    for (let f = 0; f <= last; f++) {
      const pc = (tuning.open[s] + f) % 12;
      const iv = ((pc - root) % 12 + 12) % 12;
      const inScope = scopeSet.has(iv);
      const isRoot = iv === 0;
      // All: a note in no shown copy is an open square. Else a note outside the position or run, or not among the picked notes.
      const dim = interlock ? keepLow && !posList.some((p) => inPos(f, p)) : ((activePos || path) && !inWin(s, f)) || (picked.length > 0 && !pickSet.has(iv));
      // Fill: the position's color inside a single position. With no position and in All, each note takes its window's color, half
      // and half on a diagonal where two windows share it, the lower window top left (v0.25). The root (Build A) is the same tile
      // with an ink frame inside its edge. A scale position's note outside its root-to-root span (item 202): the window color's
      // tint on a flat tile.
      const soft = tints !== null && !dim && tints.has(s * 100 + f);
      let posFill = activePos && inWin(s, f) ? (soft ? POS_SOFT : POS_COLOR)[activePos.letter] : null;
      if (!activePos) {
        const hits = posList.filter((p) => inPos(f, p)).sort((a, b) => phase(f, b) - phase(f, a)).map((p) => POS_COLOR[p.letter]);
        posFill = hits.length > 1 ? `linear-gradient(var(--d135), ${hits[0]} 0 50%, ${hits[1]} 50% 100%)` : hits[0] || null;
      }
      const big = ctSet.has(iv);
      const fill = posFill || (big ? NEUTRAL_CT : NEUTRAL_OTHER);
      const sz = isRoot || big ? dotBig : dotBase;
      // A nut substitute (a window note moved from below the nut to the next lower string). v0.60 (audit item 104 a): the note
      // keeps its window's fill and takes a dashed ring outside its edge in the text color, so the cue holds in every theme and
      // either CAGED set.
      const isSub = !interlock && subs !== null && subs.has(s * 100 + f);
      // Filtered-out notes are monochrome open squares, not faded tiles (DS-01): edge outline, muted label. The root keeps a
      // heavier outline; a nut substitute keeps a dashed one.
      const ring = (w) => `${w}px ${isSub ? "dashed" : "solid"} ${THEME.edge}`;
      const face = dim
        ? { background: "transparent", border: ring(isRoot ? 3 : 1.5), color: THEME.muted }
        : { background: fill, color: labOn(fill), ...(isSub ? { outline: `2px dashed ${THEME.text}`, outlineOffset: 2 } : null) };
      // Build B: the step ‹ › stands on has an outer ring in the text color, a gap of the board's color between (call 4). The tile
      // keeps its own inset edge or frame.
      const stepOn = stepCell !== null && stepCell.s === s && stepCell.f === f;
      const stepRing = `0 0 0 2px ${THEME.panel2}, 0 0 0 4px ${THEME.text}`;
      const ringStyle = stepOn ? { boxShadow: dim ? stepRing : `inset 0 0 0 1px ${THEME.dotEdge}, ${stepRing}` } : null;
      const lab = labelOf(pc, iv);
      // The whole fret cell is the dot's hit area (A11y-W2); dots stay out of the tab order (A11y-W5).
      const tappable = inScope && !interlock;
      const title = `${noteName(pc)} · ${fdeg(iv)}${soft ? " · outside root to root" : ""}`;
      cells.push(
        <div key={f} data-fret={s === 0 ? f : undefined} onClick={tappable ? () => pickDeg(iv) : undefined} className="fc relative flex items-center justify-center" style={{ height: cellH, borderInlineEnd: f === 0 ? `5px solid ${THEME.nut}` : `2px solid ${THEME.fret}`, background: f === 0 ? THEME.track : undefined, cursor: tappable ? "pointer" : undefined }}>
          {inlayAt(tuning.strings, s, f) && <span className="inlay" style={{ width: G.inlay, height: G.inlay }} />}
          <div className="absolute left-0 right-0" style={{ top: "50%", transform: "translateY(-50%)", height: tuning.gauges[s], background: THEME.edge }} />
          {inScope && (isRoot && !dim ? (
            <button tabIndex={-1} disabled={interlock} data-root="1" data-step={stepOn ? "1" : undefined} className={"fdot mk " + ROOT + " relative flex items-center justify-center transition-all"} style={{ width: sz, height: sz, background: face.background, color: face.color, outline: face.outline, outlineOffset: face.outlineOffset, fontSize: fontPx, zIndex: 5, cursor: interlock ? "default" : "pointer", ...ringStyle }} data-sub={isSub ? "1" : undefined} title={title}>{lab}</button>
          ) : (
            <button tabIndex={-1} disabled={interlock} data-step={stepOn ? "1" : undefined} className={(dim ? "mk " : "fdot mk ") + TILE + " relative flex items-center justify-center transition-all"} style={{ width: sz, height: sz, fontSize: fontPx, fontWeight: isRoot || big ? 600 : 500, ...face, ...(soft ? flat(sz) : null), zIndex: stepOn ? 6 : isRoot ? 5 : big ? 3 : 2, cursor: interlock ? "default" : "pointer", ...ringStyle }} data-sub={isSub && !dim ? "1" : undefined} data-soft={soft ? "1" : undefined} title={title}>{lab}</button>
          ))}
          {/* Show all notes (Settings since v0.65, item 213; "Show other notes" before): the notes outside the scale or chord, bare
              labels with no tile, so a tile always means "in the set" (DS-06). */}
          {!inScope && allNotes && (
            <div data-other="1" className="absolute flex items-center justify-center mk" style={{ color: THEME.muted, fontSize: Math.min(12, fontPx), zIndex: 1 }} title={noteName(pc)}>{lab || <span style={{ width: 5, height: 5, borderRadius: 3, background: THEME.muted }} />}</div>
          )}
        </div>
      );
    }
    return (
      <div key={s} className="contents">
        <div className="slab flex items-center justify-center" style={{ height: cellH }}><StrLab tuning={tuning} s={s} /></div>
        {cells}
      </div>
    );
  };

  // A chord's tones in formula order (Round E: Cadd9 1 3 5 9), which is low to high for every chord but the add9 and add11 chords;
  // a scale's degrees low to high.
  const degrees = scope === "arpeggio" ? [...scopeSet] : [...scopeSet].sort((a, b) => a - b);
  // One plain summary line (UX-07): "G7", "B diminished", "A minor pentatonic".
  const rootName = noteName(root);
  const summary = scope === "arpeggio"
    ? (arp === "triad" ? `${rootName} ${tonality}` : arp === "dim" ? `${rootName} diminished` : arp === "aug" ? `${rootName} augmented` : rootName + QUAL_NAME[arp])
    : scope === "scale" ? `${rootName} ${modeTitle(mode)}`
    : scope === "blended" ? `${rootName} major and minor pentatonic`
    : `${rootName} ${tonality} ${scope}`;
  // What is on the neck, named in the readout (item 124 a): the run, or the position by its shape and frets (v0.65, item 222).
  const posFrets = useMemo(() => {
    if (!activePos) return "";
    const cs = windowCopies(tuning, root, scopeSet, activePos, FILL_LAYERS.includes(scope));
    return (lowCopies ? cs.slice(0, 1) : cs).map(({ cells }) => { const f = cells.map((c) => c.f); return `${Math.min(...f)}–${Math.max(...f)}`; }).join(", ");
  }, [tuning, activePos, root, scopeSet, scope, lowCopies]);
  const named = [path ? path.chip : interlock ? "All positions" : activePos ? `${shapeName(activePos)}, frets ${posFrets}` : "Whole neck", allNotes && "all notes shown"].filter(Boolean).join(" · ");
  const pickTxt = picked.slice().sort((a, b) => degrees.indexOf(a) - degrees.indexOf(b)).map((iv) => (labelMode === "name" ? noteName((root + iv) % 12) : fdeg(iv))).join(" ");
  return (
    <div className="view" data-list={list || undefined}>
      {/* The neck and the readout's title line, pinned in Rows (main.jsx); the rest of the readout under it (.rdx) is pinned with
          them while both fit 60 % of the window, else it scrolls (v0.63, item 174 a). */}
      <div ref={boardRef} className="boardwrap">
        {/* A tab stop, so the neck can be scrolled from a keyboard where it is wider than the screen. */}
        <div ref={scrollRef} tabIndex={0} role="group" aria-label="Neck" className="neck overflow-x-auto" style={{ background: THEME.panel2 }}>
          <div className="grid ngrid" style={{ gridTemplateColumns: COLS, width: "100%", minWidth: "min-content" }}>
            {Array.from({ length: tuning.strings }, (_, s) => renderRow(s))}
            <div />
            {/* Fret numbers: 12 px; marker frets in ink, the rest muted. */}
            {Array.from({ length: last + 1 }, (_, f) => <div key={"n" + f} className={"fnum" + (MARKERS[f] ? " mark" : "")}>{f}</div>)}
            {/* Position ruler (DS-03, A11y-W3): color for the chosen position, for a chosen path's windows (Build B), in All
                (Round 6b) and, as the key to the colors on the neck, with nothing chosen (v0.60, audit item 97 a); gray for the
                windows a chosen position or path leaves out (their dots are open squares). */}
            {rulerCells(tuning, ruler, 0, last, (sp) => (path !== null ? path.wins.includes(sp.p.num) : activePos === null || sp.p.num === activePos.num))}
          </div>
        </div>
        <div className="readout" data-readout>
          {nav && <span className="rd-n" data-rdnav>{nav}</span>}
          <div className="rd-t"><b className="rd-m" data-summary>{summary}</b></div>
          {foot && <span className="rd-b">{foot}</span>}
        </div>
      </div>
      <div className="rdx">
        <div className={"rdx-p" + (picked.length ? " picked" : "")}>
          <span className="rd-s" data-named>{named}</span>
          {picked.length > 0 && <Chip text={`Picked ${pickTxt}`} onClear={() => update({ focus: [] })} />}
        </div>
        {under}
      </div>
      <div className="cw">
        <div className="pane"><p className="vdesc" data-desc={desc}>{DESC[desc]}</p></div>
        <Bar>{lead}</Bar>
        {/* The list under the neck and the controls, full width (spec 3.8.5). */}
        {children}
      </div>
    </div>
  );
}
