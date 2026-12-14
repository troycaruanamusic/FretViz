// FretViz · the board: gap fill, nut substitutes, the neck with its summary row, and the bar's filter groups. The
// Scale tab draws it with the scale layers, the Chord tab's All positions with the chord (Build A).
import React, { useMemo, useEffect, useState } from "../../core/react.js";
import { THEME } from "../../core/theme.js";
import { toggle } from "../../core/util.js";
import { NOTES_SHARP, NOTES_FLAT, LETTERS } from "../../core/notes.js";
import { DEG_LABEL, DEG_OVERRIDE, MODE_NAME, modeTitle, KEY_DEG, MODE_IV, MODE_Q, scaleCT, scopeIntervals } from "../../core/scales.js";
import { accs, spellAt, keySpelling, autoLetter, neckLetter } from "../../core/spelling.js";
import { QUAL_NAME } from "../../core/chords.js";
import { Seg, Track, SegCtl, Btn, Bar, Grp, Sel, LabelsGrp, Chip, ClearAll, Toggle, ArrowBtn, Sheet, PaneTabs, Icon } from "../../core/ui.jsx";
import { MARKERS, inlayAt, neckOf, neckCols, fretKind, windowKey, labelPx, rangeOf } from "./guitar.js";
import { NEUTRAL_CT, NEUTRAL_OTHER, POS_COLOR, POS_TINT, POS_MAJOR, POS_MINOR, CAGED_ANCHOR } from "./caged.js";
import { TILE, ROOT, labOn } from "../../core/marker.js";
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
// Dot color (v0.57–v0.62: CAGED · Neutral) is gone (TC 14 Dec, item 177): the dots always carry their window's CAGED color, split
// where two windows share a note; the palette (Standard or Color-safe) stays in Settings. Over keeps its membership view.
// A Filter group (v0.57): the caption, the control, anything under it (Pick's tiles) and one muted line on what it does.
function FGrp({ cap, id, desc, children, under = null }) {
  return (
    <div className="bgrp" role="group" aria-label={cap} aria-describedby={id}>
      <p className="cap" aria-hidden="true">{cap}</p>
      <div className="bctl">{children}</div>
      {under}
      <p id={id} className="fdesc">{desc}</p>
    </div>
  );
}
// Position as pick tiles (selector table: musical objects by sight): Off, the five windows (letter over number, the window
// color as a bar under them) and All. A radio group; arrow keys move and choose.
export function PosTiles({ posList, pos, onPick, fits }) {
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
        <button key={String(v)} type="button" role="radio" aria-checked={pos === v} tabIndex={pos === v ? 0 : -1} disabled={p !== null && !fits(p)}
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
// A window shows in the fret range when one of its copies, added notes included, lies wholly inside it (Build C). The Scale
// list's window rows and the board's Position use this one rule.
export const winFits = (tuning, root, set, p, fill, r) => windowCopies(tuning, root, set, p, fill).some((c) => c.cells.every((x) => x.f >= r.lo && x.f <= r.hi));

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

// The neck's block (v0.63, TC 14 Dec, items 174 a and 176 a), shared by every pinned view (Scale, Chord · Arpeggio, Chord ·
// Voicing, Harmony · Chords): .boardwrap holds the neck and the readout's first row (‹ › at its left, the title with its filter
// line, the button at the right, item 181); .rdmore, right after it, holds the rest of the readout (Over's relation line) and the
// rows pinned under it (a run's notes, Degree in key, In key's strip). main.jsx pins them in Rows and in the views with no list:
// both while the whole block takes 60 % of the window height or less; past that only .boardwrap, so the rest scrolls; neither
// in Cards (176 a: a card tap scrolls up to the neck) or when the neck and its first row alone pass 75 % (a phone on its side,
// item 184).
export function NeckBlock({ boardRef = null, neck, readout, more = null }) {
  return (
    <React.Fragment>
      <div ref={boardRef} className="boardwrap">{neck}{readout}</div>
      <div className="rdmore" data-rdmore>{more}</div>
    </React.Fragment>
  );
}

// The board (design build, 13 Dec 2026; family spec 3.8 and the 12 Dec conformity mock-up): the neck first, pinned with its
// readout directly under it (one panel line: what is on the neck, the active filters named, the readout's buttons); then the
// view's sentence and, on a phone, the pane tabs (the tab's name · View); then the two control bars, Choose (lead: the tab's
// own groups) and View (Position on the Chord tab, Frets, Labels, Show); the list under all of them (children).
// Show (Filter to v0.62, renamed by item 178 a now the lists have their own Filter) is a sheet; its filters are named in the
// readout and cleared in the sheet (TC 13 Dec, item 124 a).
// Build B (Scale tab): path, a chosen path on the neck ({ set of s * 100 + fret, wins, lo, hi, chip }); stepCell, the note ‹ ›
// stands on (ringed); onClearPath clears it. foot: the readout's button at the right of its title line (Whole neck, item 181;
// ☆ left with Saved, item 180); under: a row pinned under the readout (the chosen path's notes). desc: the view's sentence
// (desc.jsx); paneName: the first pane tab's name. cards: the list is in Cards, so the neck is not pinned (item 176 a).
// labelOpts: the Labels control's options (the Chord tab names Degrees Intervals).
// nav (v0.61, TC 13 Dec): the readout's ‹ › through the list, at its left end directly under the neck, so stepping sits where
// the eye leaves the neck; foot keeps Whole neck at the right.
// over (v0.61, Scale tab only; over.js overOf): the Over set, or null; overRow: Degree in key, pinned under the readout while
// Over is on (items 82 a, 129 a).
// lowCopies (v0.49, Scale tab, Octave up: Hidden): a Position, All and the ruler show each window's lowest copy inside the
// fret range (and the part copy at the nut below it), not the copy 12 frets up. The whole neck with no position is unchanged.
export function Board({ tuning, cfg, update, globals, lead = null, boardRef = null, children = null, posInBar = true, path = null, stepCell = null, onClearPath = null, foot = null, under = null, labelOpts, lowCopies = false, desc = "scale", paneName = "Scale", nav = null, over: overIn = null, overRow = null, cards = false }) {
  const { scope, arp, pos, focus, keyRoot, keyMode, arpMode, diaLabel, strGroup, mode } = cfg;
  const { labelMode, ghost, more, setLabelMode, setGhost, setMore, range, neckSize } = globals;
  // Frets and Neck size (Build C): the neck draws frets lo to hi at the chosen size.
  const { lo, hi } = range;
  const G = neckOf(neckSize);
  // The dots carry their window colors (item 177: always CAGED), except while Over is on: the membership view replaces them
  // (item 47) and the ruler is gray.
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
  const litSet = new Set();
  for (let s = 0; s < tuning.strings; s++) for (let f = lo; f <= hi; f++) {
    const iv = (((tuning.open[s] + f - root) % 12) + 12) % 12;
    if (scopeSet.has(iv) && (strGroup === null || (s >= strGroup && s <= strGroup + 2)) && (!(activePos || path) || inWin(s, f))) litSet.add(iv);
  }
  const activeFocus = interlock ? [] : focus.filter((iv) => litSet.has(iv));
  useEffect(() => { if (!interlock && activeFocus.length !== focus.length) update({ focus: activeFocus }); });
  // A Position none of whose copies lies inside the fret range is dropped (Build C), as Focus drops a degree. v0.60 (audit item
  // 100 a): while Frets is fitted to the screen (a link with no Frets value), a window slides up to the lowest place that holds
  // the link's Position instead, so a lesson link's position opens whole on a phone.
  const posFits = (p) => range.full || winFits(tuning, root, scopeSet, p, FILL_LAYERS.includes(scope), range);
  useEffect(() => {
    if (!activePos || posFits(activePos)) return;
    if (globals.fitted && range.n) {
      for (let l = 0; l + range.n - 1 <= range.top; l++) {
        const r = rangeOf(tuning, windowKey(range.n, l));
        if (winFits(tuning, root, scopeSet, activePos, FILL_LAYERS.includes(scope), r)) { globals.fitTo(r.key); return; }
      }
    }
    update({ pos: null });
  });
  const focusSet = new Set(activeFocus);
  const anyFocus = activeFocus.length > 0;
  // Highlight (v0.57, TC 30 Nov, HANDOFF §4 items 32–33): All · Pick (the picked degrees are the link's focus); Pick with
  // nothing picked yet is this board's own state. v0.61 (items 45–48): Chord tones left Highlight on the Scale tab for Over's
  // Scale's chord (an old notes=ct link opens as that, url.js), as the Chord tab already had no Chord tones. Off while Over is on.
  const [pickOn, setPickOn] = useState(false);
  const hasCT = scope !== "arpeggio";
  const hl = interlock || overIn ? "all" : anyFocus || pickOn ? "pick" : "all";
  const setHl = (v) => {
    setPickOn(v === "pick");
    if (v !== "pick" && focus.length) update({ focus: [] });
  };
  const pickDeg = (iv) => { setPickOn(true); update({ focus: toggle(activeFocus, iv) }); };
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
      let posFill = activePos && inWin(s, f) && !ov ? POS_COLOR[activePos.letter] : null;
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
      // The whole fret cell is the dot's hit area (A11y-W2); dots leave the tab order, the Focus chips do the same job (A11y-W5).
      const tappable = inScope && !interlock && !ov;
      const title = `${noteName(pc)} · ${fdeg(iv)}`;
      cells.push(
        <div key={f} data-fret={s === 0 ? f : undefined} onClick={tappable ? () => pickDeg(iv) : undefined} className="fc relative flex items-center justify-center" style={{ height: cellH, borderInlineEnd: f === 0 ? `5px solid ${THEME.nut}` : `2px solid ${THEME.fret}`, borderInlineStart: f === lo && lo > 0 ? `2px solid ${THEME.fret}` : undefined, background: cellBg, cursor: tappable ? "pointer" : undefined }}>
          {inlayAt(tuning.strings, s, f) && <span className="inlay" style={{ width: G.inlay, height: G.inlay }} />}
          <div className="absolute left-0 right-0" style={{ top: "50%", transform: "translateY(-50%)", height: tuning.gauges[s], background: THEME.edge }} />
          {inScope && (isRoot && !dim ? (
            <button tabIndex={-1} disabled={interlock} data-root="1" data-step={stepOn ? "1" : undefined} className={"fdot mk " + ROOT + " relative flex items-center justify-center transition-all"} style={{ width: sz, height: sz, background: face.background, color: face.color, outline: face.outline, outlineOffset: face.outlineOffset, fontSize: fontPx, zIndex: 5, cursor: interlock ? "default" : "pointer", ...ringStyle }} data-sub={isSub ? "1" : undefined} title={title}>{lab}</button>
          ) : (
            <button tabIndex={-1} disabled={interlock} data-step={stepOn ? "1" : undefined} className={(dim ? "mk " : "fdot mk ") + TILE + " relative flex items-center justify-center transition-all"} style={{ width: sz, height: sz, fontSize: fontPx, fontWeight: isRoot || big ? 600 : 500, ...face, zIndex: stepOn ? 6 : isRoot ? 5 : big ? 3 : 2, cursor: interlock ? "default" : "pointer", ...ringStyle }} data-sub={isSub && !dim ? "1" : undefined} title={title}>{lab}</button>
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

  // Focus chips: a chord's tones in formula order (Round E: Cadd9 R 3 5 9), which is low to high for every chord but the
  // add9 and add11 chords; a scale's degrees low to high.
  const degrees = scope === "arpeggio" ? [...scopeSet] : [...scopeSet].sort((a,b) => a-b);
  // One plain summary line (UX-07): "G7", "B diminished", "A minor pentatonic".
  const rootName = noteName(root, root);
  const summary = scope === "arpeggio"
    ? (arp === "triad" ? `${rootName} ${tonality}` : arp === "dim" ? `${rootName} diminished` : arp === "aug" ? `${rootName} augmented` : rootName + QUAL_NAME[arp])
    : scope === "scale" ? `${rootName} ${modeTitle(mode)}`
    : scope === "blended" ? `${rootName} major and minor pentatonic`
    : `${rootName} ${tonality} ${scope}`;

  // Active filters as chips, each with ✕, and Clear all beside them while any is on (UX-12; Build A, streamline item 3).
  // Focus shows here too (UX-17).
  const chips = [
    path && [path.chip, onClearPath],
    interlock ? ["All positions", () => update({ pos: null })] : activePos && [`Position ${activePos.num} ${activePos.letter}`, () => update({ pos: null })],
    strGroup !== null && [`Strings ${["1–3","2–4","3–5","4–6"][strGroup]}`, () => update({ strGroup: null })],
    anyFocus && !ov && [`Picked ${activeFocus.slice().sort((a,b) => degrees.indexOf(a) - degrees.indexOf(b)).map((iv) => degLabel((root + iv) % 12, iv)).join(" ")}`, () => update({ focus: [] })],
  ].filter(Boolean);
  // The Show sheet's own filters (Filter to v0.62): Strings, Highlight (Pick) and Other notes. Its Clear all clears them; a path
  // or a Position is cleared where it was chosen (Whole neck, Position: Off).
  const fcount = (strGroup !== null ? 1 : 0) + (anyFocus && !ov ? 1 : 0) + (ghost ? 1 : 0);
  const clearFilters = () => { update({ strGroup: null, focus: [] }); setPickOn(false); setGhost(false); };
  // Over in the readout (item 124 a; the 2 Dec relation line): the title names the set ("E major pentatonic · over A major
  // pentatonic"); a line under the title and buttons, the readout's full width, lists shared, scale only and Over only, each led
  // by its mark, the names spelled as on the neck and the degrees numbered from the root Numbers from names (call 5).
  const ovName = !ov ? "" : ovPick ? overTypeName(ovRootName, ovPick) : ctName(ovRootName, ctSet);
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
            whenever the dots carry window colors (always since v0.63, item 177, except while Over is on), so the ruler is the
            key to the colors on the neck; gray while Over is on, and for the windows a chosen position or path leaves out (their
            dots are open squares). */}
        {rulerCells(tuning, ruler, lo, hi, (sp) => interlock || (activePos !== null && sp.p.num === activePos.num) || (path !== null && path.wins.includes(sp.p.num)) || (caged && activePos === null && path === null))}
      </div>
    </div>
  );
  const named = [...chips.map(([t]) => t), ghost && "Other notes"].filter(Boolean).join(" · ");
  const pane = globals.pane || 1;
  const filterChips = chips.filter(([t]) => !(path && t === path.chip) && !/^Position |^All positions$/.test(t));
  const readout = (
    <div className={"readout" + (foot ? " keep" : "")} data-readout data-over={ov ? "1" : undefined}>
      {nav && <span className="rd-n" data-rdnav>{nav}</span>}
      <div className="rd-t">
        {/* With Over on, the set has a title line of its own under the scale's, so each fits a phone's readout. */}
        <b className="rd-m" data-summary>{summary}{ov && <span className="sr-only"> · </span>}</b>
        {ov && <b className="rd-m rd-o" data-oversum>over {ovName}</b>}
        {/* With Over on, the filters are still named when any is on; "Whole neck" gives way to the relation line. */}
        {(!ov || named) && <span className="rd-s" data-named>{named || "Whole neck"}</span>}
      </div>
      {foot && <span className="rd-b">{foot}</span>}
    </div>
  );
  // Over's relation line (v0.61), the readout's full width under its first row; since v0.63 in .rdmore, so it scrolls away
  // when the whole block would pass 60 % of the window (item 174 a).
  const more2 = (rel || (ov && overRow) || under) && (
    <React.Fragment>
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
      {ov && overRow}
      {under}
    </React.Fragment>
  );
  return (
    <div className="view" data-pane={pane} data-cards={cards ? "" : undefined}>
      <NeckBlock boardRef={boardRef} neck={neckEl} readout={readout} more={more2} />
      <div className="cw">
        <div className="pane">
          <p className="vdesc" data-desc={desc}>{DESC[desc]}</p>
          <PaneTabs names={[paneName, "View"]} value={pane} onChange={globals.setPane} />
        </div>
        <Bar label="Choose" pane={1}>{lead}</Bar>
        <Bar label="View" pane={2}>
          {posInBar && <Grp cap="Position"><PosTiles posList={posList} pos={interlock ? "all" : pos} fits={posFits} onPick={(v) => update({ pos: v })} /></Grp>}
          <FretsGrp globals={globals} />
          <LabelsGrp value={labelMode} set={setLabelMode} opts={labelOpts} />
          <Grp cap="Strings, highlight, other notes">
            <Btn onClick={() => setMore(true)} aria-haspopup="dialog" aria-expanded={!!more} data-showbtn>Show{fcount > 0 && <span className="badge" aria-label={`${fcount} on`}>{fcount}</span>}</Btn>
          </Grp>
        </Bar>
        {more && (
          <Sheet title="Show" id="show" onDone={() => setMore(false)} head={fcount > 0 ? <ClearAll onClick={clearFilters} /> : null}>
            {filterChips.length > 0 && <div className="schips" data-fchips>{filterChips.map(([t, clear]) => <Chip key={t} text={t} onClear={clear} />)}</div>}
            <Bar label="Show">
              <FGrp cap="Strings" id="fd-str" desc="One three-string set; notes on the other strings turn to open squares.">
                <Track label="Strings">
                  <Seg active={strGroup === null} onClick={() => update({ strGroup: null })}>All</Seg>
                  {[[0,"1–3"],[1,"2–4"],[2,"3–5"],[3,"4–6"]].map(([g,l]) => <Seg key={g} active={strGroup === g} onClick={() => update({ strGroup: g })}>{l}</Seg>)}
                </Track>
              </FGrp>
              {/* Pick shows the degrees as toggle tiles (chord tones in ink, the rest muted); a tile or a dot on the neck picks
                  or releases a degree. In All, Highlight is off, as Tones and Focus were (IA-01). */}
              <FGrp cap="Highlight" id="fd-hl"
                desc={ov ? "Off while Over is on." : interlock ? "Off in All: every window's notes are shown." : hasCT ? "Pick: degrees chosen below or by tapping dots; the rest turn to open squares." : "Pick: chord tones chosen below or by tapping dots; the rest turn to open squares."}
                under={hl === "pick" && (
                  <div className="picks" data-pick>
                    {degrees.map((iv) => {
                      const focused = focusSet.has(iv), ct = ctSet.has(iv), off = !litSet.has(iv);
                      return (
                        <button key={iv} type="button" disabled={off} aria-pressed={focused} onClick={() => pickDeg(iv)} className={"ptile" + (ct ? " ct" : "")}>
                          {degLabel((root + iv) % 12, iv)}<small>{noteName((root + iv) % 12, root)}</small>
                        </button>
                      );
                    })}
                  </div>
                )}>
                <Track label="Highlight">
                  <Seg active={hl === "all"} disabled={interlock || !!ov} onClick={() => setHl("all")}>All</Seg>
                  <Seg active={hl === "pick"} disabled={interlock || !!ov} onClick={() => setHl("pick")}>Pick</Seg>
                </Track>
              </FGrp>
              <FGrp cap="Other notes" id="fd-oth" desc={`Notes outside the ${hasCT ? "scale" : "chord"}, as plain labels.`}>
                <Toggle on={ghost} onClick={() => setGhost(!ghost)} data-ghost>Show other notes</Toggle>
              </FGrp>
            </Bar>
          </Sheet>
        )}
        {/* The list under the neck and the controls, full width (spec 3.8.5). */}
        {children}
      </div>
    </div>
  );
}
