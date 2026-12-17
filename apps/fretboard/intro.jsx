// FretViz · the welcome card (v0.64, item 200 a): over the neck on the first run in a browser (ft:welcome). One sentence and one
// button since v0.65 (item 223, TC 16 Dec); the quick tour and Help's two buttons for them are gone. Copy: no second person.
import React from "../../core/react.js";
import { Btn } from "../../core/ui.jsx";

const KEY = "ft:welcome";
// Storage that cannot be read (a private window, a sandboxed frame) would show the card on every open, so it counts as seen.
export function welcomeSeen() { try { return window.localStorage.getItem(KEY) === "1"; } catch (e) { return true; } }
export function saveWelcome() { try { window.localStorage.setItem(KEY, "1"); } catch (e) { /* storage unavailable */ } }

export const Welcome = ({ onClose }) => (
  <section className="welcome" aria-label="Welcome" data-welcome>
    <p>FretViz shows where scales and chords sit on the guitar neck: pick a key and a scale or chord, then tap a shape to see it.</p>
    <Btn onClick={onClose} data-explore>Start</Btn>
  </section>
);
