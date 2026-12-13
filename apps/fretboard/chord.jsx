// Fretboard Trainer · the Chord tab (Build A, E9 model; mock-up call 6): Voicing | Arpeggio, a segmented control at the head
// of the Chord pane since the design build (TC 13 Dec, item 123 a; sub-tabs above the view from v0.50).
//   Voicing: one voicing on the neck, the list of the chord's voicings under it (Build C).
//   Arpeggio: the chord's tones across the neck (v0.41's Neck, Show: Chord; "All positions" until v0.58, renamed by decision
//   74). Pick by and Numbers from are cut (decision 76): the chord comes from Root and Quality, numbered from its own root.
// In key moved to Harmony · Chords in the structural pass (v0.59, decision 59; harmony.jsx).
// Voicing and Arpeggio share one Root and Quality (TC, 25 Nov).
import React from "../../core/react.js";
import { QUAL_COMMON, QUAL_MORE } from "../../core/chords.js";
import { SegCtl, Grp, Sel, CHORD_LABELS } from "../../core/ui.jsx";
import { Board } from "./neck.jsx";
import { VoicingView } from "./atlaschords.jsx";
import { CH_QUALS, chRootName } from "./chordshapes.js";
import { chordQ, qualPatch } from "./url.js";

// The link keeps "all" for Arpeggio, so links from v0.42 on open it (decision 80: names change, the link format does not).
export const SHOWS = [["voicing", "Voicing"], ["all", "Arpeggio"]];
// Quality (mock-up call 5, the E9 grouped menu): the common qualities, then the More groups.
const QUAL_OPTS = [{ group: "Common", items: QUAL_COMMON }, ...QUAL_MORE.map(([group, qs]) => ({ group, items: qs }))];

export function ChordGroups({ cfg, update, onChange = () => {} }) {
  const q = chordQ(cfg);
  return (
    <Grp cap="Chord">
      <Sel label="Root" value={cfg.root} options={Array.from({ length: 12 }, (_, r) => [r, chRootName(r, q)])} onChange={(v) => { update({ arpMode: "quality", root: +v }); onChange(); }} />
      <Sel label="Quality" value={q} options={QUAL_OPTS} onChange={(v) => { update({ arpMode: "quality", ...qualPatch(v, cfg.tonality) }); onChange(); }} />
    </Grp>
  );
}

// The Chord tab's views (TC 13 Dec, item 123 a): one segmented control, the first group of the Chord pane, so the neck sits at
// one height on every tab (was a second row of tabs above the view, v0.50).
export function ChordPage(props) {
  return <ChordView {...props} />;
}

function ChordView({ tuning, cfg, update, globals, cshow, setCshow, at, setAt, onAll }) {
  const show = <Grp cap="Chord view"><SegCtl label="Chord view" items={SHOWS} value={cshow} onChange={setCshow} /></Grp>;
  const clearLit = () => setAt((a) => ({ ...a, clit: null }));
  const lead = <React.Fragment>{show}<ChordGroups cfg={cfg} update={update} onChange={clearLit} /></React.Fragment>;
  if (cshow === "voicing") return <VoicingView tuning={tuning} cfg={cfg} at={at} setAt={setAt} globals={globals} onAll={onAll} lead={lead} />;
  // Arpeggio: the chord from Root and Quality, labeled from its own root. The state's arpMode still decides whether the chord
  // follows a Key change (state.js keyPatch); it no longer picks the controls or the numbering, so the board reads "quality".
  return <Board tuning={tuning} cfg={{ ...cfg, scope: "arpeggio", arpMode: "quality" }} update={update} globals={globals} lead={lead} labelOpts={CHORD_LABELS} desc="all" paneName="Chord" />;
}
