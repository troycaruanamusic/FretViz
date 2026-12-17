// OUT OF THE BUILD since v0.65 (item 209): kept for its return, imported by nothing (over.js).
// FretViz · Over's controls (v0.61). In the Scale pane (item 125 a): Over, one dropdown with None first; Root and
// Numbers from appear while Over is on, Root grayed out for Scale's chord (its root is the scale's, call 10 of 3 Dec). Pinned
// under the readout while Over is on (items 82 a, 129 a): Degree in key, seven equal segments, a tap sets Over to that triad.
import React from "../../core/react.js";
import { Grp, Sel, Track, Seg, SegCtl } from "../../core/ui.jsx";
import { OVER_MENU, overRootName, overTypeName, degreeRow } from "./over.js";

export const NUM_FROM = [["scale", "Scale root"], ["over", "Over root"]];

// A change of set keeps the root while Over stays on a chosen set; from None or Scale's chord the root starts at the key's,
// the scale's own root. Pick (Filter) is cleared: Highlight is off while Over is on.
export function overPatch(cfg, v) {
  if (v === "none") return { over: null };
  if (v === "ct") return { over: "ct", focus: [] };
  return { over: v, overRoot: cfg.over && cfg.over !== "ct" ? cfg.overRoot : cfg.keyRoot, focus: [] };
}

export function OverGroups({ cfg, update }) {
  const on = !!cfg.over, ct = cfg.over === "ct";
  const t = ct || !on ? "major" : cfg.over;
  return (
    <React.Fragment>
      <Grp cap="Over" data-overgrp>
        {on && <Sel label="Over root" cls="oroot" value={ct ? cfg.keyRoot : cfg.overRoot} disabled={ct}
          options={Array.from({ length: 12 }, (_, r) => [r, overRootName(cfg, r, t)])} onChange={(v) => update({ overRoot: +v })} />}
        <Sel label="Over: chord or scale" cls="otype" value={cfg.over || "none"} options={OVER_MENU} onChange={(v) => update(overPatch(cfg, v))} />
      </Grp>
      {on && <Grp cap="Numbers from" data-onum><SegCtl label="Numbers from" items={NUM_FROM} value={cfg.overNum} onChange={(v) => update({ overNum: v })} /></Grp>}
    </React.Fragment>
  );
}

export function DegreeRow({ cfg, update }) {
  return (
    <div className="degrow" role="group" aria-label="Degree in key" data-degrow>
      <span className="cap" aria-hidden="true">Degree in key</span>
      <Track label="Degree in key">
        {degreeRow(cfg).map(({ rn, root, type }) => (
          <Seg key={rn} active={cfg.over === type && cfg.overRoot === root} aria-label={`${rn}: ${overTypeName(overRootName(cfg, root, type), type)}`}
            onClick={() => update({ over: type, overRoot: root, focus: [] })}>{rn}</Seg>
        ))}
      </Track>
    </div>
  );
}
