// Fretboard Trainer · Saved views (v0.54, BACKLOG §1 item 4 and §2; review §5.3). ☆ by the line under each neck saves the
// view on it (its link, named from that line); Saved, in the head beside Copy link, opens the list in place of the tab, as
// Help does: open, rename (with an optional note), delete (with Undo), reorder, export to a file and import from one. The
// store is core/saved.js; this browser only. The four Help Examples are the starter views on first run. ☆ is savestar.jsx.
import React, { useState, useEffect, useMemo } from "../../core/react.js";
import { Btn, ArrowBtn } from "../../core/ui.jsx";
import { THEME } from "../../core/theme.js";
import { SAVED_MAX, NAME_MAX, NOTE_MAX, readSaved, writeSaved, addView, deleteView, restoreView, moveView, renameView, exportText, exportName, importText, newId, today } from "../../core/saved.js";
import { queryToState } from "./url.js";

export const SAVED_KEY = "ft:saved";
const NOT_KEPT = "Not stored: this browser is not keeping data for this page (storage is off or full). The list stays until the page closes; Export keeps a copy.";
const FULL = `${SAVED_MAX} saved views is the most kept here. Delete some to save more.`;
const plural = (n, one, many = one + "s") => `${n} ${n === 1 ? one : many}`;

// Where a view opens: its tab, and on the Chord and Harmony tabs its view (v0.59 names; a view saved before opens where its
// view now lives, as links do, url.js).
const CHORD_VIEW = { voicing: "Voicing", all: "Arpeggio" };
const HARMONY_VIEW = { chords: "Chords", modes: "Modes" };
const TAB_NAME = { scale: "Scale", chord: "Chord", identify: "Chord finder", harmony: "Harmony" };
export function placeOf(q) {
  const { page, cshow, hv } = queryToState(q).top;
  return TAB_NAME[page] + (page === "chord" ? " · " + CHORD_VIEW[cshow] : page === "harmony" ? " · " + HARMONY_VIEW[hv] : "");
}
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const dayTxt = (d) => { const [y, m, n] = d.split("-").map(Number); return `${n} ${MONTHS[m - 1]} ${y}`; };

// The list and its edits. canon: the app's link form; starters: the first-run views (called once, on a browser with none).
export function useSavedViews({ canon, starters, migrate = (v) => v }) {
  const [views, setViews] = useState(() => {
    const d = readSaved(SAVED_KEY, canon);
    if (d) {
      // A view the app itself wrote in an older form (examples.js migrateStarter): rewritten once, then kept.
      const m = d.views.map(migrate);
      if (m.some((v, i) => v !== d.views[i])) writeSaved(SAVED_KEY, m);
      return m;
    }
    const s = starters();
    writeSaved(SAVED_KEY, s);
    return s;
  });
  const ref = React.useRef(views);
  ref.current = views;
  const [status, setStatus] = useState(null);
  // Every change is written at once; if the browser keeps nothing, the list still works until the page closes.
  const commit = (n, msg = null) => {
    ref.current = n;
    setViews(n);
    setStatus(writeSaved(SAVED_KEY, n) ? msg : { text: NOT_KEPT });
  };
  // Another tab or window of the app changed the list: take its list.
  useEffect(() => {
    const on = (e) => { if (e.key === SAVED_KEY) { const d = readSaved(SAVED_KEY, canon); setViews(d ? d.views : []); } };
    window.addEventListener("storage", on);
    return () => window.removeEventListener("storage", on);
  }, []);
  const byQ = useMemo(() => { const m = new Map(); views.forEach((v) => { if (!m.has(v.q)) m.set(v.q, v.id); }); return m; }, [views]);
  const api = {
    views, status, setStatus, idOf: (q) => byQ.get(q) || null,
    full: views.length >= SAVED_MAX,
    // Saves q under name; returns the new view's id, or null when the list is full.
    save(q, name) {
      if (ref.current.length >= SAVED_MAX) { setStatus({ text: FULL }); return null; }
      const v = { id: newId(), name: name.slice(0, NAME_MAX), note: "", q, date: today() };
      commit(addView(ref.current, v), { text: `Saved “${v.name}”.` });
      return v.id;
    },
    // un: ★ un-saving the view on the neck (v0.57), reported as removed from Saved rather than deleted.
    del(id, un = false) {
      const at = ref.current.findIndex((v) => v.id === id), v = ref.current[at];
      if (!v) return;
      commit(deleteView(ref.current, id), { text: un ? `Removed “${v.name}” from Saved.` : `Deleted “${v.name}”.`, undo: () => commit(restoreView(ref.current, v, at), { text: `“${v.name}” is back.` }) });
    },
    move: (id, d) => commit(moveView(ref.current, id, d)),
    rename: (id, name, note) => commit(renameView(ref.current, id, name, note)),
    exportText: () => exportText(ref.current, "Fretboard Trainer"),
    importText(text) {
      const r = importText(ref.current, text, canon);
      if (r.error) { setStatus({ text: "Nothing imported: the file is not a Fretboard Trainer saved-views file." }); return; }
      const parts = [r.added ? `Added ${plural(r.added, "view")}` : "Nothing added", r.same && `${r.same} already in the list`, r.bad && `${r.bad} not read`, r.over && `${r.over} not added (${SAVED_MAX} is the most kept here)`].filter(Boolean);
      if (r.added) commit(r.views, { text: parts.join(" · ") + "." });
      else setStatus({ text: parts.join(" · ") + "." });
    },
  };
  return api;
}

// Export: the share sheet with the file on a touch device that can share files (iPhone: Save to Files), else a download.
async function exportFile(sv) {
  const text = sv.exportText(), name = exportName("fretboard-trainer"), n = sv.views.length;
  const blob = new Blob([text], { type: "application/json" });
  const done = () => sv.setStatus({ text: `Exported ${plural(n, "view")} to ${name}.` });
  try {
    const file = new File([blob], name, { type: "application/json" });
    if (navigator.canShare && navigator.canShare({ files: [file] }) && window.matchMedia("(pointer: coarse)").matches) {
      await navigator.share({ files: [file], title: "Fretboard Trainer saved views" });
      done();
      return;
    }
  } catch (e) { if (e && e.name === "AbortError") return; }
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = name; a.style.display = "none";
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  done();
}

function EditRow({ v, onDone, onSave }) {
  const [name, setName] = useState(v.name), [note, setNote] = useState(v.note);
  const ref = React.useRef(null);
  useEffect(() => { ref.current.focus(); ref.current.select(); }, []);
  const save = () => { onSave(name, note); onDone(); };
  const key = (e) => { if (e.key === "Enter") { e.preventDefault(); save(); } else if (e.key === "Escape") { e.preventDefault(); onDone(); } };
  return (
    <div className="svedit" data-svedit>
      <label className="svfield"><span className="cap">Name</span><input ref={ref} className="svin" value={name} maxLength={NAME_MAX} onChange={(e) => setName(e.target.value)} onKeyDown={key} /></label>
      <label className="svfield"><span className="cap">Note (optional)</span><input className="svin" value={note} maxLength={NOTE_MAX} onChange={(e) => setNote(e.target.value)} onKeyDown={key} /></label>
      <span className="svbtns"><Btn onClick={save} disabled={!name.trim()}>Done</Btn><Btn quiet onClick={onDone}>Cancel</Btn></span>
    </div>
  );
}

// The Saved list, in place of the tab (the Help pattern). cur: the link of the view behind it; focusId: the row to show
// (★ by a neck); onOpen(q): opens a view.
export function SavedPage({ sv, cur, focusId, onOpen }) {
  const { views, status } = sv;
  const [edit, setEdit] = useState(null);
  const fileRef = React.useRef(null);
  const listRef = React.useRef(null);
  useEffect(() => {
    if (!focusId || !listRef.current) return;
    const el = listRef.current.querySelector(`[data-sv="${focusId}"]`);
    if (el) { el.scrollIntoView({ block: "nearest" }); const b = el.querySelector("[data-svopen]"); if (b) b.focus(); }
  }, [focusId]);
  // After a move the moved row's button keeps focus, so ▲ ▼ can be pressed again.
  const move = (id, d, which) => { sv.move(id, d); setTimeout(() => { const b = listRef.current && listRef.current.querySelector(`[data-sv="${id}"] [data-svmove="${which}"]`); if (b && !b.disabled) b.focus(); }, 0); };
  const onFile = async (e) => {
    const f = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!f) return;
    if (f.size > 2e6) { sv.setStatus({ text: "Nothing imported: the file is larger than a saved-views file can be." }); return; }
    sv.importText(await f.text());
  };
  return (
    <section className="svpage" aria-label="Saved views" data-saved>
      <div className="svhead">
        <span className="text-xs text-muted" data-svcount>{views.length} {views.length === 1 ? "view" : "views"}</span>
        <span className="svbtns">
          <Btn quiet onClick={() => exportFile(sv)} disabled={!views.length} data-svexport>Export</Btn>
          <Btn quiet onClick={() => fileRef.current.click()} data-svimport>Import</Btn>
          <input ref={fileRef} type="file" accept=".json,application/json" onChange={onFile} hidden data-svfile />
        </span>
      </div>
      <p className="snote" style={{ margin: "4px 0 10px" }}>Kept in this browser only. Export writes them all to a file; Import adds a file's views and never replaces one.</p>
      <p role="status" aria-live="polite" className="svstatus text-sm text-body" data-svstatus>
        {status && <React.Fragment>{status.text}{status.undo && <button type="button" className="btn link" onClick={status.undo} data-svundo>Undo</button>}</React.Fragment>}
      </p>
      {views.length === 0
        ? <p className="snote" data-svempty style={{ margin: "8px 0" }}>No saved views. The star in the line under a neck saves the view on it.</p>
        : (
          <ol ref={listRef} className="svlist" aria-label="Saved views">
            {views.map((v, i) => (
              <li key={v.id} data-sv={v.id} className={"svrow" + (v.id === focusId ? " on" : "")}>
                {edit === v.id ? <EditRow v={v} onDone={() => setEdit(null)} onSave={(n, t) => sv.rename(v.id, n, t)} /> : (
                  <React.Fragment>
                    <button data-svopen className="svopen" onClick={() => onOpen(v.q)} aria-label={`Open ${v.name}, ${placeOf(v.q)}`}>
                      <span className="svname">{v.name}</span>
                      <span className="svmeta text-xs text-muted">{placeOf(v.q)} · {dayTxt(v.date)}{v.q === cur && <span className="atag svnow">Current view</span>}</span>
                      {v.note && <span className="svnote text-xs text-body">{v.note}</span>}
                    </button>
                    <span className="svbtns">
                      <ArrowBtn sq icon="up" data-svmove="up" onClick={() => move(v.id, -1, "up")} disabled={i === 0} label={`Move ${v.name} up`} />
                      <ArrowBtn sq icon="down" data-svmove="down" onClick={() => move(v.id, 1, "down")} disabled={i === views.length - 1} label={`Move ${v.name} down`} />
                      <Btn quiet data-svrename onClick={() => setEdit(v.id)} aria-label={`Rename ${v.name}`}>Rename</Btn>
                      <Btn warn data-svdelete onClick={() => { setEdit(null); sv.del(v.id); }} aria-label={`Delete ${v.name}`}>Delete</Btn>
                    </span>
                  </React.Fragment>
                )}
              </li>
            ))}
          </ol>
        )}
    </section>
  );
}
