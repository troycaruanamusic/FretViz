// FretViz · the head's two icon buttons (design build, 13 Dec 2026; family spec 3.8.1: the name at the left, at most
// two icon buttons at the right; TC 12 Dec, items 111–119).
//   ⋯ opens a menu: Start over (v0.65, item 220), Copy link, Help (a page in place of the view).
//   ⚙ opens Settings as a sheet: Theme, Hand, Neck size, CAGED colors and Show all notes (v0.65, item 213), the settings kept in
//   this browser and not in links (v0.57, TC 30 Nov). Theme is a dropdown (item 127 a); Hand, Neck size and CAGED colors are segmented controls.
import React, { useState, useEffect } from "../../core/react.js";
import { IconBtn, Sheet, Sel, SegCtl, Grp, Toggle } from "../../core/ui.jsx";
import { THEMES } from "../../core/theme.js";
import { HANDS } from "../../core/hand.js";
import { PALETTES } from "../../core/dots.js";
import { NECK_SIZES } from "./guitar.js";

export function SettingsMenu({ theme, setTheme, hand, setHand, neckSize, setNeckSize, palette, setPalette, allNotes, setAllNotes }) {
  const [open, setOpen] = useState(false);
  return (
    <React.Fragment>
      <IconBtn icon="gear" label="Settings" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)} data-settings />
      {open && (
        <Sheet title="Settings" id="settings" onDone={() => setOpen(false)}>
          <section className="bar" aria-label="Settings">
            <Grp cap="Theme"><Sel label="Theme" value={theme} options={THEMES} onChange={setTheme} /></Grp>
            <Grp cap="Hand"><SegCtl label="Hand" items={HANDS.map(([k, l, note]) => [k, l, `${l}, ${note}`])} value={hand} onChange={setHand} /></Grp>
            <Grp cap="Neck size"><SegCtl label="Neck size" items={NECK_SIZES.map(([k, l]) => [k, k, l])} value={neckSize} onChange={setNeckSize} /></Grp>
            <Grp cap="CAGED colors"><SegCtl label="CAGED colors" items={PALETTES} value={palette} onChange={setPalette} /></Grp>
            <Grp cap="Notes outside the scale or chord"><Toggle on={allNotes} onClick={() => setAllNotes(!allNotes)} data-allnotes>Show all notes</Toggle></Grp>
          </section>
          <p className="snote">Kept in this browser, not in links. Color-safe: CAGED colors that stay apart with red-green or blue-yellow color-vision loss. Show all notes: on Scale and Arpeggio.</p>
        </Sheet>
      )}
    </React.Fragment>
  );
}

// The ⋯ menu: a tap outside or Escape closes it (Escape returns focus to ⋯).
export function MoreMenu({ onStart, onCopy, onHelp, help }) {
  const [open, setOpen] = useState(false);
  const ref = React.useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const down = (e) => { if (!ref.current.contains(e.target)) setOpen(false); };
    const key = (e) => { if (e.key === "Escape") { setOpen(false); ref.current.querySelector("button").focus(); } };
    document.addEventListener("pointerdown", down);
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("pointerdown", down); document.removeEventListener("keydown", key); };
  }, [open]);
  const item = (l, f, data) => <button type="button" role="menuitem" className="hmitem" data-mi={data} onClick={() => { setOpen(false); f(); }}>{l}</button>;
  return (
    <div ref={ref} className="hmore">
      <IconBtn icon="more" label="More: Start over, Copy link, Help" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)} data-more />
      {open && <div role="menu" className="hmenu" data-menu>{item("Start over", onStart, "start")}{item("Copy link", onCopy, "copy")}{item(help ? "Close Help" : "Help", onHelp, "help")}</div>}
    </div>
  );
}
