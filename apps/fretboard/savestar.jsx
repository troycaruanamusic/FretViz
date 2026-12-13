// Fretboard Trainer · ☆ in the readout under a neck (v0.54, Saved views). Its own file, with only core imports, as the boards
// that draw it are imported by url.js (saved.jsx reads links, so it cannot be imported by a board).
import { useContext, createContext } from "../../core/react.js";
import { Icon, useMedia } from "../../core/ui.jsx";

// The app gives the ☆ buttons the current view's link, the list, save and un-save.
export const SavedCtx = createContext(null);

// ☆ in the readout. name: the readout's line, as the new view's name. Already saved: ★ (the drawn star filled), which un-saves
// it (v0.57, TC 30 Nov, HANDOFF §4 item 17 b: a favorites toggle), with Undo at the foot of the window; Saved in the ⋯ menu
// still lists every view. A toggle (selector table): the fill shows the state; a round icon button under 700 px, with its word
// from 700 px.
export function SaveStar({ name }) {
  const s = useContext(SavedCtx);
  const wide = useMedia("(min-width:700px)");
  if (!s) return null;
  const id = s.idOf(s.cur);
  return (
    <button type="button" className={"btn quiet star" + (wide ? "" : " round")} data-star={id ? "on" : "off"} aria-pressed={!!id} aria-label="Saved view"
      title={id ? "Saved · tap to remove from Saved" : "Save this view"} onClick={() => (id ? s.unsave(id) : s.save(name))}>
      <Icon name="star" filled={!!id} />{wide && (id ? "Saved" : "Save")}
    </button>
  );
}
