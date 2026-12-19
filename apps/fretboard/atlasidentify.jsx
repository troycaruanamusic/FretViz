// FretViz · the Chord finder tab ("Identify" to v0.58, renamed by decision 80; the link keeps p=identify; build plan step 7, Identify
// mock-up of 19 Nov): tap a shape on a 21-fret board, read its name, and see its shapes as voicing cards. The matcher is identify.js.
// v0.65 (item 211, TC 16 Dec): every shape has a name. Also: other names for the same notes, three shown, then More. If the bass
// plays: the names the notes take over a root that is not in them, folded. The page holds Clear and Labels (Undo left).
import React, { useMemo, useEffect, useState } from "../../core/react.js";
import { THEME } from "../../core/theme.js";
import { Btn, Bar, Fold, LabelsGrp, Icon, useMedia } from "../../core/ui.jsx";
import { CardGrid, AtlasCard } from "../../core/atlas.jsx";
import { ROOT, labOn } from "../../core/marker.js";
import { MARKERS, colPx, inlayAt } from "./guitar.js";
import { POS_COLOR, NEUTRAL_CT, formName } from "./caged.js";
import { CH_TYPES, CH_TYPE_KEYS, chName, chordCards, chSort, shapeCard } from "./chordshapes.js";
import { ChordNeck, tonesOf, formLine, frame, voicingRows } from "./atlaschords.jsx";
import { PLAIN, shapeInfo, readings } from "./identify.js";
import { DESC } from "./desc.jsx";
import { StrLab } from "./neck.jsx";

const LOWEST = 5;
// Other names shown before More (item 211, rule 5).
const ALSO = 3;
// The board's instruction (v0.49, TC 29 Nov), in the readout while nothing is tapped.
const TAP_HINT = "One note per string. A second tap on a note takes it off.";
const COARSE_Q = "(pointer:coarse)";

// The tap board (mock-up call 1): the Neck's 21 frets and column widths; on touch every column is at least 44 px and the
// board scrolls sideways. One note per string (call 2): a fret tap places the note, a second tap mutes the string; the button
// by each string label shows × (muted), ○ (open) or the fret, and switches muted ↔ open (a fretted string mutes). The string
// buttons stay at the left edge while the board scrolls, so a shape high on the neck can still be muted. Left-handed (v0.52):
// the board mirrors and the string buttons stay at the right edge, by the nut.
function TapBoard({ tuning, shape, setShape, dotOf }) {
  const coarse = useMedia(COARSE_Q);
  const rowH = coarse ? 44 : 36, dot = coarse ? 30 : 26;
  const cols = `56px ${colPx(tuning.frets).map((n) => { const w = coarse ? Math.max(n, 44) : n; return `minmax(${w}px, ${w}fr)`; }).join(" ")}`;
  const place = (s, f) => setShape(shape.map((v, i) => (i === s ? (v === f ? null : f) : v)));
  const strBtn = (s) => setShape(shape.map((v, i) => (i === s ? (v === null ? 0 : null) : v)));
  // Opened with a shape (a link, ‹ Atlas) on a board that scrolls: the shape's frets, one either side, centred, as the Neck
  // centres a position. Taps never scroll the board.
  const ref = React.useRef(null);
  useEffect(() => {
    const el = ref.current, fs = shape.filter((f) => f !== null && f > 0);
    if (!el || !fs.length || el.scrollWidth <= el.clientWidth) return;
    const lo = el.querySelector(`[data-tap="0-${Math.max(0, Math.min(...fs) - 1)}"]`), hi = el.querySelector(`[data-tap="0-${Math.min(tuning.frets, Math.max(...fs) + 1)}"]`);
    const box = el.getBoundingClientRect(), l = lo.getBoundingClientRect().left - box.left + el.scrollLeft, r = hi.getBoundingClientRect().right - box.left + el.scrollLeft;
    el.scrollLeft = l >= 0 && r <= el.clientWidth ? 0 : (l + r) / 2 - el.clientWidth / 2;
  }, []);
  const out = [];
  for (let s = 0; s < tuning.strings; s++) {
    const v = shape[s], st = v === null ? "muted" : v === 0 ? "open" : `fret ${v}`;
    out.push(
      <button key={"b" + s} data-strbtn={s} onClick={() => strBtn(s)} aria-label={`String ${s + 1} ${tuning.labels[s]}, ${st}. Tap for ${v === null ? "open" : "muted"}`}
        className="itb-str" style={{ height: rowH }}>
        <StrLab tuning={tuning} s={s} />
        <span className="itb-badge" data-open={v === 0 ? "1" : undefined}>{v === null ? "×" : v === 0 ? "○" : v}</span>
      </button>
    );
    for (let f = 0; f <= tuning.frets; f++) {
      const on = v === f, d = on ? dotOf(s, f) : null;
      out.push(
        <button key={s + "-" + f} data-tap={`${s}-${f}`} aria-pressed={on} aria-label={`String ${s + 1} ${tuning.labels[s]}, fret ${f}, ${PLAIN[(tuning.open[s] + f) % 12]}${on ? ", on" : ""}`}
          onClick={() => place(s, f)} className="itb-c"
          style={{ height: rowH, borderInlineEnd: f === 0 ? `5px solid ${THEME.nut}` : `2px solid ${THEME.fret}`, background: f === 0 ? THEME.track : undefined }}>
          {inlayAt(tuning.strings, s, f) && <span className="inlay" style={{ width: 11, height: 11 }} />}
          <span className="mn-s" style={{ height: tuning.gauges[s], marginTop: -tuning.gauges[s] / 2 }} />
          {d && (d.root
            ? <span data-root="1" className={"mn-d fdot mk " + ROOT} style={{ width: dot, height: dot, background: NEUTRAL_CT, color: labOn(NEUTRAL_CT), fontSize: Math.round(dot / 2), zIndex: 5 }}>{d.label}</span>
            : <span className="mn-d fdot mk tile" style={{ width: dot, height: dot, background: NEUTRAL_CT, color: labOn(NEUTRAL_CT), fontSize: Math.round(dot / 2), zIndex: 3 }}>{d.label}</span>)}
        </button>
      );
    }
  }
  out.push(<span key="n" className="itb-str" aria-hidden="true" />);
  for (let f = 0; f <= tuning.frets; f++) out.push(<span key={"n" + f} className={"itb-n fnum" + (MARKERS[f] ? " mark" : "")}>{f}</span>);
  return <div ref={ref} className="neck itb"><div className="itb-g" style={{ gridTemplateColumns: cols }}>{out}</div></div>;
}

// Other names for the same notes: a tap makes one the name, and the neck's labels follow it.
function Also({ list, onPick }) {
  const [all, setAll] = useState(false);
  const left = list.length - ALSO;
  return (
    <section className="card inl" aria-label="Other names for the same notes" data-also>
      <h2 className="lhead">Also</h2>
      <div className="inames">
        {(all ? list : list.slice(0, ALSO)).map((r) => (
          <button key={r.id} type="button" data-name={r.id} onClick={() => onPick(r.id)} className="iname">
            <span className="iname-big">{r.name}</span>
            <span className="text-xs text-muted">{r.toks.map((t) => t.label).join(" ")} · {r.inv}</span>
          </button>
        ))}
      </div>
      {left > 0 && <div><Btn quiet onClick={() => setAll(!all)} aria-expanded={all} data-morenames>{all ? "Fewer" : `More (${left})`}</Btn></div>}
    </section>
  );
}

export function IdentifyPage({ tuning, at, setAt, labelMode, setLabelMode, onOpen, toVoicings, hand = "right" }) {
  const { ishape: shape, iname } = at;
  const set = (p) => setAt((a) => ({ ...a, ...p }));
  // A change of shape drops the chosen name, so the new shape opens on its first name.
  const setShape = (next) => set({ ishape: next, iname: null });
  const clearShape = () => setShape(shape.map(() => null));

  const info = useMemo(() => shapeInfo(tuning, shape), [tuning, shape.join(",")]);
  const { list, bassed } = useMemo(() => readings(tuning, shape), [tuning, shape.join(",")]);
  const chosen = list.find((r) => r.id === iname) || list[0] || null;
  const empty = !info.cells.length, named = !!chosen && chosen.kind !== "note" && chosen.kind !== "interval" && chosen.kind !== "numbers";

  // Dot labels follow the chosen name (call 6).
  const lab = (pc) => (labelMode === "none" || !chosen ? "" : labelMode === "name" ? chosen.note(pc) : chosen.deg((((pc - chosen.root) % 12) + 12) % 12));
  const dotOf = (s, f) => { const pc = (tuning.open[s] + f) % 12; return { label: lab(pc), root: named && pc === chosen.root }; };
  const spell = (pc) => (chosen ? chosen.note(pc) : PLAIN[pc]);
  const low = [...info.cells].sort((a, b) => b.s - a.s);
  const fretsStr = [...shape].reverse().map((f) => (f === null ? "x" : f)).join(" ");

  // Shapes (call 7): a generated shape shows its family, yours lit and tagged; otherwise a Your shape card, then the chord's
  // lowest shapes of every type (Chords mode's order, lowest copies).
  // Only a chord of the Chord tab's 19 types has voicings to list (item 211).
  const shapes = useMemo(() => {
    if (!chosen || !chosen.q) return null;
    const { root, q, gen } = chosen, nm = chosen.rootName + chosen.sfx;
    const all = chordCards(tuning, root, q, CH_TYPE_KEYS, false);
    // The Voicing list's count for the chord with its filters cleared.
    const total = voicingRows(tuning, root, q).length;
    if (gen) {
      const fam = chordCards(tuning, root, q, [gen.kind], false);
      if (gen.k) fam.push(gen);
      return { head: `${nm} · ${CH_TYPES.find(([k]) => k === gen.kind)[1]}`, note: "Your shape is lit.", count: fam.length, lit: gen.id, cards: fam.sort(chSort), total };
    }
    const mine = shapeCard(tuning, root, q, info.cells);
    const lowest = [...all].sort(chSort).slice(0, LOWEST);
    return { head: `${nm} · your shape and the lowest ${lowest.length}`, note: "", count: null, lit: mine.id, cards: [mine, ...lowest], total };
  }, [tuning, chosen && chosen.id, shape.join(",")]);

  const toChords = () => toVoicings(chosen.root, chosen.q);
  const notesTxt = low.map((c) => spell((tuning.open[c.s] + c.f) % 12)).join(" ");
  // The readout (design build; the 12 Dec mock-up): the name at the display size (spec 3.2, 24 px), its numbers and inversion,
  // frets, notes and bass; with no shape, the board's instruction.
  const full = chosen && (chosen.type === "major" || chosen.type === "minor") && chosen.kind === "chord" ? chName(chosen.root, chosen.type) : null;
  const main = chosen ? chosen.name : "Tap a shape";
  const sub = empty ? TAP_HINT : [full, named && chosen.toks.map((t) => t.label).join(" "), chosen.inv, `frets ${fretsStr}`, `notes ${notesTxt}`].filter(Boolean).join(" · ");

  return (
    <div className="view finder">
      {/* The tap board first, full width as a neck is, with its readout under it. */}
      <section className="boardwrap" aria-label="Your shape" data-ishape>
        <TapBoard key={hand} tuning={tuning} shape={shape} setShape={setShape} dotOf={dotOf} />
        {/* The readout, as on the other tabs: the name and its button on the title line, what it is made of under it. */}
        <div className="readout" data-readout>
          <div className="rd-t"><b className={chosen ? "rd-d" : "rd-m"} data-iname data-summary aria-live="polite">{main}</b></div>
          <span className="rd-b"><Btn quiet onClick={clearShape} disabled={empty} data-clear>Clear</Btn></span>
        </div>
      </section>
      <div className="rdx"><div className="rdx-p"><span className="rd-s" data-ifrets>{sub}</span></div></div>
      <div className="cw">
        <div className="pane"><p className="vdesc" data-desc="identify">{DESC.identify}</p></div>
        <Bar><LabelsGrp value={labelMode} set={setLabelMode} /></Bar>

      {list.length > 1 && <Also key={shape.join(",")} list={list.filter((r) => r.id !== chosen.id)} onPick={(id) => set({ iname: id })} />}
      {bassed.length > 0 && (
        <Fold key={"b" + shape.join(",")} title="If the bass plays" data-bassed>
          <ul className="ibass">{bassed.map((b) => <li key={b.bass}><b>{b.bass}</b><span>{b.names[0]}{b.names[1] && <span className="text-muted"> · {b.names[1]}</span>}</span></li>)}</ul>
        </Fold>
      )}

      {chosen && shapes && (
        <section aria-label="Shapes" data-ishapes style={{ marginTop: 4 }}>
          <CardGrid id="atlas-cards-i" heading={[shapes.head, shapes.note]} count={shapes.count}>
            {shapes.cards.map((c0) => {
              const c = { ...c0, ...frame(tuning, c0.cells) }, on = c.id === shapes.lit;
              return (
                <AtlasCard key={c.id} card={c} sub={tonesOf(c, labelMode)} on={on} onToggle={() => {}} setHov={() => {}} onOpen={() => onOpen(c)} openLabel="Arpeggio"
                  mark={c.mark} markColour={c.kind === "caged" ? POS_COLOR[c.form] : c.kind === "shape" ? THEME.sel : null}
                  formTag={c.kind !== "caged" && c.forms.length ? { label: formName(c.forms), line: formLine(c.forms) } : null}
                  extraTag={on && c.kind !== "shape" ? { label: "Your shape", colour: THEME.sel } : null}>
                  <ChordNeck tuning={tuning} card={c} labelMode={labelMode} />
                </AtlasCard>
              );
            })}
          </CardGrid>
          <div className="ito">
            <Btn data-tochords onClick={toChords}>All {shapes.total} {chName(chosen.root, chosen.q)} voicings in Chord<Icon name="right" size={18} /></Btn>
            <span className="text-xs text-muted">Opens Chord → Voicing on {chName(chosen.root, chosen.q)}, every voicing type.</span>
          </div>
        </section>
      )}

      </div>
    </div>
  );
}
