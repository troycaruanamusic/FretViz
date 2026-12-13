// Fretboard Trainer · the Harmony tab (structural pass, v0.59; decisions 58, 59, 73–80 and the 3 Dec mock-up's structure,
// docs/reviews/Harmony_Mockup_2026-12-03.md, built on the v0.58 kit). It takes the Modes tab's place.
//   Chords: Chord → In key moved unchanged (chords.jsx), its Drop 2 / Drop 3 caption now Type, with Arpeggio in the readout.
//   Modes: the Modes chart on the shared Key (modes.jsx).
// Intervals (3rds · 4ths · 6ths · 10ths, decision 65) comes in its own build (91 a, step 3) and becomes the first view and the
// one Harmony opens on (decision 78); until then Harmony opens on Chords.
// The views are the first control of the Harmony pane (item 123 a), as the Chord tab's are; on a phone the pane tabs read
// Harmony · View (item 132 a).
import React from "../../core/react.js";
import { KEY_NAME } from "../../core/notes.js";
import { uniAcc } from "../../core/spelling.js";
import { Btn, Grp, SegCtl, LabelsGrp, INKEY_LABELS } from "../../core/ui.jsx";
import { KeyGroup } from "./neck.jsx";
import { ChordsPage } from "./chords.jsx";
import { ModesPage } from "./modes.jsx";
import { parentPatch } from "./state.js";

// The link writes hv on every Harmony view (url.js), so a later default (Intervals) cannot change what an older link opens.
export const HARMONY_VIEWS = [["chords", "Chords"], ["modes", "Modes"]];

// In key's chord qualities (core/chords.js CH_Q) as the Chord tab's (core/chords.js QUAL_*). Harmonic minor's i(maj7) and
// III+maj7 have no Chord-tab quality, so their Arpeggio button is off.
const ARP_Q = { maj: "major", min: "minor", dim: "dim", maj7: "maj7", m7: "min7", dom7: "dom7", m7b5: "m7b5", dim7: "dim7" };

export function HarmonyPage({ hv, setHv, tuning, cfg, update, globals, ch, setCh, md, setMd, onNeck, onArp }) {
  const views = <Grp cap="Harmony view"><SegCtl label="Harmony view" items={HARMONY_VIEWS} value={hv} onChange={setHv} /></Grp>;
  // Key and Major / Minor with the standard key names, as In key had them.
  const names = KEY_NAME[cfg.keyMode].map((n, i) => [i, uniAcc(n)]);
  if (hv === "modes") {
    // A Key changed here ends the finder's mark (the chart moves away from the key it found).
    const keyUpdate = (p) => { update(p); setMd((m) => (m.hit === null && m.lkRoot === "" && m.lkMode === "" ? m : { ...m, hit: null, lkRoot: "", lkMode: "" })); };
    return <ModesPage cfg={cfg} md={md} setMd={setMd} onNeck={onNeck} onParent={(p) => update(parentPatch(cfg, p))} pane={globals.pane} setPane={globals.setPane}
      lead={<React.Fragment>{views}<KeyGroup cfg={cfg} update={keyUpdate} names={names} /></React.Fragment>} />;
  }
  // Chords. Arpeggio (decision 76, call 8): opens Chord · Arpeggio on the chosen chord (V7 → G7), whole neck.
  const arp = (cur, name) => {
    const q = ARP_Q[cur.q];
    return <Btn quiet data-arp disabled={!q} onClick={() => q && onArp(cur.root, q)} aria-label={q ? `Arpeggio of ${name}` : `No arpeggio view for ${name}`} title={q ? undefined : `${name} is not among the Chord tab's qualities`}>Arpeggio</Btn>;
  };
  return <ChordsPage tuning={tuning} cfg={cfg} update={update} ch={ch} setCh={setCh} labelMode={globals.labelMode} setLabelMode={globals.setLabelMode} size={globals.neckSize} hand={globals.hand} globals={globals}
    paneName="Harmony" extra={arp}
    lead={<React.Fragment>{views}<KeyGroup cfg={cfg} update={update} names={names} /></React.Fragment>}
    tail={<LabelsGrp value={globals.labelMode} set={globals.setLabelMode} opts={INKEY_LABELS} />} />;
}
