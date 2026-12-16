// FretViz · the board: gap fill, nut substitutes, the neck with its summary row, and the bar's filter groups. The
// Scale tab draws it with the scale layers, the Chord tab's All positions with the chord (Build A).
import React, { useMemo, useEffect } from "../../core/react.js";
import { THEME } from "../../core/theme.js";
import { toggle } from "../../core/util.js";
import { NOTES_SHARP, NOTES_FLAT, LETTERS } from "../../core/notes.js";
import { DEG_LABEL, DEG_OVERRIDE, MODE_NAME, modeTitle, KEY_DEG, MODE_IV, MODE_Q, scaleCT, scopeIntervals } from "../../core/scales.js";
import { accs, spellAt, keySpelling, autoLetter, neckLetter } from "../../core/spelling.js";
import { QUAL_NAME } from "../../core/chords.js";
import { Seg, Track, SegCtl, Bar, Grp, Sel, LabelsGrp, Toggle, ArrowBtn, PaneTabs } from "../../core/ui.jsx";
import { MARKERS, SET_NAME, inlayAt, inRange, neckOf, neckCols, fretKind, fitKey, windowKey, labelPx } from "./guitar.js";
import { NEUTRAL_CT, NEUTRAL_OTHER, POS_COLOR, POS_SOFT, POS_TINT, POS_MAJOR, POS_MINOR, CAGED_ANCHOR } from "./caged.js";
import { formCells } from "./chordshapes.js";
import { TILE, ROOT, labOn, flat } from "../../core/marker.js";
import { isMirrored } from "../../core/hand.js";
import { keyPatch } from "./state.js";
import { DESC } from "./desc.jsx";
import { overIvs, overDeg, overNote, overRootName, overTypeName, ctName, letterOf } from "./over.js";

// The Key menu's 12 roots, each spelled as the neck would spell that root in the layer shown, so G♭ in Lydian (Round 9).
export const keyOptions = (cfg) => { const li = neckLetter(cfg); return NOTES_SHARP.map((n, i) => [i, accs(spellAt(cfg.keyRoot === i ? li : autoLetter(i, cfg), i))]); };
// Key and Major / Minor (design build, 13 Dec; family spec 3.4, TC 9 Dec F5 a: no gold): Key is the first dropdown of the
// pane, Major / Minor a segmented control whose choice is lit. Major / Minor goes back to Ionian or Aeolian unless the chosen
// mode already has that 3rd (Round 4b).
// view: the state the names are spelled for (the Chord tab spells for the chord layer); names: other root names (In key uses
// the standard key names, as v0.41's Chords page did).
export function KeyGroup({ cfg, update, view = cfg, names = null }) {
  const { keyRoot, keyMode, mode } = cfg;
  return (
    <Grp cap="Key">
      <Sel label="Key" cls="key" value={keyRoot} options={names || keyOptions(view)} onChange={(v) => update(keyPatch(cfg, { keyRoot: +v }))} />
      <Track label="Major or minor">{[["major","Major"],["minor","Minor"]].map(([t,l]) => <Seg key={t} active={keyMode === t} onClick={() => update(keyPatch(cfg, { keyMode: t, mode: keyMode === t && MODE_Q(mode) === t ? mode : t === "major" ? "ionian" : "aeolian" }))}>{l}</Seg>)}</Track>
    </Grp>
  );
}

// Frets (Build C, E9 model; v0.50 windows): Full neck, 0–15, or a 5- or 7-fret window that ‹ › slide a fret at a time across
// the neck. Design build (TC 13 Dec, item 130 a): one segmented control, Full neck · 0–15 · 5 frets · 7 frets; the window's
// ‹ › stepper on its own line while a window is on. Left-handed (v0.52): ‹ › follow the screen, so on a mirrored neck ‹ moves
// the window up the neck (to the left) and › down.
export const FRET_SEG = [["0-21", "Full neck"], ["0-15", "0–15"], ["w5", "5 frets"], ["w7", "7 frets"]];
export function FretsGrp({ globals }) {
  const r = globals.range, kind = fretKind(r.key);
  const pick = (v) => globals.setRange(v === "w5" || v === "w7" ? windowKey(+v.slice(1), r.lo) : v);
  const slide = (d) => globals.setRange(windowKey(r.n, r.lo + d));
  const left = globals.hand === "left";
  const down = <ArrowBtn key="d" icon={left ? "right" : "left"} onClick={() => slide(-1)} disabled={r.lo <= 0} label="Window down a fret" />;
  const up = <ArrowBtn key="u" icon={left ? "left" : "right"} onClick={() => slide(1)} disabled={r.hi >= r.top} label="Window up a fret" />;
  const val = <span key="v" className="stepval" aria-live="polite" data-window>{r.label}</span>;
  return (
    <Grp cap="Frets" under={r.n > 0 ? <span className="stepper" role="group" aria-label="Window" data-wstep>{left ? [up, val, down] : [down, val, up]}</span> : null}>
      <SegCtl label="Frets" items={FRET_SEG} value={kind} onChange={pick} />
    </Grp>
  );
}
// Dot color (v0.57–v0.62, CAGED · Neutral) is gone (v0.63, item 177, TC 14 Dec): the dots always carry the CAGED colors
// (Standard or Color-safe, in Settings); Over still draws its membership view. A link's dots=neutral opens as CAGED (url.js).
// Frets follows a row (v0.64, item 191 a): when what is on the neck (id) changes, or its row is tapped again (globals.fitN), and it
// lies outside the frets shown, Frets moves to hold it (guitar.js fitKey). Frets changed by hand never moves back, so the window
// slides freely past a chosen row. A link or Back that names its Frets opens as written (globals.hold). copies: the cells of each
// copy on the neck, the lowest first; any one in view will do.
export function useFit(globals, id, copies) {
  useEffect(() => {
    if (!id || !copies.length || globals.hold.current || copies.some((c) => inRange(globals.range, c))) return;
    const k = fitKey(globals.range, copies[0]);
    if (k && k !== globals.range.key) globals.fitTo(k);
  }, [id, globals.fitN]);
}
// Position as pick tiles (selector table: musical objects by sight): Off, the five windows (letter over number, the window
// color as a bar under them) and All. A radio group; arrow keys move and choose.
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
          className="ptile" data-pos={p ? "1" : undefined} style={p ? { "--pos": POS_COLOR[p.letter] } : undefined} aria-label={p ? `${p.num} ${p.letter}` : l} onClick={() => onPick(v)}>
          {l}{p && <small aria-hidden="true">{p.num}</small>}
        </button>
      ))}
    </div>
  );
}
// The lowest complete copy of window p with its gap fill as exact cells (the neck's gapCells rule), low to high: the window
// row's notes for ‹ ›, its card and its columns. k = 12 (Build C, a fret range that leaves out the lowest copy): the copy 12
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

// Octave up: Hidden (v0.49, TC 29 Nov). The start of a window's lowest copy that lies wholly inside frets lo to hi: copies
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
// windows never share one; a single position uses the first lane. Spans are cut at the fret range (Build C). Shared by the
// board and, since Round E, the Voicing neck.
// top(p) (v0.49, Octave up: Hidden): the start of the highest copy to show; copies above it are left out.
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
        <div key={`r${sp.p.num}-${sp.a}`} data-ruler={`${sp.p.num} ${sp.p.letter}`} data-on={lit ? "1" : undefined} className={"flex items-end justify-center text-xs " + (lit ? "font-semibold text-body" : "text-muted")}
          style={{ gridRow: tuning.strings + 2 + sp.lane, gridColumn: `${sp.a - lo + 2} / ${sp.z - lo + 3}`, height: 22, margin: "0 2px", paddingBottom: 3, whiteSpace: "nowrap", overflow: "hidden",
            borderBottom: `${lit ? 3 : 1}px solid ${c}`, borderInlineStart: sp.clipped && sp.a === lo ? "none" : `${side}px solid ${c}`, borderInlineEnd: sp.clipped && sp.z === hi ? "none" : `${side}px solid ${c}` }}>
          {/* Left-handed (v0.52): the span mirrors with the neck (logical borders); its name stays left to right. */}
          <span className="ltr">{sp.p.num} {sp.p.letter}</span>
        </div>
      );
    }),
  ];
}

// The board (design build, 13 Dec 2026; family spec 3.8 and the 12 Dec conformity mock-up): the neck first, pinned with its
// readout directly under it (one panel line: what is on the neck, the active filters named, the readout's buttons); then the
// view's sentence and, on a phone, the pane tabs (the tab's name · View); then the two control bars, Choose (lead: the tab's
// own groups) and View (Position on the Chord tab, Frets, Labels, then Strings, Highlight and Other notes, which were the Show
// sheet to v0.63; item 196 a, TC 15 Dec); the list under all of them (children). The readout names each one that is on.
// Build B (Scale tab): path, a chosen path on the neck ({ set of s * 100 + fret, wins, lo, hi, chip }); stepCell, the note ‹ ›
// stands on (ringed). foot: the buttons at the right of the readout's title line (Whole neck; ☆ left in v0.63); under: a row pinned under
// the readout (the chosen path's notes). desc: the view's sentence (desc.jsx); paneName: the first pane tab's name.
// labelOpts: the Labels control's options (the Chord tab names Degrees Intervals).
// nav (v0.61, TC 13 Dec): the readout's ‹ › through the list, at its left end directly under the neck, so stepping sits where
// the eye leaves the neck; foot keeps the other buttons (Whole neck, ☆) at the right.
// over (v0.61, Scale tab only; over.js overOf): the Over set, or null; overRow: Degree in key, pinned under the readout while
// Over is on (items 82 a, 129 a).
// lowCopies (v0.49, Scale tab, Octave up: Hidden): a Position, All and the ruler show each window's lowest copy inside the
// fret range (and the part copy at the nut below it), not the copy 12 frets up. The whole neck with no position is unchanged.
// list (v0.63, item 176 a): the list's Rows or Cards; Cards unpin the neck (main.jsx reads data-list).
// The readout (v0.63, items 174 a and 181): its title line (‹ ›, the title, the foot's buttons) stays with the neck in
// .boardwrap; the rest (the filters named, Over's relation line, Degree in key, the run's notes) is .rdx, pinned with it while
// both fit 60 % of the window, else scrolling with the page.
export function Board({ tuning, cfg, update, globals, lead = null, boardRef = null, children = null, posInBar = true, path = null, stepCell = null, foot = null, under = null, labelOpts, lowCopies = false, desc = "scale", paneName = "Scale", nav = null, over: overIn = null, overRow = null, list = null }) {
  const { scope, arp, pos, focus, keyRoot, keyMode, arpMode, diaLabel, strGroup, mode } = cfg;
  const { labelMode, ghost, setLabelMode, setGhost, range, neckSize } = globals;
  // Frets and Neck size (Build C): the neck draws frets lo to hi at the chosen size.
  const { lo, hi } = range;
  const G = neckOf(neckSize);
  // While Over is on, the membership view replaces the window colors (item 47): the dots and the ruler draw as Neutral did.
  // Otherwise the dots carry the CAGED colors (v0.63, item 177: Dot color is gone).
  const caged = !overIn;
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
  const topOf = (p) => (keepLow ? lowestStart(root, p, lo, hi) : Infinity);
  const inReach = (f, p) => !keepLow || f <= topOf(p) + COPY_REACH;
  // Gap fill applies in a single position only: Scale and Chord (v0.23), Blues and Major and minor (Build B, TC 25 Nov).
  // Pentatonic has no gaps and stays unfilled (16 Nov); All is unchanged.
  const gaps = useMemo(() => (activePos && FILL_LAYERS.includes(scope) ? gapCells(tuning, root, scopeSet, activePos) : null), [tuning, activePos, scope, root, scopeSet]);
  // Nut substitutes apply to every layer in a single position; All is unchanged.
  const subs = useMemo(() => (activePos ? nutSubs(tuning, root, scopeSet, activePos, gaps) : null), [tuning, activePos, root, scopeSet, gaps]);
  // Focus keeps only degrees that can be lit in the current position, and strings; one that leaves is dropped (UX-13). Interlock ignores focus (UX-14).
  // Read on the whole neck (v0.64, item 191 a): Frets zooms, so sliding the window drops no picked degree.
  const litSet = new Set();
  for (let s = 0; s < tuning.strings; s++) for (let f = 0; f <= tuning.frets; f++) {
    const iv = (((tuning.open[s] + f - root) % 12) + 12) % 12;
    if (scopeSet.has(iv) && (strGroup === null || (s >= strGroup && s <= strGroup + 2)) && (!(activePos || path) || inWin(s, f))) litSet.add(iv);
  }
  const activeFocus = interlock ? [] : focus.filter((iv) => litSet.has(iv));
  useEffect(() => { if (!interlock && activeFocus.length !== focus.length) update({ focus: activeFocus }); });
  // A Position outside the frets shown moves them (v0.64, item 191 a; Build C to v0.63 dropped it). Any copy in view will do; else
  // the lowest comes into view, its added notes with it.
  const posCopies = useMemo(() => (activePos ? windowCopies(tuning, root, scopeSet, activePos, FILL_LAYERS.includes(scope)).map((c) => c.cells) : []), [tuning, activePos, scope, root, scopeSet]);
  useFit(globals, activePos ? [activePos.num, root, tonality, scope, arp, mode].join("|") : null, posCopies);
  // The tint (item 202): a scale position's notes outside its root-to-root span. Off while Over is on (no window colors then).
  const tints = useMemo(() => (activePos && scope !== "arpeggio" && !overIn ? posTint(tuning, root, scopeSet, activePos, tonality, gaps, subs) : null), [tuning, activePos, scope, root, scopeSet, tonality, gaps, subs, !overIn]);
  const focusSet = new Set(activeFocus);
  const anyFocus = activeFocus.length > 0;
  // Highlight (v0.57; v0.64, item 195 a): a row of degree tiles. None lit: every note shows; a tile, or a dot on the neck, picks a
  // degree or drops it (the link's focus). The All · Pick switch is gone. Chord tones live in Over as Scale's chord (v0.61). Off
  // while Over is on, and in All.
  const hlOff = overIn ? "Off while Over is on." : interlock ? "Off while all positions show." : null;
  const pickDeg = (iv) => update({ focus: toggle(activeFocus, iv) });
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
  // Over (v0.61): the set's root, intervals and spelling. Scale's chord is the scale's own chord tones on its root (ctSet). A
  // chosen set is spelled from its root's letter (over.js): Over-only notes take its names, as the 2 Dec record's call 5 says.
  const ov = useMemo(() => {
    if (!overIn) return null;
    if (overIn.kind === "ct") return { ...overIn, root, ivs: ctSet };
    return { ...overIn, ivs: new Set(overIvs(overIn.type)) };
  }, [overIn && overIn.kind, overIn && overIn.type, overIn && overIn.root, overIn && overIn.num, root, ctSet]);
  const ovPick = ov && ov.kind === "pick" ? ov.type : null;
  const ovRootName = !ov ? "" : ovPick ? overRootName(cfg, ov.root, ovPick) : noteName(root);
  const ovLi = ov ? (ovPick ? letterOf(ovRootName) : rootLetter) : 0;
  const ovIv = (pc) => (((pc - ov.root) % 12) + 12) % 12;
  const overHas = (pc) => !!ov && ov.ivs.has(ovIv(pc));
  const overName = (pc) => (ovPick ? overNote(ovLi, ovPick, ovIv(pc), pc) : noteName(pc));
  // A chosen run's strings and frets: Over-only notes show inside them, as inside a Position's window.
  const pathBox = useMemo(() => (path ? { strs: new Set([...path.set].map((k) => Math.floor(k / 100))), lo: path.lo, hi: path.hi } : null), [path && path.id]);

  function inPos(f, p) {
    const base = (((root - CAGED_ANCHOR + p.off) % 12) + 12) % 12;
    return ((((f - base) % 12) + 12) % 12) <= p.w && inReach(f, p);
  }
  // A gap-fill cell and a nut substitute count as inside the active position.
  // A chosen path (Build B) takes the window's place: its own cells count as inside.
  function inWin(s, f) { if (path) return path.set.has(s * 100 + f); return inPos(f, activePos) || (gaps !== null && inReach(f, activePos) && (gaps.has(s * 12 + (f % 12)) || gaps.cut.has(s * 100 + f))) || (subs !== null && subs.has(s * 100 + f)); }
  const phase = (f, p) => { const b = (((root - CAGED_ANCHOR + p.off) % 12) + 12) % 12; return ((((f - b) % 12) + 12) % 12); };

  // The neck fits the width when full-size dots fit, and scrolls below that (RS-01). Neck size (Build C) scales it; M is the
  // one size v0.43 had.
  const cellH = G.cellH;
  const dotBig = G.tile;
  const dotBase = G.small;
  // Marker labels half the marker, 600 Condensed (family spec 7.2, audit item 98 as the 12 Dec mock-up drew it); XS keeps 10 px
  // (TC 30 Nov). labelPx in guitar.js.
  const fontPx = labelPx(G);
  const COLS = neckCols(tuning, G, lo, hi);

  // Position ruler (DS-03): each window copy on the neck as a labelled span (rulerSpans).
  const ruler = useMemo(() => rulerSpans(posList, root, lo, hi, keepLow ? topOf : null), [tuning, posList, root, lo, hi, keepLow]);

  // Scroll to the chosen position when the neck scrolls (RS-03 part): the window's main copy, one fret either side, centred.
  const scrollRef = React.useRef(null);
  // A chosen path scrolls the same way, to its own frets (Build B).
  useEffect(() => {
    const el = scrollRef.current;
    if (!el || !(activePos || path) || el.scrollWidth <= el.clientWidth) return;
    // A window scrolls to its lowest copy inside the fret range (Build C).
    const w = path ? path.hi - path.lo : activePos.w;
    let b = path ? path.lo : (((root - CAGED_ANCHOR + activePos.off) % 12) + 12) % 12;
    if (!path) while (b < lo && b + 12 + w <= hi) b += 12;
    const a0 = el.querySelector(`[data-fret="${Math.max(lo, b - 1)}"]`), z0 = el.querySelector(`[data-fret="${Math.min(hi, b + w + 1)}"]`);
    if (!a0 || !z0) return;
    const box = el.getBoundingClientRect(), l = a0.getBoundingClientRect().left - box.left + el.scrollLeft, r = z0.getBoundingClientRect().right - box.left + el.scrollLeft;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // A path wider than the view starts at its first fret, so its first notes are not cut off (Build B); on a mirrored neck
    // (v0.52) the first fret is the right edge. The browser keeps the scroll inside the neck.
    const left = path && r - l > el.clientWidth ? (isMirrored(el) ? r - el.clientWidth : l) : (l + r) / 2 - el.clientWidth / 2;
    el.scrollTo({ left, behavior: smooth ? "smooth" : "auto" });
  }, [tuning, pos, root, tonality, path && path.id, lo, hi, neckSize, globals.hand]);
  const keyRel = scope === "arpeggio" && arpMode === "diatonic" && diaLabel === "key";
  const degLabel = (pc, iv) => {
    if (keyRel) {
      const ki = (((pc - keyRoot) % 12) + 12) % 12;
      return KEY_DEG[keyMode][ki] || (ki === 0 ? "1" : DEG_LABEL[ki]);
    }
    return fdeg(iv);
  };
  // Numbers from: Over root (item 84 a) numbers every note from the Over root, in the set's own degree names.
  const labelOf = (pc, iv) => {
    if (labelMode === "name") return noteName(pc, root);
    if (labelMode !== "degree") return "";
    if (ovPick && ov.num === "over") return overDeg(ovPick, ovIv(pc));
    return degLabel(pc, iv);
  };

  const renderRow = (s) => {
    const cells = [];
    for (let f = lo; f <= hi; f++) {
      const pc = (tuning.open[s] + f) % 12;
      const iv = ((pc - root) % 12 + 12) % 12;
      const inScope = scopeSet.has(iv);
      const isRoot = iv === 0;
      const isCT = ctSet.has(iv);
      let dim = false;
      if (strGroup !== null && (s < strGroup || s > strGroup + 2)) dim = true;
      // All with Octave up: Hidden: a note in no shown copy is an open square.
      if (interlock && keepLow && !posList.some((p) => inPos(f, p))) dim = true;
      if (!interlock) {
        if ((activePos || path) && !inWin(s, f)) dim = true;
        if (!ov && anyFocus && !focusSet.has(iv)) dim = true;
      }
      // Over (v0.61, the membership view, item 47; calls 3 and 4 of 2 Dec): a scale note in the Over set is shared (the large,
      // light tile: Neutral's chord-tone look), one not in it scale only (the small gray tile). A note of the Over set outside the
      // scale is Over only, a dashed outline in the text color, shown inside the window, run or string set as the scale's notes
      // are; elsewhere it is an other note (Show other notes). Neither: an other note, as without Over.
      const both = !!ov && inScope && overHas(pc);
      const oIn = !!ov && !inScope && overHas(pc) && (strGroup === null || (s >= strGroup && s <= strGroup + 2))
        && (interlock ? !(keepLow && !posList.some((p) => inPos(f, p))) : path ? pathBox.strs.has(s) && f >= pathBox.lo && f <= pathBox.hi : !activePos || inWin(s, f));
      // Fill: the position colour inside a single position. With no position and in All, Dot colour decides (Round 6b):
      // CAGED gives each note its window's colour, half and half on a diagonal where two windows share it, the lower window
      // top left (as v0.25); Neutral gives the value step (DS-05). The root (Build A) is the same tile with an ink frame inside its edge.
      // A scale position's note outside its root-to-root span (item 202): the window color's tint on a flat tile.
      const soft = tints !== null && !dim && tints.has(s * 100 + f);
      let posFill = activePos && inWin(s, f) && !ov ? (soft ? POS_SOFT : POS_COLOR)[activePos.letter] : null;
      if (!activePos && caged) {
        const hits = posList.filter((p) => inPos(f, p)).sort((a, b) => phase(f, b) - phase(f, a)).map((p) => POS_COLOR[p.letter]);
        posFill = hits.length > 1 ? `linear-gradient(var(--d135), ${hits[0]} 0 50%, ${hits[1]} 50% 100%)` : hits[0] || null;
      }
      const big = ov ? both : isCT;
      const fill = posFill || (big ? NEUTRAL_CT : NEUTRAL_OTHER);
      const sz = isRoot || big ? dotBig : dotBase;
      // A nut substitute (a window note moved from below the nut to the next lower string). v0.60 (audit item 104 a): the hatch
      // is cut, as its two stripes cannot reach 3 : 1 against each other while the label keeps 4.5 : 1 on both; the note keeps
      // its window's fill and takes a dashed ring outside its edge in the text color, the dash an open square off the filter
      // already has (DS-01), so the cue holds in every theme and either CAGED set.
      const isSub = !interlock && subs !== null && subs.has(s * 100 + f);
      // Filtered-out notes are monochrome open squares, not faded tiles (DS-01): edge outline, muted label. The root keeps a
      // heavier outline; a nut substitute keeps a dashed one.
      const ring = (w) => `${w}px ${isSub ? "dashed" : "solid"} ${THEME.edge}`;
      const face = dim
        ? { background: "transparent", border: ring(isRoot ? 3 : 1.5), color: THEME.muted }
        : { background: fill, color: labOn(fill), ...(isSub ? { outline: `2px dashed ${THEME.text}`, outlineOffset: 2 } : null) };
      // Build B: notes off the chosen path are open squares (mock-up call 3); since the labels round (TC 26 Nov, option A) they
      // keep their label in the muted colour, as every filtered-out note does. The step ‹ › stands on has an outer ring in the
      // text colour, a gap of the board's colour between (call 4). The tile keeps its own inset edge or frame.
      const stepOn = stepCell !== null && stepCell.s === s && stepCell.f === f;
      const stepRing = `0 0 0 2px ${THEME.panel2}, 0 0 0 4px ${THEME.text}`;
      const ringStyle = stepOn ? { boxShadow: dim ? stepRing : `inset 0 0 0 1px ${THEME.dotEdge}, ${stepRing}` } : null;
      const lab = labelOf(pc, iv);
      // All with Neutral dots: a faint tint of each window behind its frets, split where two windows meet (decision 6 = b).
      // With CAGED dots the dots carry the colour, so there is no tint (Round 6b). The ruler names the windows.
      let tint;
      if (interlock && !caged) {
        const hits = posList.filter((p) => inPos(f, p)).sort((a, b) => phase(f, b) - phase(f, a)).map((p) => POS_TINT[p.letter]);
        if (hits.length) tint = hits.length > 1 ? `linear-gradient(var(--d90), ${hits[0]} 0 50%, ${hits[1]} 50% 100%)` : `linear-gradient(${hits[0]}, ${hits[0]})`;
      }
      const cellBg = [tint, f === 0 && THEME.track].filter(Boolean).join(", ") || undefined;
      // The whole fret cell is the dot's hit area (A11y-W2); dots leave the tab order, Highlight's tiles do the same job (A11y-W5).
      const tappable = inScope && !interlock && !ov;
      const title = `${noteName(pc)} · ${fdeg(iv)}${soft ? " · outside root to root" : ""}`;
      cells.push(
        <div key={f} data-fret={s === 0 ? f : undefined} onClick={tappable ? () => pickDeg(iv) : undefined} className="fc relative flex items-center justify-center" style={{ height: cellH, borderInlineEnd: f === 0 ? `5px solid ${THEME.nut}` : `2px solid ${THEME.fret}`, borderInlineStart: f === lo && lo > 0 ? `2px solid ${THEME.fret}` : undefined, background: cellBg, cursor: tappable ? "pointer" : undefined }}>
          {inlayAt(tuning.strings, s, f) && <span className="inlay" style={{ width: G.inlay, height: G.inlay }} />}
          <div className="absolute left-0 right-0" style={{ top: "50%", transform: "translateY(-50%)", height: tuning.gauges[s], background: THEME.edge }} />
          {inScope && (isRoot && !dim ? (
            <button tabIndex={-1} disabled={interlock} data-root="1" data-step={stepOn ? "1" : undefined} className={"fdot mk " + ROOT + " relative flex items-center justify-center transition-all"} style={{ width: sz, height: sz, background: face.background, color: face.color, outline: face.outline, outlineOffset: face.outlineOffset, fontSize: fontPx, zIndex: 5, cursor: interlock ? "default" : "pointer", ...ringStyle }} data-sub={isSub ? "1" : undefined} title={title}>{lab}</button>
          ) : (
            <button tabIndex={-1} disabled={interlock} data-step={stepOn ? "1" : undefined} className={(dim ? "mk " : "fdot mk ") + TILE + " relative flex items-center justify-center transition-all"} style={{ width: sz, height: sz, fontSize: fontPx, fontWeight: isRoot || big ? 600 : 500, ...face, ...(soft ? flat(sz) : null), zIndex: stepOn ? 6 : isRoot ? 5 : big ? 3 : 2, cursor: interlock ? "default" : "pointer", ...ringStyle }} data-sub={isSub && !dim ? "1" : undefined} data-soft={soft ? "1" : undefined} title={title}>{lab}</button>
          ))}
          {/* Chromatic notes are bare labels with no circle, so a circle always means "in the set" (DS-06). */}
          {oIn && <div data-overonly="1" className={"mk " + TILE + " relative flex items-center justify-center"} style={{ width: dotBig, height: dotBig, boxSizing: "border-box", border: `2px dashed ${THEME.text}`, color: THEME.text, fontSize: fontPx, zIndex: 2 }} title={`${overName(pc)} · Over only`}>{labelMode === "name" ? overName(pc) : lab}</div>}
          {!inScope && !oIn && ghost && (
            <div className="absolute flex items-center justify-center mk" style={{ color: dim ? THEME.edge : THEME.muted, fontSize: Math.min(12, fontPx), zIndex: 1 }} title={noteName(pc, root)}>{labelOf(pc, iv) || <span style={{ width: 5, height: 5, borderRadius: 3, background: dim ? THEME.edge : THEME.muted }} />}</div>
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

  // Highlight's tiles: a chord's tones in formula order (Round E: Cadd9 R 3 5 9), which is low to high for every chord but the
  // add9 and add11 chords; a scale's degrees low to high.
  const degrees = scope === "arpeggio" ? [...scopeSet] : [...scopeSet].sort((a,b) => a-b);
  // One plain summary line (UX-07): "G7", "B diminished", "A minor pentatonic".
  const rootName = noteName(root, root);
  const summary = scope === "arpeggio"
    ? (arp === "triad" ? `${rootName} ${tonality}` : arp === "dim" ? `${rootName} diminished` : arp === "aug" ? `${rootName} augmented` : rootName + QUAL_NAME[arp])
    : scope === "scale" ? `${rootName} ${modeTitle(mode)}`
    : scope === "blended" ? `${rootName} major and minor pentatonic`
    : `${rootName} ${tonality} ${scope}`;

  // What is on, named in the readout (item 124 a): the run or position, then View's Strings, Highlight and Other notes. Each is
  // cleared where it is set (item 196 a: the Show sheet, its chips and its Clear all are gone).
  const named = [
    path ? path.chip : interlock ? "All positions" : activePos && `Position ${activePos.num} ${activePos.letter}`,
    strGroup !== null && `Strings ${SET_NAME[strGroup]}`,
    anyFocus && !ov && `Picked ${activeFocus.slice().sort((a,b) => degrees.indexOf(a) - degrees.indexOf(b)).map((iv) => degLabel((root + iv) % 12, iv)).join(" ")}`,
    ghost && "Other notes",
  ].filter(Boolean).join(" · ");
  // Over in the readout (item 124 a; the 2 Dec relation line): the title names the set ("E major pentatonic · over A major
  // pentatonic"); a line under the title and buttons, the readout's full width, lists shared, scale only and Over only, each led
  // by its mark, the names spelled as on the neck and the degrees numbered from the root Numbers from names (call 5).
  const ovName = !ov ? "" : ovPick ? overTypeName(ovRootName, ovPick) : ctName(ovRootName, ctSet);
  const summaryX = ov ? `${summary} · over ${ovName}` : summary;
  let rel = null;
  if (ov) {
    const from = ov.num === "over" ? ov.root : root;
    const deg = (pc) => (ovPick && ov.num === "over" ? overDeg(ovPick, ovIv(pc)) : fdeg((((pc - root) % 12) + 12) % 12));
    const ord = (a) => a.sort((x, y) => ((((x - from) % 12) + 12) % 12) - ((((y - from) % 12) + 12) % 12));
    const inS = (pc) => scopeSet.has((((pc - root) % 12) + 12) % 12);
    const pcs = [...Array(12).keys()];
    rel = [["both", "Shared", ord(pcs.filter((pc) => inS(pc) && overHas(pc))), noteName], ["so", "Scale only", ord(pcs.filter((pc) => inS(pc) && !overHas(pc))), noteName],
      ["oo", "Over only", ord(pcs.filter((pc) => !inS(pc) && overHas(pc))), overName]]
      .filter(([, , a]) => a.length).map(([k, t, a, nm]) => ({ k, t, names: a.map(nm).join(" "), degs: a.map(deg).join(" ") }));
  }
  const neckEl = (
    <div ref={scrollRef} className="neck overflow-x-auto" style={{ background: THEME.panel2 }}>
      <div className="grid ngrid" style={{ gridTemplateColumns: COLS, width: "100%", minWidth: "min-content" }}>
        {Array.from({ length: tuning.strings }, (_, s) => renderRow(s))}
        <div />
        {/* Fret numbers: 12 px; marker frets in ink, the rest muted. */}
        {Array.from({ length: hi - lo + 1 }, (_, i) => lo + i).map((f) => <div key={"n" + f} className={"fnum" + (MARKERS[f] ? " mark" : "")}>{f}</div>)}
        {/* Position ruler (DS-03, A11y-W3): color for the chosen position and in All (Round 6b), and for a chosen path's windows
            (Build B). v0.60 (audit item 97 a, mock-up C): with no position or path chosen, each span takes its window's color
            whenever the dots carry window colors (Dot color: CAGED), so the ruler is the key to the colors on the neck; gray
            with Neutral dots, and for the windows a chosen position or path leaves out (their dots are open squares). */}
        {rulerCells(tuning, ruler, lo, hi, (sp) => interlock || (activePos !== null && sp.p.num === activePos.num) || (path !== null && path.wins.includes(sp.p.num)) || (caged && activePos === null && path === null))}
      </div>
    </div>
  );
  const pane = globals.pane || 1;
  return (
    <div className="view" data-pane={pane} data-list={list || undefined}>
      {/* The neck and the readout's title line, pinned in Rows (main.jsx); the rest of the readout under it (.rdx) is pinned with
          them while both fit 60 % of the window, else it scrolls (v0.63, item 174 a). */}
      <div ref={boardRef} className="boardwrap">
        {neckEl}
        <div className="readout" data-readout data-over={ov ? "1" : undefined}>
          {nav && <span className="rd-n" data-rdnav>{nav}</span>}
          <div className="rd-t">
            {/* With Over on, the set has a title line of its own under the scale's, so each fits a phone's readout. */}
            <b className="rd-m" data-summary>{summary}{ov && <span className="sr-only"> · </span>}</b>
            {ov && <b className="rd-m rd-o" data-oversum>over {ovName}</b>}
          </div>
          {foot && <span className="rd-b">{foot}</span>}
        </div>
      </div>
      <div className="rdx">
        {((!ov || named) || rel) && (
          <div className="rdx-p">
            {/* With Over on, the filters are still named when any is on; "Whole neck" gives way to the relation line. */}
            {(!ov || named) && <span className="rd-s" data-named>{named || "Whole neck"}</span>}
            {rel && (
              <p className="rd-rel" data-relline>
                {rel.map((g, i) => (
                  <span key={g.k} className="relseg" data-rel={g.k}>
                    {i > 0 && <span className="sr-only">; </span>}
                    <span className={"relsw relsw-" + g.k} aria-hidden="true" />
                    <span><b>{g.t}</b> {g.names} <span className="reldeg">({g.degs})</span></span>
                  </span>
                ))}
              </p>
            )}
          </div>
        )}
        {ov && overRow}
        {under}
      </div>
      <div className="cw">
        <div className="pane">
          <p className="vdesc" data-desc={desc}>{DESC[desc]}</p>
          <PaneTabs names={[paneName, "View"]} value={pane} onChange={globals.setPane} />
        </div>
        <Bar label="Choose" pane={1}>{lead}</Bar>
        <Bar label="View" pane={2}>
          {posInBar && <Grp cap="Position"><PosTiles posList={posList} pos={interlock ? "all" : pos} onPick={(v) => { update({ pos: v }); globals.askFit(); }} /></Grp>}
          <FretsGrp globals={globals} />
          <LabelsGrp value={labelMode} set={setLabelMode} opts={labelOpts} />
          {/* Strings (item 197 a): one three-string set; notes on the other strings turn to open squares. A dropdown, as the lists'
              own Strings filters are; Harmony's, stepped often as a main choice of four, stays segmented. */}
          <Grp cap="Strings" data-strings><Sel label="Strings" value={strGroup === null ? "" : strGroup} options={[["", "All strings"], ...SET_NAME.map((l, g) => [g, l])]} onChange={(v) => update({ strGroup: v === "" ? null : +v })} /></Grp>
          <Grp cap="Highlight" data-highlight under={hlOff && <p className="fdesc">{hlOff}</p>}>
            <div className="picks" data-pick style={{ "--n": degrees.length > 7 ? Math.ceil(degrees.length / 2) : degrees.length, "--nw": degrees.length }}>
              {degrees.map((iv) => (
                <button key={iv} type="button" disabled={!!hlOff || !litSet.has(iv)} aria-pressed={!hlOff && focusSet.has(iv)} onClick={() => pickDeg(iv)} className={"ptile" + (ctSet.has(iv) ? " ct" : "")}>
                  {degLabel((root + iv) % 12, iv)}<small>{noteName((root + iv) % 12, root)}</small>
                </button>
              ))}
            </div>
          </Grp>
          <Grp cap="Other notes"><Toggle on={ghost} onClick={() => setGhost(!ghost)} data-ghost>Show other notes</Toggle></Grp>
        </Bar>
        {/* The list under the neck and the controls, full width (spec 3.8.5). */}
        {children}
      </div>
    </div>
  );
}
