// FretViz · the Chord tab (Build A, E9 model; mock-up call 6): Voicing | Arpeggio, the first control under the neck (TC 13 Dec, item
// 123 a), then the chord's Root and Type, the Position tiles on Arpeggio, and Labels (one bar since v0.65, item 215).
//   Voicing: one voicing on the neck, the list of the chord's voicings under it (Build C).
//   Arpeggio: the chord's tones across the neck (v0.41's Neck, Show: Chord; "All positions" until v0.58, renamed by decision
//   74), numbered from the chord's own root.
// Voicing and Arpeggio share one Root and Type (TC, 25 Nov).
import React from "../../core/react.js";
import { QUAL_COMMON, QUAL_MORE } from "../../core/chords.js";
import { SegCtl, Grp, Sel, LabelsGrp } from "../../core/ui.jsx";
import { Board, PosTiles } from "./neck.jsx";
import { VoicingView } from "./atlaschords.jsx";
import { chRootName } from "./chordshapes.js";
import { POS_MAJOR } from "./caged.js";
import { chordQ, qualPatch } from "./url.js";

// The link keeps "all" for Arpeggio, so links from v0.42 on open it (decision 80: names change, the link format does not).
export const SHOWS = [["voicing", "Voicing"], ["all", "Arpeggio"]];
// The chord types (mock-up call 5, the E9 grouped menu): the common ones, then the More groups.
const QUAL_OPTS = [{ group: "Common", items: QUAL_COMMON }, ...QUAL_MORE.map(([group, qs]) => ({ group, items: qs }))];

function ChordGroups({ cfg, update, onChange }) {
  const q = chordQ(cfg);
  return (
    <Grp cap="Chord">
      <Sel label="Root" value={cfg.root} options={Array.from({ length: 12 }, (_, r) => [r, chRootName(r, q)])} onChange={(v) => { update({ arpMode: "quality", root: +v }); onChange(); }} />
      <Sel label="Chord type" value={q} options={QUAL_OPTS} onChange={(v) => { update({ arpMode: "quality", ...qualPatch(v, cfg.tonality) }); onChange(); }} />
    </Grp>
  );
}

export function ChordPage({ tuning, cfg, update, globals, cshow, setCshow, at, setAt, onAll }) {
  const clearLit = () => setAt((a) => ({ ...a, clit: null }));
  const lead = (
    <React.Fragment>
      <Grp cap="Chord view"><SegCtl label="Chord view" items={SHOWS} value={cshow} onChange={setCshow} /></Grp>
      <ChordGroups cfg={cfg} update={update} onChange={clearLit} />
      {/* The tiles name the shapes, and major and minor windows share their names and numbers. */}
      {cshow === "all" && <Grp cap="Position"><PosTiles posList={POS_MAJOR} pos={cfg.pos} onPick={(v) => { update({ pos: v }); globals.center(); }} /></Grp>}
      <LabelsGrp value={globals.labelMode} set={globals.setLabelMode} />
    </React.Fragment>
  );
  if (cshow === "voicing") return <VoicingView tuning={tuning} cfg={cfg} at={at} setAt={setAt} globals={globals} onAll={onAll} lead={lead} />;
  return <Board tuning={tuning} cfg={{ ...cfg, scope: "arpeggio" }} update={update} globals={globals} lead={lead} desc="all" />;
}
