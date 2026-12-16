// FretViz · the foot of a list (v0.64, items 192 a and 193 a, TC 15 Dec): Show more while rows are left, and Back to top under a
// long list. Used by the Scale tab's runs and positions (pathlist.jsx) and the Chord tab's voicings (atlaschords.jsx).
import React, { useEffect, useState } from "../../core/react.js";
import { Btn } from "../../core/ui.jsx";

// Long: the rows or cards drawn (body) take more than half the window, so their foot is a scroll away from the neck. Measured
// after every render and on resize; the foot itself is outside the measure, so the button never changes the answer.
function useLong(body) {
  const [long, setLong] = useState(false);
  useEffect(() => {
    const fit = () => setLong(!!body.current && body.current.offsetHeight > window.innerHeight / 2);
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  });
  return long;
}

// The top of the page: the tabs and the neck. Focus goes to the open tab, so a keyboard carries on from there.
function toTop() {
  window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  const tab = document.querySelector('.xtabs [aria-selected="true"]');
  if (tab) tab.focus({ preventScroll: true });
}

// total, limit: the rows in the list and those drawn; page: one step of Show more. "Show all 38" when the rest fits one more
// page, else "Show 24 more"; the list's header carries the count.
export function ListFoot({ body, total, limit, page, onMore }) {
  const long = useLong(body), left = total - limit;
  if (left <= 0 && !long) return null;
  return (
    <div className="lfoot">
      {left > 0 && <Btn quiet data-showmore onClick={onMore}>{left <= page ? `Show all ${total}` : `Show ${page} more`}</Btn>}
      {long && <Btn quiet data-totop onClick={toTop}>Back to top</Btn>}
    </div>
  );
}
