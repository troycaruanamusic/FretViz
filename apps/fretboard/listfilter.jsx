// FretViz · a list's own filters (v0.63, item 178 a, TC 14 Dec): a funnel button in the list's header row, with the count of
// filters on as a badge, and each filter on as a chip with ✕ beside it; the filters themselves in a sheet ("Filter", with Clear
// all in its head while any is on). The bar's Filter under the neck is now Show (neck.jsx), so "Filter" names only a list's.
// Used by the Scale tab's runs and positions (pathlist.jsx) and the Chord tab's voicings (atlaschords.jsx).
import React, { useState } from "../../core/react.js";
import { Icon, Chip, ClearAll, Sheet } from "../../core/ui.jsx";

// chips: [[text, clear]] for the filters on; title: the sheet's title; what: the list's name for the button's label; children:
// the sheet's groups (a Bar). onClear: Clear all.
export function ListFilter({ chips, what, onClear, children, title = "Filter" }) {
  const [open, setOpen] = useState(false);
  const n = chips.length;
  return (
    <React.Fragment>
      <button type="button" className={"btn quiet lfbtn" + (n ? " has" : "")} aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}
        aria-label={`Filter ${what}${n ? `, ${n} on` : ""}`} title={`Filter ${what}`} data-lfilter>
        <Icon name="filter" />{n > 0 && <span className="badge" aria-hidden="true">{n}</span>}
      </button>
      {chips.map(([t, clear]) => <Chip key={t} text={t} onClear={clear} />)}
      {open && (
        <Sheet title={title} id="lfilter" onDone={() => setOpen(false)} head={n > 0 ? <ClearAll onClick={onClear} /> : null}>
          {children}
        </Sheet>
      )}
    </React.Fragment>
  );
}
