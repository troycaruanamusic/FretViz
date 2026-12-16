// FretViz · the Scale tab's list (Build B, E9 model; mock-up of 25 Nov, calls 1, 3 and 4): Runs | Positions, sortable
// columns, the Runs filters (Strings, Set, Octaves, Starts on, Span), Rows | Cards, Octave up (v0.49), and the panel under the neck with ▲ ▼ (the
// row before or after) and ‹ › (the chosen path's notes, low to high). Position left the bar for this list (call 1):
// a window row sets the board's Position as the bar did (all copies, gap fill; TC 25 Nov), All keeps the five together.
import React, { useMemo, useEffect, useState } from "../../core/react.js";
import { THEME } from "../../core/theme.js";
import { modeTitle, scopeIntervals } from "../../core/scales.js";
import { atScale } from "../../core/atlas.jsx";
import { SegCtl, Btn, Bar, Grp, Sel, Stepper, ArrowBtn, Toggle, Icon } from "../../core/ui.jsx";
import { ListFilter } from "./listfilter.jsx";
import { ListFoot } from "./listfoot.jsx";
import { TILE, ROOT, labOn, flat } from "../../core/marker.js";
import { MARKERS, inlayAt, inRange } from "./guitar.js";
import { POS_COLOR, POS_SOFT, POS_MAJOR, POS_MINOR, CAGED_ANCHOR, NEUTRAL_CT, winsAt, coverWins } from "./caged.js";
import { FILL_LAYERS, windowCopies, gapCells, posTint } from "./neck.jsx";
import { pathScale, scalePaths, scale3nps } from "./paths.js";

// v0.49 (TC 29 Nov): pspan is an exact span in frets ("any" or a number; was "≤ 5"); pcopy Octave up: "low" hides a copy 12
// frets above another that is shown, "all" shows every copy.
// v0.50 (TC 29 Nov): runs start on the root only (Starts on: Any note is gone). Strings is one menu in string numbers, as on
// the Chord tab: "all", "n3" (any three strings), or a set, "2-4" (strings 2 to 4) or "5" (string 5 alone).
export const PATH_DEFAULTS = { pl: "runs", pid: null, pstep: 0, psort: "lo", pdesc: false, pstr: "all", poct: 1, pspan: "any", pview: "rows", pcopy: "low" };
const FILTER_KEYS = ["pstr", "poct", "pspan"];
const COUNT_WORD = { 1: "one string", 2: "two strings", 3: "three strings", 5: "five strings", 6: "six strings" };
const setTok = (a, b) => (a === b ? String(a) : `${a}-${b}`);
const setsOf = (strings, k) => Array.from({ length: strings - k + 1 }, (_, i) => setTok(i + 1, i + k));
// The Strings menu for 1 or 2 octaves: per string count, Any, then each adjacent set.
export function strMenu(strings, oct) {
  const ks = oct === 1 ? [1, 2, 3] : [5, 6];
  return [["all", "All"], ...ks.map((k) => ({ group: COUNT_WORD[k][0].toUpperCase() + COUNT_WORD[k].slice(1),
    items: [...(k < strings ? [["n" + k, `Any ${k} string${k === 1 ? "" : "s"}`]] : []), ...setsOf(strings, k).map((t) => [t, t.replace("-", "–")])] }))];
}
export const pathStrOk = (oct, v, strings = 6) => strMenu(strings, oct).some((o) => (Array.isArray(o) ? o[0] === v : o.items.some(([k]) => k === v)));
// A row's strings as numbers: lowest number first, "2–4", or one number.
const strNums = (strs) => { const ns = strs.map((s) => s + 1); return [Math.min(...ns), Math.max(...ns)]; };
const strMatch = (tok, r) => {
  if (tok === "all") return true;
  if (tok[0] === "n") return r.strs.length === +tok.slice(1);
  const [a, b = a] = tok.split("-").map(Number), [x, y] = strNums(r.strs);
  return x === a && y === b;
};
// Octave up: Hidden. A row whose first note is 12 frets above the first note of a row with the same shape is left out.
const dropUp = (rows) => {
  const ids = new Set(rows.map((r) => r.id));
  return rows.filter((r) => { const c = r.cells[0]; return !(c && c.f >= 12 && ids.has(`${c.s}-${c.f - 12}-${r.counts.join("")}`)); });
};
const PAGE = { rows: 120, cards: 24 };
const COUNT = ["", "One string", "Two strings", "Three strings"];

// A cell's fill: its window colour, split half and half where two windows hold it (mock-up call 3).
export const winFill = (ws) => (ws.length > 1 ? `linear-gradient(var(--d135), ${POS_COLOR[ws[0].letter]} 0 50%, ${POS_COLOR[ws[1].letter]} 50% 100%)` : ws.length ? POS_COLOR[ws[0].letter] : NEUTRAL_CT);

// The scale the list and the panel read: names and degrees as the neck spells them.
export function listScale(cfg) {
  const sc = pathScale(cfg);
  const at = atScale(cfg.keyRoot, cfg.keyMode, cfg.scope, cfg.mode, cfg.keySpell);
  const title = cfg.scope === "scale" ? `${at.rootName} ${modeTitle(cfg.mode)}` : cfg.scope === "blended" ? `${at.rootName} major and minor pentatonic` : `${at.rootName} ${cfg.keyMode} ${cfg.scope}`;
  return { sc, at, title };
}

// A row: a path, a window or All, with its columns.
function decorate(tuning, root, posList, item, at) {
  const order = (s) => tuning.openAbs[s];
  const strsLow = item.strs;
  const c0 = item.cells[0];
  const wins = item.win ? [item.win] : coverWins(root, posList, item.cells);
  const kindOrd = item.all ? -1 : item.win ? 0 : item.kind === "3nps" ? 1 : item.oct === 2 ? 3 : 2;
  const name = item.all ? "All positions" : item.win ? `Position ${item.win.num} ${item.win.letter}` : item.kind === "3nps" ? "3 per string" : item.oct === 2 ? "Two octaves" : COUNT[strsLow.length];
  return {
    ...item, wins, kindOrd, name,
    strsTxt: strsLow.length ? ((n) => setTok(n[0], n[1]).replace("-", "–"))(strNums(strsLow)) : "",
    nps: item.counts.join("-"),
    fretsTxt: item.lo === item.hi ? String(item.lo) : `${item.lo}–${item.hi}`,
    startTxt: c0 ? `${c0.s + 1} · ${at.deg(c0.iv)}` : "",
    startKey: c0 ? [order(c0.s), c0.iv] : [0, 0],
  };
}

const SORTS = {
  path: (r) => [r.kindOrd, r.strs.length],
  strs: (r) => [r.strs.length, r.lowOrd],
  nps: (r) => [r.nps],
  lo: (r) => [r.lo, r.hi],
  span: (r) => [r.span, r.lo],
  start: (r) => r.startKey,
  pos: (r) => [r.wins.length ? r.wins[0].num : 0, r.wins.length],
};
// The Source column (Generated, CAGED window, Yours) left the list in v0.49 (TC 29 Nov: for development only).
const COLS = [["path", "Path"], ["strs", "Strings"], ["nps", "Per string"], ["lo", "Frets"], ["span", "Span"], ["start", "Starts"], ["pos", "Position"]];
const cmpKey = (a, b) => { for (let i = 0; i < a.length; i++) { if (a[i] < b[i]) return -1; if (a[i] > b[i]) return 1; } return 0; };

// Every row the Scale tab can list for this state, and the chosen one. The chosen path is found among all of the scale's
// paths, so a filter that hides its row leaves it on the neck.
// The rows cover the whole neck (v0.64, item 191 a; Build C to v0.63 kept only what fitted Frets). range, the frets shown, only
// picks which copy of a chosen window the notes row steps through: the one in view.
export function usePathRows(tuning, cfg, at, range) {
  const { keyRoot: root, keyMode, scope, mode } = cfg;
  const { sc, at: names, title } = useMemo(() => listScale(cfg), [root, keyMode, scope, mode, cfg.keySpell]);
  const posList = keyMode === "major" ? POS_MAJOR : POS_MINOR;
  const oct = at.poct, start = "root", low = at.pcopy !== "all";
  const strF = pathStrOk(oct, at.pstr, tuning.strings) ? at.pstr : "all";
  // The layer's own set (Major and minor has no paths, but its windows are listed), as the neck reads it.
  const layerSet = useMemo(() => new Set(scopeIntervals(keyMode, scope, "triad", mode)), [keyMode, scope, mode]);
  const lowOrd = (r) => { const order = [...Array(tuning.strings).keys()].sort((a, b) => tuning.openAbs[a] - tuning.openAbs[b]); return order.indexOf(r.strs[0]); };
  const runs = useMemo(() => {
    if (!sc) return [];
    const all = scalePaths(tuning, root, sc, oct, start);
    return (low ? dropUp(all) : all).map((p) => { const r = decorate(tuning, root, posList, p, names); r.lowOrd = lowOrd(r); return r; });
  }, [tuning, root, sc, oct, start, posList, names, low]);
  const positions = useMemo(() => {
    const wins = posList.map((p) => {
      // The window's copies on the neck (its lowest and the one 12 up where it ends by the last fret); the row's notes are the
      // lowest's. tint: its notes outside root to root (item 202), for its card.
      const base = (((root - CAGED_ANCHOR + p.off) % 12) + 12) % 12;
      const fill = FILL_LAYERS.includes(scope), copies0 = windowCopies(tuning, root, layerSet, p, fill);
      const fits = low ? copies0.slice(0, 1) : copies0;
      if (!fits.length) return null;
      const cells = fits[0].cells;
      const strs = [], counts = [];
      [...Array(tuning.strings).keys()].sort((a, b) => tuning.openAbs[a] - tuning.openAbs[b]).forEach((s) => {
        const k = cells.filter((c) => c.s === s).length;
        if (k) { strs.push(s); counts.push(k); }
      });
      const fs = cells.map((c) => c.f), lo = Math.min(...fs), hi = Math.max(...fs);
      const copies = fits.map((c) => base + c.k);
      const r = decorate(tuning, root, posList, { id: "w" + p.num, win: p, cells, strs, counts, lo, hi, span: hi - lo, copies, all0: copies0.map((c) => c.cells),
        tint: posTint(tuning, root, layerSet, p, keyMode, fill ? gapCells(tuning, root, layerSet, p) : null) }, names);
      r.fretsTxt = fits.map((c) => { const f = c.cells.map((x) => x.f), a = Math.min(...f), z = Math.max(...f); return a === z ? String(a) : `${a}–${z}`; }).join(", ");
      r.lowOrd = 0;
      return r;
    }).filter(Boolean);
    const fit3 = sc ? scale3nps(tuning, root, sc) : [];
    const nps = (low ? dropUp(fit3) : fit3).map((p) => { const r = decorate(tuning, root, posList, p, names); r.lowOrd = 0; return r; });
    return [...wins, ...nps];
  }, [tuning, root, sc, layerSet, scope, keyMode, posList, names, low]);
  const allRow = useMemo(() => ({ id: "all", all: true, name: "All positions", cells: [], strs: [], counts: [], wins: posList, kindOrd: -1, nps: "", strsTxt: `All ${tuning.strings}`, fretsTxt: `0–${tuning.frets}`, startTxt: "", lo: 0, hi: tuning.frets, span: tuning.frets }), [posList, tuning]);

  // The chosen path: looked up by id among all the scale's paths (any start; its octave count from its note count).
  const chosen = useMemo(() => {
    if (!at.pid || !sc) return null;
    const m = /^(\d+)-(\d+)-(\d+)$/.exec(at.pid);
    if (!m) return null;
    const n = [...m[3]].reduce((a, d) => a + +d, 0);
    if (n === 3 * tuning.strings && sc.seven) { const r = positions.find((x) => x.id === at.pid); if (r) return r; }
    const o = (n - 1) / sc.ivs.length;
    if (o !== 1 && o !== 2) return null;
    const listed = o === oct ? runs.find((x) => x.id === at.pid) : null;
    if (listed) return listed;
    const p = scalePaths(tuning, root, sc, o, "root").find((x) => x.id === at.pid);
    if (!p) return null;
    const r = decorate(tuning, root, posList, p, names); r.lowOrd = lowOrd(r); return r;
  }, [at.pid, sc, runs, positions, tuning, root, oct, start, posList, names]);
  const winRow0 = typeof cfg.pos === "number" ? positions.find((r) => r.win && r.win.num === cfg.pos) || null : cfg.pos === "all" ? allRow : null;
  const winRow = winRow0 && winRow0.win ? { ...winRow0, cells: winRow0.all0.find((c) => inRange(range, c)) || winRow0.cells } : winRow0;
  const current = chosen || winRow;

  // Span (v0.49): exact. The stepper offers the spans the list holds under the other filters.
  const unspanned = runs.filter((r) => strMatch(strF, r));
  const spans = [...new Set(unspanned.map((r) => r.span))].sort((a, b) => a - b);
  const list = at.pl === "pos" ? positions : unspanned.filter((r) => at.pspan === "any" || r.span === at.pspan);
  const sorted = useMemo(() => {
    const k = SORTS[at.psort] || SORTS.lo, d = at.pdesc ? -1 : 1;
    const out = list.slice().sort((a, b) => (cmpKey(k(a), k(b)) || a.lo - b.lo || a.hi - b.hi || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)) * d);
    return at.pl === "pos" ? [allRow, ...out] : out;
  }, [list, at.psort, at.pdesc, at.pl, allRow]);
  return { sc, names, title, posList, rows: sorted, runsCount: list.length, chosen, current, strF, spans, wins: positions.filter((r) => r.win).length, nps: positions.filter((r) => !r.win).length };
}

// The steps of the current item: a path's notes, or the lowest copy of a window (gap fill included), low to high.
export const stepsOf = (item) => (item && !item.all ? item.cells : []);

// The readout's buttons on the Scale tab (design build, 13 Dec; was the panel under the neck, mock-up call 4): ‹ › through the
// list (the row before or after), Whole neck while a row is chosen, and ☆. saveName (from the board): the summary line and its
// filters, as a saved view's name.
// v0.61 (TC 13 Dec): ‹ › through the list sit at the readout's left end, directly under the neck (PathNav, the Board's nav);
// Whole neck and ☆ stay at its right (PathPanel, the Board's foot).
export function PathNav({ data, onPick }) {
  const { current, rows } = data;
  const idx = current ? rows.findIndex((r) => r.id === current.id) : -1;
  const go = (d) => { if (!rows.length) return; const i = idx < 0 ? (d > 0 ? 0 : rows.length - 1) : Math.max(0, Math.min(rows.length - 1, idx + d)); onPick(rows[i]); };
  return (
    <React.Fragment>
      <ArrowBtn icon="left" label="Previous row" onClick={() => go(-1)} disabled={!rows.length || idx === 0} data-prow="prev" />
      <ArrowBtn icon="right" label="Next row" onClick={() => go(1)} disabled={!rows.length || idx === rows.length - 1} data-prow="next" />
    </React.Fragment>
  );
}
// v0.63 (item 181): with ☆ gone, Whole neck sits alone at the right of the readout's title line.
export function PathPanel({ data, onWhole }) {
  return data.current ? <Btn quiet onClick={onWhole} data-whole>Whole neck</Btn> : null;
}
// The chosen row's notes, low to high, pinned under the readout (the 12 Dec mock-up pins Over's and Harmony's rows there):
// ‹ › step through them; each note a tile (degree over note, string · fret) with its window named; the note in step is lit
// and ringed on the neck. v0.60 (audit item 104 a) named the window by its letter on a block of its color. v0.61 (TC 13 Dec):
// the letter with its color as a bar under it. v0.63 (item 179, TC 14 Dec): the letters are dropped; the tile's own underline
// carries the window color, split half and half where two windows share the note; the ruler under the neck still names the
// windows, and the tile's label and title name them for a screen reader. The › follows the last note (the notes take their
// own width), so the arrows read as one stepper with the notes between them.
export function PathSteps({ tuning, data, at, setAt }) {
  const { current, names, posList } = data;
  const steps = stepsOf(current);
  if (!steps.length) return null;
  const step = Math.min(at.pstep, steps.length - 1);
  const setStep = (i) => setAt((a) => ({ ...a, pstep: i }));
  const cur = steps[step] || null;
  const strNo = (s) => s + 1;
  return (
    <div className="psteps" data-psteps>
      <ArrowBtn icon="left" label="Previous note" onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0} />
      <div className="pstep-chips" role="group" aria-label="Notes, low to high">
        {steps.map((c, i) => {
          const ws = current.win ? [current.win] : winsAt(names.root, posList, c.f).slice(0, 2);
          const wl = ws.map((w) => w.letter).join("");
          const nm = names.name((tuning.open[c.s] + c.f) % 12);
          const line = ws.length > 1 ? `linear-gradient(90deg, ${POS_COLOR[ws[0].letter]} 0 50%, ${POS_COLOR[ws[1].letter]} 50% 100%)` : ws.length ? POS_COLOR[ws[0].letter] : null;
          const said = `${names.deg(c.iv)}, ${nm}, string ${strNo(c.s)}, fret ${c.f}${wl ? `, window ${ws.map((w) => w.letter).join(" and ")}` : ""}`;
          return (
            <button key={i} type="button" data-step={i} data-win={wl || undefined} aria-pressed={i === step} onClick={() => setStep(i)} className="pchip"
              style={line ? { "--pos": line } : undefined} aria-label={said} title={said}>
              <span className="pchip-t" aria-hidden="true"><b>{names.deg(c.iv)}</b><small>{nm} {strNo(c.s)}·{c.f}</small></span>
            </button>
          );
        })}
      </div>
      <ArrowBtn icon="right" label="Next note" onClick={() => setStep(Math.min(steps.length - 1, step + 1))} disabled={step >= steps.length - 1} />
      <p data-steptxt aria-live="polite" className="sr-only">Step {step + 1} of {steps.length} · {cur ? `${names.name((tuning.open[cur.s] + cur.f) % 12)} · string ${strNo(cur.s)}, fret ${cur.f}` : ""}</p>
    </div>
  );
}

// A row's small neck (Cards): its notes in their window colours, the root framed, in a frame of 6 frets or more.
function PathNeck({ tuning, row, names, posList, labelMode }) {
  const cells = row.cells, fs = cells.map((c) => c.f), lo = Math.min(...fs), hi = Math.max(...fs);
  const span = hi - lo + 1, cols = Math.max(6, span);
  const start = Math.max(0, Math.min(tuning.frets - cols + 1, lo - Math.floor((cols - span) / 2)));
  const hit = {};
  cells.forEach((c) => { hit[c.s * 100 + c.f] = c; });
  const out = [];
  for (let s = 0; s < tuning.strings; s++) {
    out.push(<span key={"l" + s} className="mn-c slab" style={{ height: 26 }}>{tuning.labels[s]}</span>);
    for (let f = start; f < start + cols; f++) {
      const c = hit[s * 100 + f];
      let dot = null;
      if (c) {
        const pc = (tuning.open[s] + f) % 12, isRoot = c.iv === 0;
        // A position's card is tinted as the neck is (item 202).
        const soft = !!row.tint && row.tint.has(s * 100 + f);
        const bg = row.win ? (soft ? POS_SOFT : POS_COLOR)[row.win.letter] : winFill(winsAt(names.root, posList, f));
        const lab = labelMode === "name" ? names.name(pc) : labelMode === "degree" ? names.deg(c.iv) : "";
        dot = <span data-c={`${s}-${f}`} data-gap={c.gap ? "1" : undefined} data-root={isRoot ? "1" : undefined} data-soft={soft ? "1" : undefined} className={"mn-d fdot mk " + (isRoot ? ROOT : TILE)} style={{ ...(soft ? flat(20) : { width: 20, height: 20 }), background: bg, color: labOn(bg), fontSize: 10, zIndex: isRoot ? 5 : 2 }}>{lab}</span>;
      }
      out.push(
        <span key={s + "-" + f} className="mn-c" style={{ height: 26, borderInlineEnd: f === 0 ? `4px solid ${THEME.nut}` : `2px solid ${THEME.fret}`, background: f === 0 ? THEME.track : undefined }}>
          {inlayAt(tuning.strings, s, f) && <span className="inlay" style={{ width: 8, height: 8 }} />}
          <span className="mn-s" style={{ height: tuning.gauges[s], marginTop: -tuning.gauges[s] / 2 }} />
          {dot}
        </span>
      );
    }
  }
  out.push(<span key="n" />);
  for (let f = start; f < start + cols; f++) out.push(<span key={"n" + f} className={"mn-c fnum" + (MARKERS[f] ? " mark" : "")} style={{ height: 16 }}>{f}</span>);
  return <span className="neck mneck" aria-hidden="true"><span className="mn-g" style={{ gridTemplateColumns: `16px repeat(${cols}, minmax(0, 1fr))` }}>{out}</span></span>;
}

const WinTags = ({ wins }) => wins.map((w) => <span key={w.num} className="atag ptag" style={{ "--pos": POS_COLOR[w.letter] }}>{w.num} {w.letter}</span>);

// The list under the Scale neck.
export function PathList({ tuning, cfg, data, at, setAt, onPick, labelMode }) {
  const { sc, rows, current, title, strF, spans, names, posList } = data;
  const set = (p) => setAt((a) => ({ ...a, ...p }));
  const view = at.pview, runsTab = at.pl !== "pos";
  const [shown, setShown] = useState(PAGE[view]);
  const body = React.useRef(null);
  // A new list starts at its first page; the chosen row is always shown.
  const listKey = [cfg.keyRoot, cfg.keyMode, cfg.scope, cfg.mode, at.pl, at.poct, strF, at.pspan, at.psort, at.pdesc, view, at.pcopy].join("|");
  useEffect(() => { setShown(PAGE[view]); }, [listKey]);
  const ci = current ? rows.findIndex((r) => r.id === current.id) : -1;
  const limit = Math.max(shown, ci + 1);
  const filtered = FILTER_KEYS.some((k) => (k === "pstr" ? strF : at[k]) !== PATH_DEFAULTS[k]);
  // Span: Any, then each span the list holds; a chosen span the list no longer holds keeps its place.
  const spanVals = [...new Set([...spans, ...(at.pspan === "any" ? [] : [at.pspan])])].sort((a, b) => a - b);
  const stepVals = [["any", "Any"], ...spanVals.map((n) => [n, `${n} fret${n === 1 ? "" : "s"}`])];
  const clear = () => set({ ...Object.fromEntries(FILTER_KEYS.map((k) => [k, PATH_DEFAULTS[k]])), pcopy: PATH_DEFAULTS.pcopy });
  // The list's filters (v0.63, item 178 a): Octaves, Strings and Span for runs, and Octave up for both lists, in the Filter sheet;
  // each one on as a chip beside the funnel. Octave up moved in from the header row with them.
  const chips = [
    runsTab && sc && at.poct !== PATH_DEFAULTS.poct && [`${at.poct} octaves`, () => set({ poct: PATH_DEFAULTS.poct, pstr: pathStrOk(PATH_DEFAULTS.poct, at.pstr, tuning.strings) ? at.pstr : "all" })],
    runsTab && sc && strF !== "all" && [`Strings ${strF[0] === "n" ? "any " + strF.slice(1) : strF.replace("-", "–")}`, () => set({ pstr: "all" })],
    runsTab && sc && at.pspan !== "any" && [`Span ${at.pspan} fret${at.pspan === 1 ? "" : "s"}`, () => set({ pspan: "any" })],
    at.pcopy === "all" && ["Octave up", () => set({ pcopy: "low" })],
  ].filter(Boolean);
  const some = (n, one) => `${n} ${one}${n === 1 ? "" : "s"}`;
  const count = runsTab ? some(rows.length, "path") : some(data.wins, "window") + (data.nps ? " · " + some(data.nps, "pattern") : "");
  const isOn = (r) => current !== null && r.id === current.id;
  const head = (k, l) => {
    const on = at.psort === k;
    return (
      <th key={k} scope="col" aria-sort={on ? (at.pdesc ? "descending" : "ascending") : "none"}>
        <button data-sort={k} onClick={() => set(on ? { pdesc: !at.pdesc } : { psort: k, pdesc: false })} className={"psort" + (on ? " on" : "")}>{l}{on && <Icon name={at.pdesc ? "down" : "up"} size={14} />}</button>
      </th>
    );
  };
  const none = runsTab && !sc;
  return (
    <section aria-label="Paths" className="plist">
      <div className="plist-h">
        {/* One header for every list (v0.50): title, count, the list's own switch, then Show as at the right. */}
        <h2 className="lhead">Paths · {title}</h2>
        <span data-pcount aria-live="polite" className="text-xs text-muted">{none ? "" : count}</span>
        <div className="plist-c">
          <SegCtl label="List" items={[["runs", "Runs"], ["pos", "Positions"]]} value={runsTab ? "runs" : "pos"} onChange={(k) => set({ pl: k })} />
          <SegCtl label="Show as" items={[["rows", "Rows"], ["cards", "Cards"]]} value={view} onChange={(k) => set({ pview: k })} />
          <span className="lfilt">
          <ListFilter what={runsTab ? "runs" : "positions"} chips={chips} onClear={clear}>
            <Bar label="Filter">
              {runsTab && sc && <Grp cap="Octaves"><SegCtl label="Octaves" items={[[1, "1"], [2, "2"]]} value={at.poct} onChange={(k) => set({ poct: k, pstr: pathStrOk(k, at.pstr, tuning.strings) ? at.pstr : "all" })} /></Grp>}
              {runsTab && sc && <Grp cap="Strings"><Sel label="Strings" value={strF} options={strMenu(tuning.strings, at.poct)} onChange={(v) => set({ pstr: v })} /></Grp>}
              {runsTab && sc && <Grp cap="Span"><Stepper label="Span" value={at.pspan} values={stepVals} onChange={(v) => set({ pspan: v })} /></Grp>}
              {/* Octave up (v0.49, TC 29 Nov): off lists one copy of each run, window and pattern, and the neck shows a Position or
                  All once; on lists and shows the copy 12 frets up as well. A toggle (selector table: one thing on or off). */}
              <Grp cap="Copies 12 frets up"><Toggle on={at.pcopy === "all"} onClick={() => set({ pcopy: at.pcopy === "all" ? "low" : "all" })} data-octup>Octave up</Toggle></Grp>
            </Bar>
          </ListFilter>
          </span>
        </div>
      </div>
      {none && <p data-nopaths className="text-sm text-muted" style={{ margin: "8px 0 0" }}>Paths cover every scale but Major and minor. Its five windows are under Positions.</p>}
      {!runsTab && <p className="text-xs text-muted" style={{ margin: "8px 0" }}>The five CAGED windows, All{sc && sc.seven ? ", and the seven 3-notes-per-string patterns." : ". 3 per string: 7-note scales only."}</p>}
      <div ref={body}>
      {!none && (view === "rows" ? (
        <div className="ptable-w">
          <table className="ptable" aria-label={`${runsTab ? "Runs" : "Positions"}, ${title}`}>
            <thead><tr>{COLS.map(([k, l]) => head(k, l))}</tr></thead>
            <tbody>
              {rows.slice(0, limit).map((r) => (
                <tr key={r.id} data-row={r.id} aria-selected={isOn(r)} className={isOn(r) ? "on" : undefined} onClick={() => onPick(r)}>
                  <td><button className="prow" aria-pressed={isOn(r)} onClick={(e) => { e.stopPropagation(); onPick(r); }}>{r.name}</button></td>
                  <td>{r.strsTxt}</td><td>{r.nps}</td><td>{r.fretsTxt}</td><td>{r.all ? "" : r.span}</td><td>{r.startTxt}</td>
                  <td><span className="ptags"><WinTags wins={r.wins} /></span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <React.Fragment>
        {/* All positions (v0.50, TC 29 Nov): a full-width bar above the cards, not a card with no neck in the grid. */}
        {rows.filter((r) => r.all).map((r) => (
          <button key="all" type="button" data-card="all" aria-pressed={isOn(r)} className={"pall" + (isOn(r) ? " lit" : "")} onClick={() => onPick(r)}>
            <b>All positions</b><span className="text-xs text-muted">the five windows on the neck together, frets {r.fretsTxt}</span>
            <span className="ptags" style={{ marginLeft: "auto" }}><WinTags wins={r.wins} /></span>
          </button>
        ))}
        <div className="acards pcards">
          {rows.slice(0, limit).filter((r) => !r.all).map((r) => (
            <div key={r.id} data-card={r.id} data-lit={isOn(r) ? "1" : undefined} className={"acard" + (isOn(r) ? " lit" : "")} onClick={() => onPick(r)}>
              <button className="acard-hit" aria-pressed={isOn(r)} aria-label={`${r.name}${r.nps ? ", " + r.nps : ""}, frets ${r.fretsTxt}`} onClick={(e) => { e.stopPropagation(); onPick(r); }}>
                <span className="acard-top"><span data-title className="ctitle">{r.name}{r.nps && !r.win ? " · " + r.nps : ""}</span><span className="text-xs text-muted" style={{ whiteSpace: "nowrap" }}>frets {r.fretsTxt}</span></span>
                {r.all ? <span className="text-xs text-muted">All five windows on the neck at once, colored by window.</span> : <PathNeck tuning={tuning} row={r} names={names} posList={posList} labelMode={labelMode} />}
              </button>
              <div className="acard-foot"><WinTags wins={r.wins} /></div>
            </div>
          ))}
        </div>
        </React.Fragment>
      ))}
      </div>
      {!none && !rows.length && filtered && <p data-pempty className="text-sm text-muted" style={{ margin: "8px 0 0" }}>No run fits these filters.</p>}
      {!none && <ListFoot body={body} total={rows.length} limit={limit} page={PAGE[view]} onMore={() => setShown(limit + PAGE[view])} />}
    </section>
  );
}
