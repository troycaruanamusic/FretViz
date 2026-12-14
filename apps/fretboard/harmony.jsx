// FretViz · the Harmony tab (structural pass, v0.59; decisions 58, 59, 73–80 and the 3 Dec mock-up's structure,
// docs/reviews/Harmony_Mockup_2026-12-03.md, built on the v0.58 kit). It takes the Modes tab's place.
//   Chords: Chord → In key moved unchanged (chords.jsx), its Drop 2 / Drop 3 caption now Type, with Arpeggio in the readout.
//   Modes (the chart on the shared Key, modes.jsx) is out for now (v0.63, item 183, TC 14 Dec): Harmony is Chords alone, with no
//   view switch; hv=modes links open Chords (url.js). modes.jsx stays in the repo, out of the build (BACKLOG).
// Intervals (3rds · 4ths · 6ths · 10ths, decision 65) comes in its own build (91 a, step 3) and becomes the first view and the
// one Harmony opens on (decision 78); until then Harmony opens on Chords.
// On a phone the pane tabs read Harmony · View (item 132 a).
import React from "../../core/react.js";
import { KEY_NAME } from "../../core/notes.js";
import { uniAcc } from "../../core/spelling.js";
import { Btn, LabelsGrp, INKEY_LABELS } from "../../core/ui.jsx";
import { KeyGroup } from "./neck.jsx";
import { ChordsPage } from "./chords.jsx";

// The link writes hv on every Harmony view (url.js), so a later default (Intervals) cannot change what an older link opens.
export const HARMONY_VIEWS = [["chords", "Chords"]];

// In key's chord qualities (core/chords.js CH_Q) as the Chord tab's (core/chords.js QUAL_*). Harmonic minor's i(maj7) and
// III+maj7 have no Chord-tab quality, so their Arpeggio button is off.
const ARP_Q = { maj: "major", min: "minor", dim: "dim", maj7: "maj7", m7: "min7", dom7: "dom7", m7b5: "m7b5", dim7: "dim7" };

export function HarmonyPage({ tuning, cfg, update, globals, ch, setCh, onArp }) {
  // Key and Major / Minor with the standard key names, as In key had them.
  const names = KEY_NAME[cfg.keyMode].map((n, i) => [i, uniAcc(n)]);
  // Chords. Arpeggio (decision 76, call 8): opens Chord · Arpeggio on the chosen chord (V7 → G7), whole neck.
  const arp = (cur, name) => {
    const q = ARP_Q[cur.q];
    return <Btn quiet data-arp disabled={!q} onClick={() => q && onArp(cur.root, q)} aria-label={q ? `Arpeggio of ${name}` : `No arpeggio view for ${name}`} title={q ? undefined : `${name} is not among the Chord tab's qualities`}>Arpeggio</Btn>;
  };
  return <ChordsPage tuning={tuning} cfg={cfg} update={update} ch={ch} setCh={setCh} labelMode={globals.labelMode} setLabelMode={globals.setLabelMode} size={globals.neckSize} hand={globals.hand} globals={globals}
    paneName="Harmony" extra={arp}
    lead={<KeyGroup cfg={cfg} update={update} names={names} />}
    tail={<LabelsGrp value={globals.labelMode} set={globals.setLabelMode} opts={INKEY_LABELS} />} />;
}
