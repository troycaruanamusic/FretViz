// Fretboard Trainer · the Chord finder tab ("Identify" to v0.58, renamed by decision 80; the link keeps p=identify; build plan
// step 7, Identify mock-up of 19 Nov; TC's answers of 19 and 20 Nov; its own tab since Build A): tap a shape on a 21-fret board, read its names, and see its shapes as voicing cards. The matcher is
// identify.js.
import React, { useMemo, useEffect } from "../../core/react.js";
import { THEME } from "../../core/theme.js";
import { Btn, Bar, Grp, LabelsGrp, Icon, useMedia, PHONE_Q } from "../../core/ui.jsx";
import { CardGrid, AtlasCard } from "../../core/atlas.jsx";
import { TILE, ROOT, labOn } from "../../core/marker.js";
import { MARKERS, colPx, inlayAt } from "./guitar.js";
import { POS_COLOR, NEUTRAL_CT, formName } from "./caged.js";
import { CH_TYPES, CH_TYPE_KEYS, chAvail, chName, chordCards, chSort, shapeCard } from "./chordshapes.js";
import { ChordNeck, tonesOf, formLine, frame, voicingRows } from "./atlaschords.jsx";
import { PLAIN, shapeInfo, readings, oneOver } from "./identify.js";
import { SaveStar } from "./savestar.jsx";
import { DESC } from "./desc.jsx";
import { StrLab } from "./neck.jsx";

// Undo (mock-up frames): the shapes before each tap, for this visit to the app; not in the link.
const HIST = [];
const LOWEST = 5;
// The board's instruction (v0.49, TC 29 Nov): a second tap removes the note and so mutes the string; the string button toggles.
const TAP_HINT = "One note per string. A tap places a note; a second tap removes it and mutes the string (×).";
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

// Chord names as one radio group: arrow keys move and choose, as a Track does.
function NameList({ list, chosen, onPick }) {
  const onKeyDown = (e) => {
    const step = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const i = list.findIndex((r) => r.id === chosen.id), n = (i + step + list.length) % list.length;
    onPick(list[n].id);
    const el = e.currentTarget.querySelectorAll('[role="radio"]')[n];
    if (el) el.focus();
  };
  return (
    <div role="radiogroup" aria-label="Chord names" className="inames" onKeyDown={onKeyDown}>
      {list.map((r) => {
        const on = r.id === chosen.id, g = r.gen;
        return (
          <button key={r.id} data-name={r.id} role="radio" aria-checked={on} tabIndex={on ? 0 : -1} onClick={() => onPick(r.id)} className={"iname" + (on ? " on" : "")}>
            <span className="iname-big">{r.name}</span>
            <span className="iname-mid"><span className="iname-full">{r.full}</span><span className="text-xs text-muted">{r.degs.join(" ")} · {r.invText}</span></span>
            <span className="iname-tags">
              <span className="atag">{r.omit ? "No 5th" : "Exact"}</span>
              {g && <span className="atag ptag" style={g.kind === "caged" ? { "--pos": POS_COLOR[g.form] } : undefined}>{g.mark}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}

// range (Build C): the fret range, so the count on the link to Chord is the Voicing list's.
export function IdentifyPage({ tuning, at, setAt, labelMode, setLabelMode, onOpen, toVoicings, range, hand = "right" }) {
  const { ishape: shape, iname } = at;
  const set = (p) => setAt((a) => ({ ...a, ...p }));
  // Every change of shape is one undo step and drops the chosen name, so the new shape opens on its first name.
  const setShape = (next) => { HIST.push(shape); set({ ishape: next, iname: null }); };
  const undo = () => { if (HIST.length) set({ ishape: HIST.pop(), iname: null }); };
  const clearShape = () => setShape(shape.map(() => null));

  const info = useMemo(() => shapeInfo(tuning, shape), [tuning, shape.join(",")]);
  const list = useMemo(() => readings(tuning, shape), [tuning, shape.join(",")]);
  const over = useMemo(() => (list.length ? [] : oneOver(tuning, shape)), [tuning, shape.join(","), list]);
  const chosen = list.find((r) => r.id === iname) || list[0] || null;
  const empty = !info.cells.length, few = info.pcs.length < 3;

  // Dot labels follow the chosen name (call 6); with none, plain note names.
  const lab = (pc) => (labelMode === "none" ? "" : chosen ? (labelMode === "name" ? chosen.ctx.name(pc) : chosen.ctx.deg((((pc - chosen.root) % 12) + 12) % 12)) : PLAIN[pc]);
  const dotOf = (s, f) => { const pc = (tuning.open[s] + f) % 12; return { label: lab(pc), root: !!chosen && pc === chosen.root }; };
  const spell = (pc) => (chosen ? chosen.ctx.name(pc) : PLAIN[pc]);
  const low = [...info.cells].sort((a, b) => b.s - a.s);
  const fretsStr = [...shape].reverse().map((f) => (f === null ? "x" : f)).join(" ");

  // Shapes (call 7): a generated shape shows its family, yours lit and tagged; otherwise a Your shape card, then the chord's
  // lowest shapes of every type (Chords mode's order, lowest copies).
  const shapes = useMemo(() => {
    if (!chosen) return null;
    const { root, q, gen, ctx } = chosen, nm = ctx.rn + ctx.sfx;
    const all = chordCards(tuning, root, q, CH_TYPE_KEYS, false);
    // The Voicing list's count for the chord with its filters cleared (Build C: every copy inside the fret range).
    const total = voicingRows(tuning, root, q, range).length;
    if (gen) {
      const fam = chordCards(tuning, root, q, [gen.kind], false);
      if (gen.k) fam.push(gen);
      return { head: `${nm} · ${CH_TYPES.find(([k]) => k === gen.kind)[1]}`, note: "Your shape is lit.", count: fam.length, lit: gen.id, cards: fam.sort(chSort), total };
    }
    const mine = shapeCard(tuning, root, q, info.cells);
    const lowest = [...all].sort(chSort).slice(0, LOWEST);
    return { head: `${nm} · your shape and the lowest ${lowest.length}`, note: chAvail(q).includes("caged") ? "" : `${nm} has no CAGED form; these come from its other voicing types.`, count: null, lit: mine.id, cards: [mine, ...lowest], total };
  }, [tuning, chosen && chosen.id, shape.join(","), range.key]);

  const toChords = () => toVoicings(chosen.root, chosen.q);
  const plainNotes = info.pcs.map((p) => PLAIN[p]).join(" ");
  const notesTxt = low.map((c) => spell((tuning.open[c.s] + c.f) % 12)).join(" ");
  // The readout (design build; the 12 Dec mock-up): the chord's name at the display size (spec 3.2, 24 px), its degrees and
  // inversion, frets, notes and bass; with no shape, the board's instruction.
  const main = empty ? "No notes" : chosen ? chName(chosen.root, chosen.q) : few ? "Names from 3 notes" : "No name";
  const sub = empty ? TAP_HINT : [chosen && `${chosen.degs.join(" ")} · ${chosen.invText}`, `frets ${fretsStr}`, `notes ${notesTxt}`, `bass ${spell(info.bassPc)}`].filter(Boolean).join(" · ");

  return (
    <div className="view finder">
      {/* The tap board first, full width as a neck is, with its readout under it. */}
      <section className="boardwrap" aria-label="Your shape" data-ishape>
        <TapBoard key={hand} tuning={tuning} shape={shape} setShape={setShape} dotOf={dotOf} />
        <div className="readout" data-readout>
          <div className="rd-t">
            <b className={chosen ? "rd-d" : "rd-m"} data-iname data-summary>{main}</b>
            <span className="rd-s" data-ifrets>{sub}</span>
          </div>
          <span className="rd-b">{!empty && <SaveStar name={(chosen ? chName(chosen.root, chosen.q) + " · " : "Shape · ") + fretsStr} />}</span>
        </div>
      </section>
      <div className="cw">
        <div className="pane"><p className="vdesc" data-desc="identify">{DESC.identify}</p></div>
        {/* One row of controls (the 12 Dec mock-up): the shape's Undo and Clear, and Labels in the same place as elsewhere. */}
        <Bar label="Shape">
          <Grp cap="Shape">
            <Btn quiet onClick={undo} disabled={!HIST.length} data-undo>Undo</Btn>
            <Btn quiet onClick={clearShape} disabled={empty} data-clear>Clear</Btn>
          </Grp>
          <LabelsGrp value={labelMode} set={setLabelMode} />
        </Bar>

      {chosen && (
        <section className="card inl" aria-label="Names">
          <h2 className="lhead">Names<span className="text-xs text-muted">{list.length}</span>{list.length > 1 && <span className="text-xs text-muted">Same notes, more than one name. Root in the bass comes first.</span>}</h2>
          <NameList list={list} chosen={chosen} onPick={(id) => set({ iname: id })} />
        </section>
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

      {!chosen && !few && (
        <div role="status" className="card empty" data-inomatch>
          <h2>No chord in the list matches {plainNotes}</h2>
          <p className="text-sm text-muted" style={{ margin: 0, lineHeight: 1.45, maxWidth: 620 }}>{info.pcs.length > 4
            ? `It has ${["", "", "", "", "four", "five", "six"][info.pcs.length]} different notes. The chord list goes up to four-note chords; 9th, 11th and 13th chords come later.`
            : `No chord in the list has exactly these ${["", "", "", "three", "four"][info.pcs.length]} notes. 9th, 11th, 13th and altered chords come later.`}</p>
          {over.length > 0 && (
            <div className="flex flex-col" style={{ gap: 6 }}>
              <p className="lhead" style={{ margin: 0 }}>Closest, with one note left over</p>
              <ul className="iover" aria-label="Closest, with one note left over">
                {over.map((o) => <li key={o.id} data-over={o.id} className="atag"><b className="text-body">{o.name}</b><span>{o.rest}</span></li>)}
              </ul>
            </div>
          )}
        </div>
      )}
      </div>
    </div>
  );
}
