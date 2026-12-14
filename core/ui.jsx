// Shared core · the family control kit (design build, 13 Dec 2026; spec 3.6–3.8 in the ChordCharts repo's
// docs/family/Family_Design_System.md): drawn icons, the segmented control (Track + Seg), buttons, the dropdown, the toggle,
// round arrow buttons, the steppers, pick tiles, chips, the sheet, tabs, pane tabs and the media queries. Styles: design.css.
import React, { useState, useEffect } from "./react.js";
import { createPortal } from "react-dom";

// Drawn icons (3.7): a 24-unit grid, 2 px stroke, round caps and joins, currentColor. No typed glyph stands in for an icon.
const PATHS = {
  left: "M14.5 6l-6 6 6 6", right: "M9.5 6l6 6-6 6", down: "M6 9.5l6 6 6-6", up: "M6 14.5l6-6 6 6",
  x: "M6.5 6.5l11 11M17.5 6.5l-11 11", plus: "M12 5.5v13M5.5 12h13", minus: "M5.5 12h13",
  star: "M12 3.8l2.5 5.2 5.6.8-4.1 4 1 5.6L12 16.8l-5 2.6 1-5.6-4.1-4 5.6-.8z",
  // A list's Filter (v0.63, item 178 a): a funnel.
  funnel: "M4.5 5.5h15l-5.8 7v5.6l-3.4 1.6v-7.2z",
  gear: "M19.08 9.84L21.85 10.26L21.85 13.74L19.08 14.16L18.53 15.47L20.19 17.74L17.74 20.19L15.47 18.53L14.16 19.08L13.74 21.85L10.26 21.85L9.84 19.08L8.53 18.53L6.26 20.19L3.81 17.74L5.47 15.47L4.92 14.16L2.15 13.74L2.15 10.26L4.92 9.84L5.47 8.53L3.81 6.26L6.26 3.81L8.53 5.47L9.84 4.92L10.26 2.15L13.74 2.15L14.16 4.92L15.47 5.47L17.74 3.81L20.19 6.26L18.53 8.53ZM15 12a3 3 0 1 1-6 0a3 3 0 1 1 6 0Z",
};
export function Icon({ name, size = 20, filled = false }) {
  const st = { display: "block", flex: "none" };
  if (name === "more") return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="currentColor" style={st}><circle cx="5" cy="12" r="1.9" /><circle cx="12" cy="12" r="1.9" /><circle cx="19" cy="12" r="1.9" /></svg>;
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={st}><path d={PATHS[name]} /></svg>;
}

// One option of a segmented control: lit (an ink pill) when chosen. A radio in its Track's radio group; only the chosen one is a
// tab stop (A11y-W4, A11y-W5). pos: a window color, drawn as a bar under the label (Position).
export function Seg({ active, onClick, children, pos = null, disabled = false, tone, ...rest }) {
  const style = pos ? { "--pos": pos } : undefined;
  return (
    <button type="button" role="radio" aria-checked={!!active} tabIndex={active ? 0 : -1} onClick={onClick} disabled={disabled} aria-disabled={disabled || undefined}
      className="seg" data-pos={pos ? "1" : undefined} style={style} {...rest}>{children}</button>
  );
}
// The segmented control (3.7): a labelled radio group in a 1.5 px ink frame, options of equal width (fit: as wide as their
// labels). One tab stop (the chosen choice, else the first available); arrow keys move and choose.
export function Track({ label, children, fit = false, className = "", cols, ...rest }) {
  const ref = React.useRef(null);
  const radios = () => [...ref.current.querySelectorAll('[role="radio"]')];
  useEffect(() => {
    const rs = radios();
    rs.forEach((r) => { r.tabIndex = r.getAttribute("aria-checked") === "true" && !r.disabled ? 0 : -1; });
    if (!rs.some((r) => r.tabIndex === 0)) { const f = rs.find((r) => !r.disabled); if (f) f.tabIndex = 0; }
  });
  const onKeyDown = (e) => {
    const k = e.key;
    const step = k === "ArrowRight" || k === "ArrowDown" ? 1 : k === "ArrowLeft" || k === "ArrowUp" ? -1 : 0;
    if (!step && k !== "Home" && k !== "End") return;
    const rs = radios().filter((r) => !r.disabled);
    if (!rs.length) return;
    e.preventDefault();
    const i = rs.indexOf(document.activeElement);
    const n = k === "Home" ? 0 : k === "End" ? rs.length - 1 : (i + step + rs.length) % rs.length;
    rs[n].focus(); rs[n].click();
  };
  return <span ref={ref} className={"track" + (fit ? " fit" : "") + (className ? " " + className : "")} role="radiogroup" aria-label={label} onKeyDown={onKeyDown} {...rest}>{children}</span>;
}
// A segmented control from [value, label] pairs.
export const SegCtl = ({ label, items, value, onChange, fit = false, disabled = false, className = "" }) => (
  <Track label={label} fit={fit} className={className}>{items.map(([k, l, aria]) => <Seg key={String(k)} active={value === k} disabled={disabled} aria-label={aria} onClick={() => onChange(k)}>{l}</Seg>)}</Track>
);
// A labelled control row inside a group (IA-05). No label, no label line.
export const Row = ({ label = "", children, className = "" }) => <div className={"row " + className}>{label && <span className="rowlab">{label}</span>}{children}</div>;
export const Card = ({ title, children }) => <section className="card" aria-label={title}><h2>{title}</h2>{children}</section>;
// A button (3.7): no fill, a 1.5 px ink edge (quiet: the edge color; warn: Delete, in the warning color with its word). A
// pressed toggle (aria-pressed true) is lit.
export function Btn({ onClick, children, disabled = false, quiet = false, warn = false, className = "", ...rest }) {
  const on = rest["aria-pressed"] === true;
  const cls = ["btn", quiet && "quiet", warn && "warn", on && "on", className].filter(Boolean).join(" ");
  return <button type="button" onClick={onClick} disabled={disabled} className={cls} {...rest}>{children}</button>;
}
// A toggle (one thing on or off): a quiet button, lit when on.
export const Toggle = ({ on, onClick, children, ...rest }) => <button type="button" className="tog" aria-pressed={!!on} onClick={onClick} {...rest}>{children}</button>;
// A round arrow button: previous / next, up / down, less / more. A spent arrow is drawn in the rule color.
export const ArrowBtn = ({ icon, label, onClick, disabled = false, sq = false, ...rest }) => (
  <button type="button" className={"arrow" + (sq ? " sq" : "")} onClick={onClick} disabled={disabled} aria-label={label} {...rest}><Icon name={icon} /></button>
);
// An icon button in the head: a 34 px ring in a 44 px tap area.
export const IconBtn = ({ icon, label, onClick, ...rest }) => <button type="button" className="ibtn" aria-label={label} onClick={onClick} {...rest}><span><Icon name={icon} /></span></button>;

// The control bar: captioned groups. Under a picture on a phone they stack, one per row of the pane; from 861 px they wrap in
// rows. pane (1 or 2): which pane tab shows the bar on a phone.
export const Bar = ({ label = "Controls", children, pane = 0 }) => <section className="bar" aria-label={label} data-pane1={pane === 1 ? "" : undefined} data-pane2={pane === 2 ? "" : undefined}>{children}</section>;
// One captioned group. The caption labels a single control; a group of several names itself with role="group".
export const Grp = ({ cap, children, under = null, ...rest }) => <div className="bgrp" role="group" aria-label={cap} {...rest}><p className="cap" aria-hidden="true">{cap}</p><div className="bctl">{children}</div>{under}</div>;
// A dropdown (3.7): a native menu with the family chevron. options: [value, label] or { group, items: [[value, label]] }.
// No gold anywhere (spec 3.4): Key is a plain dropdown; cls "key" gives it the Key's width in a pane row.
export function Sel({ label, value, onChange, options, gold, cls = "", ...rest }) {
  const opt = ([v, l]) => <option key={String(v)} value={String(v)}>{l}</option>;
  return (
    <select className={"sel" + (cls ? " " + cls : "")} aria-label={label} value={String(value)} onChange={(e) => onChange(e.target.value)} {...rest}>
      {options.map((o) => (Array.isArray(o) ? opt(o) : <optgroup key={o.group} label={o.group}>{o.items.map(opt)}</optgroup>))}
    </select>
  );
}
// Labels on the Chord tab: Degrees are named Intervals (labels round, TC 26 Nov).
export const CHORD_LABELS = [["degree", "Intervals"], ["name", "Notes"], ["none", "None"]];
// In key adds NNS (TC, 26 Nov).
export const INKEY_LABELS = [["degree", "Intervals"], ["name", "Notes"], ["nns", "NNS"], ["none", "None"]];
// Labels as a group: a segmented control at every width (selector table: three or four short values).
export function LabelsGrp({ value, set, opts = [["degree", "Degrees"], ["name", "Notes"], ["none", "None"]], cap = "Labels" }) {
  const v = opts.some(([k]) => k === value) ? value : opts[0][0];
  return <Grp cap={cap} data-labels><SegCtl label={cap} items={opts} value={v} onChange={set} /></Grp>;
}
// The joined stepper (an amount): − value +.
export function Stepper({ label, value, values, onChange }) {
  const i = values.findIndex(([v]) => v === value), cur = i < 0 ? null : values[i];
  return (
    <span className="stepper" role="group" aria-label={label}>
      <ArrowBtn icon="minus" label={`${label}: less`} onClick={() => onChange(values[Math.max(0, i - 1)][0])} disabled={i <= 0} />
      <span className="stepval" aria-live="polite" data-stepval>{cur ? cur[1] : String(value)}</span>
      <ArrowBtn icon="plus" label={`${label}: more`} onClick={() => onChange(values[Math.min(values.length - 1, i + 1)][0])} disabled={i >= values.length - 1} />
    </span>
  );
}
// Tabs as one segmented control (3.8.1, TC 9 Dec F13): the places of the app, or a tab's views. Arrow keys, Home and End move
// between tabs and choose (the ARIA tabs pattern, automatic activation). fit: options as wide as their labels.
export function Tabs({ label, items, value, onChange, fit = false, className = "" }) {
  const ref = React.useRef(null);
  const onKeyDown = (e) => {
    const k = e.key, i = items.findIndex(([v]) => v === value);
    const n = k === "ArrowRight" ? (i + 1) % items.length : k === "ArrowLeft" ? (i - 1 + items.length) % items.length : k === "Home" ? 0 : k === "End" ? items.length - 1 : -1;
    if (n < 0) return;
    e.preventDefault();
    onChange(items[n][0]);
    setTimeout(() => { const b = ref.current && ref.current.querySelectorAll('[role="tab"]')[n]; if (b) b.focus(); }, 0);
  };
  return (
    <div ref={ref} role="tablist" aria-label={label} className={"track" + (fit ? " fit" : "") + (className ? " " + className : "")} onKeyDown={onKeyDown}>
      {items.map(([v, l], i) => <button key={v} type="button" role="tab" data-tab={v} aria-selected={value === v} tabIndex={value === v || (i === 0 && !items.some(([x]) => x === value)) ? 0 : -1} className="seg" onClick={() => onChange(v)}>{l}</button>)}
    </div>
  );
}
// Pane tabs (3.8.3): on a phone, the controls under the picture in two tabs (the tab's name · View).
export function PaneTabs({ names, value, onChange }) {
  return (
    <div className="ptabs" role="tablist" aria-label="Controls">
      {names.map((n, i) => <button key={n} type="button" role="tab" data-ptab={i + 1} aria-selected={value === i + 1} onClick={() => onChange(i + 1)}>{n}</button>)}
    </div>
  );
}
// A chip with its ✕ (3.7): items added and removed.
export const Chip = ({ text, onClear }) => (
  <button type="button" onClick={onClear} aria-label={`Remove ${text}`} className="chip">{text}<span aria-hidden="true" className="chipx"><Icon name="x" size={16} /></span></button>
);
// Clear all: a quiet action, beside the filters it clears.
export const ClearAll = ({ onClick }) => <Btn quiet data-clearall onClick={onClick} className="clearall">Clear all</Btn>;

// A list's Filter (v0.63, TC 14 Dec, item 178 a): a funnel button in the list's header row, the number of filters on as a badge
// on its corner; the filters on as chips with ✕ beside it; the filters themselves in a sheet titled Filter, Clear all in its
// head. chips: [[text, clear], …] for the filters that differ from their default.
export function ListFilter({ id, label, chips, onClear, children }) {
  const [open, setOpen] = useState(false);
  const n = chips.length;
  return (
    <React.Fragment>
      <button type="button" className="btn quiet fbtn" aria-haspopup="dialog" aria-expanded={open} data-listfilter={id}
        aria-label={`Filter ${label}${n ? `, ${n} on` : ""}`} title={`Filter ${label}`} onClick={() => setOpen(true)}>
        <Icon name="funnel" />{n > 0 && <span className="badge" aria-hidden="true">{n}</span>}
      </button>
      {chips.map(([t, clear]) => <Chip key={t} text={t} onClear={clear} />)}
      {open && <Sheet title="Filter" id={id} onDone={() => setOpen(false)} head={n ? <ClearAll onClick={onClear} /> : null}>{children}</Sheet>}
    </React.Fragment>
  );
}

// A media query as state.
export function useMedia(q) {
  const [m, setM] = useState(() => window.matchMedia(q).matches);
  useEffect(() => {
    const mq = window.matchMedia(q), on = () => setM(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [q]);
  return m;
}
export const PHONE_Q = "(max-width:699px)";
// The family's one layout breakpoint (spec 1.4): under 861 px the controls sit under the picture in pane tabs.
export const PANE_Q = "(max-width:860px)";

// Focus kept inside a modal surface; Escape closes it; focus goes back to the control that opened it.
function useModal(ref, onClose) {
  const close = React.useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const el = ref.current, prev = document.activeElement, ov = document.body.style.overflow;
    el.focus();
    document.body.style.overflow = "hidden";
    const onKey = (e) => {
      if (e.key === "Escape") { e.preventDefault(); close.current(); return; }
      if (e.key !== "Tab") return;
      const fs = [...el.querySelectorAll("button, select, input, textarea, [href]")].filter((b) => !b.disabled && b.tabIndex >= 0 && b.offsetParent !== null);
      if (!fs.length) return;
      const i = fs.indexOf(document.activeElement);
      if (e.shiftKey ? i <= 0 : i === fs.length - 1) { e.preventDefault(); fs[e.shiftKey ? fs.length - 1 : 0].focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ov; if (prev && prev.focus) prev.focus(); };
  }, []);
}
// A sheet (3.7): from the foot, at most 72 % of the visible height, a sticky head with its title, any head actions and Done,
// the scrim black at 0.18. Editors open in a sheet (3.8.6). Drawn at the end of the page, so no sticky or transformed parent
// holds it.
export function Sheet({ title, onDone, head = null, children, id }) {
  const ref = React.useRef(null);
  useModal(ref, onDone);
  return createPortal(
    <div className="scrim" onClick={onDone}>
      <div ref={ref} role="dialog" aria-modal="true" aria-labelledby={id + "-t"} tabIndex={-1} className="sheet" id={id} data-sheet={id} onClick={(e) => e.stopPropagation()}>
        <div className="shd"><h2 id={id + "-t"}>{title}</h2>{head}<Btn onClick={onDone} data-done>Done</Btn></div>
        <div className="sbody">{children}</div>
      </div>
    </div>,
    document.body,
  );
}
// A modal surface kept from v0.57 (any older dialog): focus moves in and is kept in, Escape or the backdrop closes it.
export function Dialog({ label, onClose, kind, children }) {
  const ref = React.useRef(null);
  useModal(ref, onClose);
  return (
    <div className="aback" onClick={() => onClose()}>
      <div ref={ref} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1} className={kind} onClick={(e) => e.stopPropagation()}>{children}</div>
    </div>
  );
}
