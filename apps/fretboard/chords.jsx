// FretViz · Harmony · Chords (v0.41's Chords page; Chord → In key from Build A to v0.58; moved to the Harmony tab in
// the structural pass, v0.59, decision 59): triad and seventh ladders on string sets.
import React, { useMemo, useEffect } from "../../core/react.js";
import { THEME } from "../../core/theme.js";
import { KEY_NAME } from "../../core/notes.js";
import { DEG_LABEL, DEG_OVERRIDE, KEY_DEG, MODE_IV, KEY_DEG_HM } from "../../core/scales.js";
import { accs, keySpelling, uniAcc, hmSpelling } from "../../core/spelling.js";
import { DIATONIC, INV_NAME, INV_NAME7, CH_Q, DIATONIC7, DROP2, DROP3 } from "../../core/chords.js";
import { Seg, Track, SegCtl, Btn, Bar, Grp, ArrowBtn, PaneTabs } from "../../core/ui.jsx";
import { MARKERS, SET_NAME, inlayAt, neckOf, neckCols, labelPx } from "./guitar.js";
import { POS_COLOR, formFill, formName } from "./caged.js";
import { chordForms } from "./chordshapes.js";
import { TILE, ROOT, outlineMask, labOn } from "../../core/marker.js";
import { DESC } from "./desc.jsx";
import { StrLab } from "./neck.jsx";

const SET_NAME7 = ["1–4", "2–5", "3–6"];
const SET_NAME3 = ["5 3 2 1", "6 4 3 2"];
// The strings of a seventh set, low to high, by voicing (2 or 3) and set index g (top string index).
const SET_STRS = { 2: (g) => [g + 3, g + 2, g + 1, g], 3: (g) => [g + 4, g + 2, g + 1, g] };
// The ladder on string set g (top string index: 0 = strings 1–3). Chord k's bass, on the set's lowest string, is the chord
// tone the inversion puts there; each higher string takes the next chord tone above (closed). I sits at its lowest place
// on the neck and each chord climbs from the one below; a chord that would pass fret 21 drops an octave (Round 5).
// Frets per shape are listed low string to high, as in the strip.
function triadLadder(tuning, keyRoot, keyMode, g, inv) {
  const sc = MODE_IV[keyMode === "major" ? "ionian" : "aeolian"];
  const strs = [g + 2, g + 1, g];
  let prev = null;
  return DIATONIC[keyMode].map(([rn, off, q], k) => {
    const pcs = [0, 2, 4].map((j) => (keyRoot + sc[(k + j) % 7]) % 12);
    const order = [...pcs.slice(inv), ...pcs.slice(0, inv)];
    const up = (p, pc) => { let m = p; while (((m % 12) + 12) % 12 !== pc) m++; return m; };
    const build = (b) => { const ps = [b]; order.slice(1).forEach((pc) => ps.push(up(ps[ps.length - 1] + 1, pc))); return ps; };
    let bass;
    if (prev === null) { bass = up(tuning.openAbs[strs[0]] - 12, order[0]); while (build(bass).some((m, i) => m - tuning.openAbs[strs[i]] < 0)) bass += 12; }
    else bass = up(prev + 1, order[0]);
    prev = bass;
    let frets = build(bass).map((m, i) => m - tuning.openAbs[strs[i]]);
    if (Math.max(...frets) > tuning.frets) frets = frets.map((f) => f - 12);
    return { rn, root: pcs[0], q, cells: frets.map((f, i) => ({ s: strs[i], f, pc: (tuning.open[strs[i]] + f) % 12 })), frets };
  });
}
// The seventh ladder on string set g (top string index: 0 = strings 1–4): as triadLadder, with the drop-2 order of the
// inversion. Each tone is the next one above the string below, which gives the drop-2 spacing (bass to top under 2 octaves).
// Drop-3 (Round 10) uses its own order and strings the same way; harm takes harmonic minor's sevenths (minor keys only).
function seventhLadder(tuning, keyRoot, keyMode, g, inv, drop = 2, harm = false) {
  const sc = MODE_IV[harm ? "harmonic" : keyMode === "major" ? "ionian" : "aeolian"];
  const strs = SET_STRS[drop](g);
  let prev = null;
  return DIATONIC7[harm ? "harmonic" : keyMode].map(([rn, q], k) => {
    const pcs = [0, 2, 4, 6].map((j) => (keyRoot + sc[(k + j) % 7]) % 12);
    const order = (drop === 3 ? DROP3 : DROP2)[inv].map((i) => pcs[i]);
    const up = (p, pc) => { let m = p; while (((m % 12) + 12) % 12 !== pc) m++; return m; };
    const build = (b) => { const ps = [b]; order.slice(1).forEach((pc) => ps.push(up(ps[ps.length - 1] + 1, pc))); return ps; };
    let bass;
    if (prev === null) { bass = up(tuning.openAbs[strs[0]] - 12, order[0]); while (build(bass).some((m, i) => m - tuning.openAbs[strs[i]] < 0)) bass += 12; }
    else bass = up(prev + 1, order[0]);
    prev = bass;
    let frets = build(bass).map((m, i) => m - tuning.openAbs[strs[i]]);
    if (Math.max(...frets) > tuning.frets) frets = frets.map((f) => f - 12);
    return { rn, root: pcs[0], q, cells: frets.map((f, i) => ({ s: strs[i], f, pc: (tuning.open[strs[i]] + f) % 12 })), frets };
  });
}

// Chord qualities whose CAGED form is read from the minor windows (Round 15).
const MINOR_Q = new Set(["min", "dim", "m7", "m7b5", "mmaj7", "dim7"]);
// Characters after a name's break point in the strip (Round 10): C♯m | (maj7), G♭ | maj7♯5.
const STRIP_BREAK = { mmaj7: 6, maj7s5: 6 };
// The chord strip (design build: pick tiles with a ‹ › stepper, selector table): numeral and name per chord, its CAGED
// form's color as a bar under it (split for two; the form's name is in the readout and the tile's label since v0.64, item 194 a); the chosen chord lit. A radio group; arrow keys move and choose inside it; on
// the page, ← and → step the chord when focus is not in another control group (Round 5). Pinned under the readout.
function ChordStrip({ ladder, deg, setDeg, nameOf, forms }) {
  const ref = React.useRef(null);
  const step = (d) => setDeg((deg + d + 7) % 7);
  const onKeyDown = (e) => {
    const k = e.key;
    const d = k === "ArrowRight" || k === "ArrowDown" ? 1 : k === "ArrowLeft" || k === "ArrowUp" ? -1 : 0;
    if (!d && k !== "Home" && k !== "End") return;
    e.preventDefault();
    const n = k === "Home" ? 0 : k === "End" ? 6 : (deg + d + 7) % 7;
    setDeg(n);
    ref.current.querySelectorAll('[role="radio"]')[n].focus();
  };
  return (
    <div className="strip">
      <ArrowBtn icon="left" label="Previous chord" onClick={() => step(-1)} />
      <div ref={ref} className="striptrack" role="radiogroup" aria-label="Chords in the key" onKeyDown={onKeyDown}>
        {ladder.map((c, k) => (
          <button key={c.rn} type="button" role="radio" aria-checked={k === deg} tabIndex={k === deg ? 0 : -1} onClick={() => setDeg(k)} className="ptile stripcell"
            aria-label={`${c.rn}, ${nameOf(c)}${forms[k].length ? ", " + formName(forms[k]) : ""}`} style={forms[k].length ? { "--pos": formUnderline(forms[k]) } : undefined} data-pos={forms[k].length ? "1" : undefined}>
            <span className="snum">{c.rn}</span>
            {/* m(maj7) and maj7♯5 (Round 10) can be too wide for a phone cell: they may break before "(maj7)" or "maj7♯5". */}
            {STRIP_BREAK[c.q] ? (() => {
              const n = nameOf(c), i = n.length - STRIP_BREAK[c.q];
              return <small data-name style={{ whiteSpace: "normal", textAlign: "center" }}><span style={{ whiteSpace: "nowrap" }}>{n.slice(0, i)}</span><wbr /><span style={{ whiteSpace: "nowrap" }}>{n.slice(i)}</span></small>;
            })() : <small data-name>{nameOf(c)}</small>}
          </button>
        ))}
      </div>
      <ArrowBtn icon="right" label="Next chord" onClick={() => step(1)} />
    </div>
  );
}

const formUnderline = (fs) => (fs.length > 1 ? `linear-gradient(90deg, ${POS_COLOR[fs[0]]} 0 50%, ${POS_COLOR[fs[1]]} 50% 100%)` : `linear-gradient(${POS_COLOR[fs[0]]}, ${POS_COLOR[fs[0]]})`);

// lead: the Harmony views and the Key. Scale behind is cut (streamline cut 16, TC 25 Nov). tail: the View bar (Labels); size:
// the neck size. paneName: the first pane tab's name (the tab's name · View, item 132 a). extra(cur, name): buttons at the
// right of the readout's title line (Harmony's Arpeggio, decision 76; ☆ left in v0.63, item 180).
// v0.63 (item 174 a): the title line stays with the neck; the key line and the chord strip under it are .rdx, pinned with it
// while both fit 60 % of the window, else they scroll.
export function ChordsPage({ tuning, cfg, update, ch, setCh, labelMode, setLabelMode, lead = null, tail = null, size = "L", hand = "right", globals = {}, paneName = "Harmony", extra = null }) {
  const { keyRoot, keyMode } = cfg;
  const { deg, strSet, inv, sev, strSet7, inv7, drop3, strSet3, inv3, harm } = ch;
  // Triads, drop-2 and drop-3 sevenths each keep their own string set and inversion (Rounds 8 and 10).
  const d3 = sev && drop3, hm = sev && harm && keyMode === "minor";
  const g = sev ? (drop3 ? strSet3 : strSet7) : strSet, iv = sev ? (drop3 ? inv3 : inv7) : inv;
  const setDeg = (d) => setCh((c) => ({ ...c, deg: d }));
  const ladder = useMemo(() => (sev ? seventhLadder(tuning, keyRoot, keyMode, g, iv, d3 ? 3 : 2, hm) : triadLadder(tuning, keyRoot, keyMode, g, iv)), [tuning, keyRoot, keyMode, sev, g, iv, d3, hm]);
  const keySp = useMemo(() => (hm ? hmSpelling(keyRoot) : keySpelling(keyRoot, keyMode)), [keyRoot, keyMode, hm]);
  // accs: as uniAcc, with 𝄪 for the raised 7th of G♯ harmonic minor (F𝄪).
  const nameOf = (c) => accs(keySp[c.root].name) + CH_Q[c.q][1];
  const cur = ladder[deg];
  // Each shape's CAGED form (Round 15), from its own root.
  const forms = useMemo(() => ladder.map((c) => chordForms(c.root, MINOR_Q.has(c.q) ? "minor" : "major", c.q, c.cells)), [ladder]);
  const kDeg = hm ? KEY_DEG_HM : KEY_DEG[keyMode];
  // Labels (Round 15, shared with the other boards): Degrees from the chord's own root (R 3 5, ♭3, ♭5; ♯5 in maj7♯5,
  // 𝄫7 in dim7), note names, or none. The numerals above the neck carry the key function.
  // NNS (TC, 26 Nov): the note's Nashville number in the key, its number from the letters and its ♭ / ♯ against the major
  // scale. Minor keys number from the relative major (6 is the tonic), as ChordCharts does.
  const nnsT = keyMode === "major" ? keyRoot : (keyRoot + 3) % 12;
  const nns = (pc) => {
    const n = keySp[pc], t = keySp[nnsT];
    if (!n || !t) return "";
    const k = (((n.letter - t.letter) % 7) + 7) % 7;
    let d = (((pc - nnsT - MODE_IV.ionian[k]) % 12) + 12) % 12;
    if (d > 6) d -= 12;
    return accs((d > 0 ? "#".repeat(d) : "b".repeat(-d)) + (k + 1));
  };
  const label = (pc, chordRoot, q) => {
    if (labelMode === "none") return "";
    if (labelMode === "name") return accs(keySp[pc].name);
    if (labelMode === "nns") return nns(pc);
    const d = (((pc - chordRoot) % 12) + 12) % 12;
    return (DEG_OVERRIDE[q] && DEG_OVERRIDE[q][d]) || DEG_LABEL[d];
  };
  const cell = {};
  ladder.forEach((c, k) => c.cells.forEach((x) => { cell[x.s * 100 + x.f] = { k, c }; }));
  const setStrs = sev ? SET_STRS[d3 ? 3 : 2](g) : [g, g + 1, g + 2];
  const onSet = (s) => setStrs.includes(s);

  // Scroll the chosen shape into view when the neck scrolls, as the Neck page does for a position.
  const scrollRef = React.useRef(null);
  useEffect(() => {
    const el = scrollRef.current;
    if (!el || el.scrollWidth <= el.clientWidth) return;
    const lo = el.querySelector(`[data-fret="${Math.max(0, Math.min(...cur.frets) - 1)}"]`), hi = el.querySelector(`[data-fret="${Math.min(tuning.frets, Math.max(...cur.frets) + 1)}"]`);
    if (!lo || !hi) return;
    const box = el.getBoundingClientRect(), l = lo.getBoundingClientRect().left - box.left + el.scrollLeft, r = hi.getBoundingClientRect().right - box.left + el.scrollLeft;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: (l + r) / 2 - el.clientWidth / 2, behavior: smooth ? "smooth" : "auto" });
  }, [tuning, deg, sev, g, iv, d3, hm, keyRoot, keyMode, size, hand]);

  // ← and → step the chord from anywhere on the page except inside a control group, which keeps its own arrow keys.
  useEffect(() => {
    const onKey = (e) => {
      if ((e.key !== "ArrowLeft" && e.key !== "ArrowRight") || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const t = e.target;
      if (t && t.closest && t.closest('[role="radiogroup"], input, select, textarea')) return;
      e.preventDefault();
      setCh((c) => ({ ...c, deg: (c.deg + (e.key === "ArrowRight" ? 1 : -1) + 7) % 7 }));
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const G = neckOf(size), cellH = G.cellH, fontPx = labelPx(G);
  const COLS = neckCols(tuning, G);
  const renderRow = (s) => {
    const cells = [];
    for (let f = 0; f <= tuning.frets; f++) {
      const pc = (tuning.open[s] + f) % 12;
      const hit = cell[s * 100 + f];
      let dot = null;
      if (hit) {
        const isRoot = pc === hit.c.root;
        const lab = label(pc, hit.c.root, hit.c.q);
        const title = `${hit.c.rn} ${nameOf(hit.c)} · ${accs(keySp[pc].name)}`;
        const fill = formFill(forms[hit.k]);
        if (hit.k === deg) {
          // The chosen shape: filled in its CAGED form colour with ink labels; its root has the ink frame (Build A).
          dot = isRoot ? (
            <div data-shape={hit.k} data-chosen="1" data-root="1" title={title} className={"fdot mk " + ROOT + " relative flex items-center justify-center"} style={{ width: G.tile, height: G.tile, background: fill, color: labOn(fill), fontSize: fontPx, zIndex: 5 }}>{lab}</div>
          ) : (
            <div data-shape={hit.k} data-chosen="1" title={title} className={"fdot mk " + TILE + " relative flex items-center justify-center"} style={{ width: G.tile, height: G.tile, background: fill, color: labOn(fill), fontSize: fontPx, zIndex: 3 }}>{lab}</div>
          );
        } else {
          // The other six: open squares outlined in their form colour; a root has the heavier outline. Since the labels round
          // (TC 26 Nov, option A) each carries its label in the muted colour, its own chord's interval (or the note), laid over
          // the outline (the outline is a mask, so the label cannot sit inside it).
          dot = (
            <React.Fragment>
              <div data-shape={hit.k} data-root={isRoot ? "1" : undefined} title={title} className={TILE + " relative"} style={{ width: G.ladder, height: G.ladder, background: forms[hit.k].length ? fill : THEME.edge, zIndex: 2, ...outlineMask(isRoot ? 3.5 : 2) }} />
              {lab && <span data-ladlab={hit.k} aria-hidden="true" className="absolute flex items-center justify-center mk" style={{ inset: 0, color: THEME.muted, fontSize: fontPx, fontWeight: isRoot ? 600 : 500, zIndex: 3, pointerEvents: "none" }}>{lab}</span>}
            </React.Fragment>
          );
        }
      }
      cells.push(
        <div key={f} data-fret={s === 0 ? f : undefined} className="fc relative flex items-center justify-center" style={{ gridRow: s + 2, gridColumn: f + 2, height: cellH, borderInlineEnd: f === 0 ? `5px solid ${THEME.nut}` : `2px solid ${THEME.fret}`, background: f === 0 ? THEME.track : undefined }}>
          {inlayAt(tuning.strings, s, f) && <span className="inlay" style={{ width: G.inlay, height: G.inlay }} />}
          <div className="absolute left-0 right-0" style={{ top: "50%", transform: "translateY(-50%)", height: tuning.gauges[s], background: THEME.edge }} />
          {dot}
        </div>
      );
    }
    return (
      <div key={s} className="contents">
        <div className="slab flex items-center justify-center" style={{ gridRow: s + 2, gridColumn: 1, height: cellH, color: onSet(s) ? THEME.text : undefined }}><StrLab tuning={tuning} s={s} /></div>
        {cells}
      </div>
    );
  };

  const keyName = uniAcc(KEY_NAME[keyMode][keyRoot]);
  const opt = (k, v) => setCh((c) => ({ ...c, [k]: v }));

  const pane = globals.pane || 1;
  return (
    <div className="view" data-pane={pane}>
      <div className="boardwrap">
        <div ref={scrollRef} className="neck overflow-x-auto" style={{ background: THEME.panel2 }}>
          <div className="grid ngrid" style={{ gridTemplateColumns: COLS, width: "100%", minWidth: "min-content" }}>
            {/* Roman numerals above the neck, each centred over its shape's frets; the chosen one in ink. */}
            {ladder.map((c, k) => (
              <div key={"rn" + c.rn} data-numeral={k} className={"ltr numeral" + (k === deg ? " on" : "")} style={{ gridRow: 1, gridColumn: `${Math.min(...c.frets) + 2} / ${Math.max(...c.frets) + 3}` }}>{c.rn}</div>
            ))}
            <div style={{ gridRow: 1, gridColumn: 1, height: 22 }} />
            {Array.from({ length: tuning.strings }, (_, s) => renderRow(s))}
            {Array.from({ length: tuning.frets + 1 }, (_, f) => <div key={"n" + f} className={"fnum" + (MARKERS[f] ? " mark" : "")} style={{ gridRow: tuning.strings + 2, gridColumn: f + 2 }}>{f}</div>)}
          </div>
        </div>
        <div className={"readout" + (extra ? " keep" : "")} data-readout>
          {/* ‹ › through the key's chords at the title line's left (v0.63, item 174 a: the line that stays pinned on a phone when
              the strip scrolls away), as the Scale and Voicing readouts step their lists. */}
          <span className="rd-n" data-rdnav>
            <ArrowBtn icon="left" label="Previous chord" onClick={() => setDeg((deg + 6) % 7)} />
            <ArrowBtn icon="right" label="Next chord" onClick={() => setDeg((deg + 1) % 7)} />
          </span>
          <div className="rd-t">
            <b className="rd-m" data-summary aria-live="polite">{cur.rn} · {accs(keySp[cur.root].name)} {CH_Q[cur.q][0]}</b>
          </div>
          {extra && <span className="rd-b">{extra(cur, nameOf(cur))}</span>}
        </div>
      </div>
      <div className="rdx">
        <div className="rdx-p"><span className="rd-s" data-named>{`${keyName} ${hm ? "harmonic minor" : keyMode} · ${d3 ? "drop 3, " : ""}strings ${(sev ? (d3 ? SET_NAME3 : SET_NAME7) : SET_NAME)[g]}, ${(sev ? INV_NAME7 : INV_NAME)[iv]}${forms[deg].length ? " · " + formName(forms[deg]) : ""}`}</span></div>
        <ChordStrip ladder={ladder} deg={deg} setDeg={setDeg} nameOf={nameOf} forms={forms} />
      </div>
      <div className="cw">
        <div className="pane">
          <p className="vdesc" data-desc="inkey">{DESC.inkey}</p>
          <PaneTabs names={[paneName, "View"]} value={pane} onChange={globals.setPane || (() => {})} />
        </div>
        {/* The Harmony pane: the Harmony views and the Key (lead), then the ladder's own controls; View: Labels. */}
        <Bar label="Choose" pane={1}>
          {lead}
          <Grp cap="Chords"><SegCtl label="Chords" items={[[false, "Triads"], [true, "Sevenths"]]} value={sev} onChange={(v) => opt("sev", v)} /></Grp>
          {/* Round 10: Type (Drop 2 / Drop 3; "Voicing" until v0.58, renamed by decision 80 so it does not repeat the Chord tab's
            Voicing view) and, in a minor key, Minor scale (Natural / Harmonic), for Sevenths only. */}
          {sev && <Grp cap="Type"><SegCtl label="Type" items={[[false, "Drop 2"], [true, "Drop 3"]]} value={drop3} onChange={(v) => opt("drop3", v)} /></Grp>}
          {sev && keyMode === "minor" && <Grp cap="Minor scale"><SegCtl label="Minor scale" items={[[false, "Natural"], [true, "Harmonic"]]} value={harm} onChange={(v) => opt("harm", v)} /></Grp>}
          <Grp cap="Strings"><SegCtl label="Strings" items={(sev ? (drop3 ? SET_NAME3 : SET_NAME7) : SET_NAME).map((l, j) => [j, l])} value={g} onChange={(j) => opt(sev ? (drop3 ? "strSet3" : "strSet7") : "strSet", j)} /></Grp>
          <Grp cap="Inversion"><SegCtl label="Inversion" items={["Root", "1st", "2nd", "3rd"].slice(0, sev ? 4 : 3).map((l, i) => [i, l])} value={iv} onChange={(i) => opt(sev ? (drop3 ? "inv3" : "inv7") : "inv", i)} /></Grp>
        </Bar>
        <Bar label="View" pane={2}>{tail}</Bar>
      </div>
    </div>
  );
}
