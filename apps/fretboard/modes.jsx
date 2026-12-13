// Fretboard Trainer · Harmony · Modes (the Modes tab until v0.58; in the Harmony tab since the structural pass, v0.59, decisions
// 59 and 75): the chart of the seven modes of one parent major key, on the shared Key (no Parent key menu of its own).
import React from "../../core/react.js";
import { MODES, MODE_REF, MODE_REF_OFF, MODE_ORD } from "../../core/scales.js";
import { Bar, Grp, Sel, LabelsGrp, Icon, PaneTabs } from "../../core/ui.jsx";
import { DESC } from "./desc.jsx";

// "1m<sup>7♭5</sup>" as text with a superscript, without innerHTML.
const supText = (s) => s.split(/<sup>|<\/sup>/).map((t, i) => (i % 2 ? <sup key={i}>{t}</sup> : t));

// The parent major key the chart shows, from the shared Key (decision 75; Claude's call 9 of the 3 Dec record, as built):
//   the Scale tab on one of the seven modes: that mode's parent, the mode marked (D Dorian: C major, Dorian marked), so a row's
//   "Show … in Scale" and a return to Harmony · Modes show the same chart;
//   otherwise a minor key: its relative major, Aeolian marked; a major key: itself, nothing marked.
export function parentOf(cfg) {
  const mi = MODES.findIndex(([k]) => k === cfg.mode);
  if (cfg.scope === "scale" && mi > 0) return { parent: (((cfg.keyRoot - MODE_REF_OFF[mi]) % 12) + 12) % 12, mark: mi, why: "mode" };
  if (cfg.keyMode === "minor") return { parent: (cfg.keyRoot + 3) % 12, mark: 5, why: "minor" };
  return { parent: cfg.keyRoot, mark: null, why: null };
}
// The parent key a root and a mode give (the reverse lookup, as in ChordCharts).
export const lookupParent = (r, m) => (((+r - MODE_REF_OFF[+m]) % 12) + 12) % 12;

// lead: the Harmony views and the Key (harmony.jsx); onParent(p): Find a parent key moves the shared Key to p major.
// pane / setPane: the phone's pane tabs (Harmony · View).
export function ModesPage({ cfg, md, setMd, onNeck, onParent, lead = null, pane = 1, setPane = () => {} }) {
  const { view, hit, lkRoot, lkMode, open } = md;
  const { parent, mark, why } = parentOf(cfg);
  const key = MODE_REF.order[parent];
  const sc = MODE_REF.keys[key];
  const set = (p) => setMd((m) => ({ ...m, ...p }));
  const rowRefs = React.useRef({});
  const scrollTo = (i) => setTimeout(() => {
    const el = rowRefs.current[i];
    if (el && el.scrollIntoView) el.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "nearest" });
  }, 30);
  // Reverse lookup: a root and a mode give the parent key; the shared Key moves there and the row is marked.
  const lookup = (r, m) => {
    if (r === "" || m === "") { set({ lkRoot: r, lkMode: m, hit: null }); return; }
    set({ lkRoot: r, lkMode: m, hit: +m });
    onParent(lookupParent(r, m));
    scrollTo(+m);
  };
  const toggleOpen = (i) => set({ open: open.includes(i) ? open.filter((x) => x !== i) : [...open, i] });
  // The finder's row holds only while the chart is still on the key it found (a Key changed since, here or on another tab, ends it).
  const found = hit !== null && lkRoot !== "" && lkMode !== "" && lookupParent(lkRoot, lkMode) === parent;
  const line = found ? `Parent key: ${key} major (${sc[hit]} ${MODE_REF.modes[hit].name} is its ${MODE_ORD[hit]} mode)`
    : why === "minor" ? `${sc[mark]} minor is Aeolian, the ${MODE_ORD[mark]} mode of ${key} major.`
    : why === "mode" ? `${sc[mark]} ${MODE_REF.modes[mark].name} is the ${MODE_ORD[mark]} mode of ${key} major.`
    : "Find a parent key: choose a root and a mode.";
  const lit = found ? hit : mark;

  return (
    <div className="view" data-pane={pane}>
      <div className="cw">
        {/* No neck here: the view's sentence and the pane tabs (Harmony · View, item 132 a), then the controls: the Harmony views,
            Key and Major / Minor, Find a parent key; View: Labels. Then the line and the chart. */}
        <div className="pane">
          <p className="vdesc" data-desc="hmodes">{DESC.hmodes}</p>
          <PaneTabs names={["Harmony", "View"]} value={pane} onChange={setPane} />
        </div>
        <Bar label="Choose" pane={1}>
          {lead}
          <Grp cap="Find a parent key">
            <Sel label="Root" value={lkRoot} options={[["", "Root…"], ...MODE_REF.rootLabels.map((l, p) => [p, l])]} onChange={(v) => lookup(v, lkMode)} />
            <Sel label="Mode" value={lkMode} options={[["", "Mode…"], ...MODE_REF.modes.map((m, i) => [i, m.name])]} onChange={(v) => lookup(lkRoot, v)} />
          </Grp>
        </Bar>
        <Bar label="View" pane={2}>
          {/* Labels: Notes · Degrees ("Numbers" until v0.58, decision 80; the link keeps mview=numbers). */}
          <LabelsGrp value={view} set={(v) => set({ view: v })} opts={[["notes", "Notes"], ["numbers", "Degrees"]]} />
        </Bar>
        <p className={"mstatus" + (found || mark !== null ? " on" : "")} data-lookup aria-live="polite">{line}</p>

      <section className="card" aria-labelledby="modes-title">
        <h2 id="modes-title" className="lhead">Modes of {key} major <span className="text-xs text-muted">{sc.join(" ")}</span></h2>
        <table className="mtab" role="table" aria-labelledby="modes-title">
          <thead role="rowgroup"><tr role="row">{["Deg", "Mode", "Quality", "Root", "Scale tones", "Solo over"].map((h) => <th key={h} role="columnheader" scope="col">{h}</th>)}<th role="columnheader" scope="col"><span className="sr">On the neck, details</span></th></tr></thead>
          {MODE_REF.modes.map((m, i) => {
            const rootPc = (parent + MODE_REF_OFF[i]) % 12;
            const hot = new Set(m.char);
            const name = `${sc[i]} ${m.name}`;
            const isOpen = open.includes(i);
            return (
              <tbody key={i} role="rowgroup" ref={(el) => { rowRefs.current[i] = el; }} className={"mbody" + (lit === i ? " hit" : "")}>
                <tr role="row" className="mrow" data-mode-row={m.name}>
                  <td role="cell" className="c-deg">{m.deg}</td>
                  <td role="cell" className="c-mode" style={{ fontWeight: 700 }}>{m.name}</td>
                  <td role="cell" className="c-q text-muted">{m.quality}</td>
                  <td role="cell" className="c-root" style={{ fontWeight: 700 }}>{sc[i]}</td>
                  <td role="cell" className="c-tones">
                    <span className="mlab">Scale tones</span>
                    {/* Light square: the characteristic tone, from MODE_REF char. Notes shows the name with its number below. */}
                    <div className="tones">{sc.map((_, j) => {
                      const n = sc[(i + j) % 7], f = m.formula[j];
                      return <span key={j} data-tone={j} data-hot={hot.has(j) ? "1" : undefined} className={"tone" + (hot.has(j) ? " hot" : "")}>
                        {view === "numbers" ? f : <React.Fragment>{n}<small>{f}</small></React.Fragment>}
                        {hot.has(j) && <span className="sr"> (characteristic tone)</span>}
                      </span>;
                    })}</div>
                  </td>
                  <td role="cell" className="c-solo"><span className="mlab">Solo over</span><span data-solo>{supText(m.solo)}</span></td>
                  <td role="cell" className="c-act">
                    <div className="macts">
                      <button type="button" data-neck={i} onClick={() => onNeck(rootPc, MODES[i][0], sc[i][0])} className="btn link">Show {name} in Scale</button>
                      <button type="button" onClick={() => toggleOpen(i)} aria-expanded={isOpen} aria-controls={`mdet-${i}`} aria-label={`${m.name} details`} className="arrow sq mtog"><span style={{ display: "flex", transform: isOpen ? "rotate(180deg)" : "none" }}><Icon name="down" /></span></button>
                    </div>
                  </td>
                </tr>
                {isOpen && (
                  <tr role="row" className="mdet"><td role="cell" colSpan={7} id={`mdet-${i}`}>
                    {/* The rest of the ChordCharts row, in its wording. */}
                    <dl className="mdl" data-detail={m.name}>
                      {[["Solo over", supText(m.solo)], ["Vamp", m.vamp], ["Color note", m.color], ["Avoid / resolve", m.avoid], ["Feel", m.feel]].map(([l, v]) => <div key={l}><dt>{l}</dt><dd>{v}</dd></div>)}
                    </dl>
                  </td></tr>
                )}
              </tbody>
            );
          })}
        </table>
      </section>
      </div>
    </div>
  );
}
