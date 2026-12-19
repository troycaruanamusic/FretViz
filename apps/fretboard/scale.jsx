// FretViz · the Scale tab (Build A and B, E9 model; the streamline round, v0.65): the neck, its readout (‹ › through the list,
// Whole neck) and the chosen run's notes; Key, Scale and Labels; the list of positions and runs under them.
import React from "../../core/react.js";
import { MODE_MENU, OTHER_SCALES, MODE_Q } from "../../core/scales.js";
import { Grp, Sel, LabelsGrp } from "../../core/ui.jsx";
import { Board, KeySel } from "./neck.jsx";
import { usePathRows, stepsOf, PathNav, PathPanel, PathSteps, PathList } from "./pathlist.jsx";
import { keyPatch } from "./state.js";

// One Scale menu (v0.65, item 216, TC 16 Dec): Major / Minor beside Key, the Scale menu and the Mode menu in one, the scales players
// name first at its head. A value is the state it sets: a seven-note scale by its mode; the pentatonics, the blues scales and the
// blend by layer and 3rd. Major and Minor stand in Common and, by their mode names (TC 29 Nov), in Modes: one state, so either
// choice reads as the Common one.
const COMMON = [["ionian", "Major"], ["aeolian", "Minor"], ["pentatonic.major", "Major pentatonic"], ["pentatonic.minor", "Minor pentatonic"], ["blues.major", "Major blues"], ["blues.minor", "Minor blues"]];
const SCALES = [{ group: "Common", items: COMMON }, { group: "Modes", items: MODE_MENU }, { group: "More", items: [["blended", "Major and minor"], ...OTHER_SCALES] }];
export const scaleValue = ({ scope, mode, keyMode }) => (scope === "scale" ? mode : scope === "blended" ? scope : `${scope}.${keyMode}`);
// The state a menu value sets. The blend keeps the 3rd in use, so it adds its notes to the shapes already on the neck.
// Item 222: the shape each kind opens on, C (1) for major and E (4) for minor (A minor pentatonic at frets 5–8, not 9–13). A change
// between major and minor moves from one to the other; a shape picked by hand stays.
const HOME = { major: 1, minor: 4 };
export function scalePatch(cfg, v) {
  const [scope, third] = v.includes(".") ? v.split(".") : [v === "blended" ? v : "scale", null];
  const km = third || (v === "blended" ? cfg.keyMode : MODE_Q(v)), n = { scope, ...(scope === "scale" ? { mode: v } : null) };
  if (km === cfg.keyMode) return n;
  return { ...keyPatch({ ...cfg, ...n }, { keyMode: km }, km), ...(scope === "scale" ? null : { mode: km === "major" ? "ionian" : "aeolian" }), pos: cfg.pos === HOME[cfg.keyMode] ? HOME[km] : cfg.pos };
}

export function ScalePage({ tuning, cfg, update, globals, at, setAt }) {
  const boardRef = React.useRef(null);
  // A row tap shows its path on the neck; when the neck is off screen it comes into view.
  const toBoard = () => {
    const el = boardRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.top < 0 || r.top > window.innerHeight * 0.6) el.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  const data = usePathRows(tuning, cfg, at);
  const { chosen, current } = data;
  // A path in the link that this scale and key do not have (a hand-edited link) is dropped, as a picked note is.
  React.useEffect(() => { if (at.pid && !chosen) setAt((a) => ({ ...a, pid: null, pstep: 0 })); });
  // A row: a position sets Position (TC 25 Nov), All the five together; a path takes Position's place. Choosing a Position clears
  // the path (main.jsx).
  const pick = (r, scroll = false) => {
    if (r.all) update({ pos: "all" });
    else if (r.win) { update({ pos: r.win.num }); setAt((a) => ({ ...a, pid: null, pstep: 0 })); }
    else { update({ pos: null }); setAt((a) => ({ ...a, pid: r.id, pstep: 0 })); }
    globals.center();
    if (scroll) toBoard();
  };
  const whole = () => { update({ pos: null }); setAt((a) => ({ ...a, pid: null, pstep: 0 })); };
  const steps = stepsOf(current);
  const stepCell = steps.length ? steps[Math.min(at.pstep, steps.length - 1)] : null;
  const path = chosen ? { id: chosen.id, set: new Set(chosen.cells.map((c) => c.s * 100 + c.f)), wins: chosen.wins.map((w) => w.num), lo: chosen.lo, hi: chosen.hi,
    chip: `${chosen.name}${chosen.kind === "run" ? " " + chosen.nps : ""}, frets ${chosen.fretsTxt}` } : null;
  const lead = (
    <React.Fragment>
      <Grp cap="Scale">
        <KeySel cfg={cfg} update={update} />
        <Sel label="Scale" value={scaleValue(cfg)} options={SCALES} onChange={(v) => update(scalePatch(cfg, v))} />
      </Grp>
      <LabelsGrp value={globals.labelMode} set={globals.setLabelMode} />
    </React.Fragment>
  );
  return (
    <Board tuning={tuning} cfg={cfg} update={update} globals={globals} lead={lead} boardRef={boardRef} path={path} stepCell={stepCell} lowCopies desc="scale"
      nav={<PathNav data={data} onPick={(r) => pick(r)} />}
      foot={<PathPanel data={data} onWhole={whole} />}
      under={<PathSteps tuning={tuning} data={data} at={at} setAt={setAt} />} list={at.pl === "pos" ? "cards" : "rows"}>
      <PathList tuning={tuning} data={data} at={at} setAt={setAt} onPick={(r) => pick(r, true)} labelMode={globals.labelMode} />
    </Board>
  );
}
