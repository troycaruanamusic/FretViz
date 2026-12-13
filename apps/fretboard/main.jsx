// Fretboard Trainer · the app: state, head and tabs.
import React, { useState, useEffect } from "../../core/react.js";
import { createRoot } from "react-dom/client";
import { THEME, storedTheme, applyTheme } from "../../core/theme.js";
import { MODE_Q } from "../../core/scales.js";
import { normSpell } from "../../core/spelling.js";
import { Btn, Tabs, Sheet, useMedia } from "../../core/ui.jsx";
import { keyPatch } from "./state.js";
import { Help } from "./help.jsx";
import { useSavedViews, SavedPage } from "./saved.jsx";
import { SavedCtx } from "./savestar.jsx";
import { EXAMPLES, exampleState, migrateStarter } from "./examples.js";
import { newId, today } from "../../core/saved.js";
import { ScalePage } from "./scale.jsx";
import { ChordPage } from "./chord.jsx";
import { IdentifyPage } from "./atlasidentify.jsx";
import { HarmonyPage } from "./harmony.jsx";
import { SettingsMenu, MoreMenu } from "./head.jsx";
import { storedHand, applyHand } from "../../core/hand.js";
import { storedPalette, applyPalette } from "../../core/dots.js";
import { registerOffline } from "../../core/offline.js";
import { STANDARD } from "./tunings.js";
import { rangeOf, storedNeckSize, saveNeckSize, screenView, FULL_RANGE } from "./guitar.js";
import { stateToQuery, queryToState, URL_INIT, qualPatch } from "./url.js";
import { chTon } from "./chordshapes.js";
import { CH_FILTER_DEFAULT } from "./atlaschords.jsx";

// The screen at load (v0.51): the first-run Frets and Neck size.
const SCREEN = screenView(STANDARD);
// A bare address (no link state), read before the app writes its state to the URL.
const BARE = !location.search;
// A link with no Frets value (v0.60, audit item 100 a): the Frets that fit the screen now, as a bare address gets at load.
const fitRange = () => screenView(STANDARD).range;
const withFit = (st) => (st.top.range ? st : { ...st, top: { ...st.top, range: fitRange() } });
// Read a link as the app opens it: url.js, then Frets from the screen when the link names none.
const readLink = (q) => withFit(queryToState(q));
// First run (v0.60, audit item 96 a, mock-up C): until Learn is built (decision 51), a bare address opens Position 1 C, the
// open C shape the students know, in one color with its window named on the ruler; All positions is a tap away.
const FIRST_POS = 1;

// Saved views (v0.54): a view's link in the form the app writes it, "" when nothing in it is read. The starter views (TC
// 29 Nov): the four Help Examples from the default view, with no Frets value (each screen's fit).
const canon = (q) => stateToQuery(queryToState(q));
// v0.60: up to v0.59 the app left Full neck (then the default) out of the link, so a saved view with no Frets value was saved
// on Full neck: it takes range=0-21 once, so it keeps opening there rather than fitting the screen (url.js, item 100 a).
// Once per browser (item 152 c): a view saved from v0.60 on at this screen's fit has no Frets value too, and keeps fitting.
const FULL_ONCE = (() => {
  try { const done = localStorage.getItem("ft:frets60"); localStorage.setItem("ft:frets60", "1"); return !done; } catch (e) { return false; }
})();
const keepFull = (v) => {
  if (!FULL_ONCE || /[?&]range=/.test(v.q)) return v;
  const st = queryToState(v.q);
  return { ...v, q: canon(stateToQuery({ ...st, top: { ...st.top, range: FULL_RANGE } })) };
};
const starters = () => {
  const base = queryToState("");
  base.top.range = null; // the screen's fit: a starter leaves Frets out (item 152 c)
  return EXAMPLES.map(([k, name]) => ({ id: newId(), name, note: "", q: canon(stateToQuery(exampleState(base, k))), date: today() }));
};

// The four tabs (Build A, E9 model, TC 25 Nov): one neck per working page with a list under it. Design build (13 Dec): one
// segmented control under the head (spec 3.8.1, TC 9 Dec F13); under 600 px each option is as wide as its label (item 122 a).
// Structural pass (v0.59, decisions 59 and 80): Identify is named Chord finder and Harmony takes the Modes tab's place. The keys
// are the link's words (identify), which keep their old spelling.
const TABS = [["scale", "Scale"], ["chord", "Chord"], ["identify", "Chord finder"], ["harmony", "Harmony"]];

function FretboardTrainer() {
  // The tuning every page draws from (tunings layer). Standard only (TC, 25 Nov: drop and other tunings are out of this
  // app), so it is not state or part of the link.
  const tuning = STANDARD;
  // Every value starts from the URL (Round 7); v0.41 links are mapped to the new tabs in url.js.
  const [page, setPage] = useState(URL_INIT.top.page);
  const [cshow, setCshow] = useState(URL_INIT.top.cshow);
  // Harmony's view (v0.59): Chords or Modes (Intervals in its own build).
  const [hv, setHv] = useState(URL_INIT.top.hv);
  const [labelMode, setLabelMode] = useState(URL_INIT.top.labelMode);
  const [isolate, setIsolate] = useState(URL_INIT.top.isolate);
  const [ghost, setGhost] = useState(URL_INIT.top.ghost);
  const [dotColour, setDotColour] = useState(URL_INIT.top.dotColour);
  // Filter (design build): a sheet, opened from the View pane; not kept in links (an old link's more=1 no longer opens it).
  const [more, setMore] = useState(false);
  // The pane tab on a phone (design build, item 132 a: the tab's name · View): 1 the tab's own controls, 2 View.
  const [paneTab, setPaneTab] = useState(1);
  // Frets (Build C): the part of the neck shown on Scale and Chord, in the link. Neck size: per browser, as Theme (Settings).
  // Phone fit (v0.51): a bare address opens Frets for the screen, and Neck size follows the screen until one is picked. v0.60
  // (item 100 a): a link with no Frets value fits the screen too (URL_INIT's null).
  const [rangeKey, setRangeRaw] = useState(() => URL_INIT.top.range || SCREEN.range);
  // Fitted: Frets came from the screen (a bare address or a link with no Frets), not from the reader or the link. While it is,
  // a window slides to hold the link's Position rather than drop it (neck.jsx); any Frets the reader picks ends it.
  const [fitted, setFitted] = useState(() => !URL_INIT.top.range);
  const setRange = (v) => { setFitted(false); setRangeRaw(v); };
  const fitTo = (v) => setRangeRaw(v);
  const [neckSize, setNeckSizeRaw] = useState(() => storedNeckSize() || SCREEN.size);
  const setNeckSize = (v) => { saveNeckSize(v); setNeckSizeRaw(v); };
  const range = rangeOf(tuning, rangeKey);
  // Help (a page in place of the tab) or Saved (a sheet over it); null: neither.
  const [pane, setPane] = useState(null);
  const help = pane === "help";
  // Phone on its side (v0.52, HANDOFF §4 item 7 a): the head and bar take most of a screen under 500 px tall, so the page
  // scrolls the neck's block (the neck and its readout) to the top once at load: a bare address and, since v0.60 (audit item
  // 100 a: the lesson pilot sends links to phones), a link too. Every later visit to the tab stays put.
  useEffect(() => {
    if (SCREEN.kind !== "phone on its side") return undefined;
    const id = requestAnimationFrame(() => { const b = document.querySelector(".boardwrap"); if (b) b.scrollIntoView({ block: "start" }); });
    return () => cancelAnimationFrame(id);
  }, []);
  // Sticky neck (v0.57, TC 30 Nov, HANDOFF §4 item 34; design build: the neck and its readout): at every width the neck's block
  // stays pinned at the top while the list scrolls, when the neck and its readout take 60 % of the window height or less
  // (data-stick, app.css); the row under the readout (a chosen path's notes, In key's strip) comes with them. Taller than that,
  // the block scrolls with the page. Measured after every render and on resize (a rotation, a phone's browser bars), since
  // Neck size and Frets change the height. Chord finder's tap board is not pinned (as v0.57).
  useEffect(() => {
    const fit = () => document.querySelectorAll(".view:not(.finder) > .boardwrap").forEach((b) => {
      const neck = b.querySelector(":scope > .neck"), rd = b.querySelector(":scope > .readout");
      const h = (neck ? neck.offsetHeight : 0) + (rd ? rd.offsetHeight : 0);
      if (neck && h <= 0.6 * window.innerHeight) b.dataset.stick = ""; else delete b.dataset.stick;
    });
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  });
  // Theme (Round 15): stored per browser, applied to <html>; the template already set it before first paint.
  const [theme, setThemeRaw] = useState(() => applyTheme(storedTheme(), false));
  const setTheme = (t) => setThemeRaw(applyTheme(t));
  // Hand (v0.52): stored per browser like Theme, applied to <html data-hand> (the template sets it before first paint).
  const [hand, setHandRaw] = useState(() => applyHand(storedHand(), false));
  const setHand = (h) => setHandRaw(applyHand(h));
  // CAGED colors (v0.55; in Settings since v0.57 as Standard · Color-safe): per browser like Theme and Hand, on <html data-dots>
  // (set before first paint). The bar's Dot color (CAGED · Neutral) is the link's dotColour; Neutral leaves the palette as it
  // is, so the ruler, lists and cards keep the reader's colors.
  const [palette, setPaletteRaw] = useState(() => applyPalette(storedPalette(), false));
  const setPalette = (p) => setPaletteRaw(applyPalette(p));
  const [cfg, setCfgRaw] = useState(() => (BARE ? { ...URL_INIT.cfg, pos: FIRST_POS } : URL_INIT.cfg));
  // Every cfg change passes through normSpell, so a carried root letter is dropped when it no longer applies (Round 9).
  const setCfg = (f) => setCfgRaw((c) => normSpell(typeof f === "function" ? f(c) : f));
  // Harmony · Chords (the v0.41 Chords page; Chord → In key to v0.58): chosen degree, string set, inversion. Key lives in cfg.
  const [ch, setCh] = useState(URL_INIT.ch);
  // Harmony · Modes: Notes / Degrees, the reverse lookup and the rows opened for details (the parent key is the shared Key).
  const [md, setMd] = useState(URL_INIT.md);
  // The lists under the necks: the scale cards, the chord voicings and Identify's shape.
  const [at, setAt] = useState(URL_INIT.at);
  const narrow = useMedia("(max-width:599px)");
  // The URL follows the state: a tab change (or a Chord or Harmony view) adds a history step, so Back returns to the previous
  // view; any other change replaces the current step. Back and Forward restore the state the step held (Round 7).
  const viewOf = (st) => st.top.page + (st.top.page === "chord" ? ":" + st.top.cshow : st.top.page === "harmony" ? ":" + st.top.hv : "");
  const view = viewOf({ top: { page, cshow, hv } });
  const lastView = React.useRef(view);
  // The link's Frets (TC 13 Dec, item 152 c): left out while it equals this screen's fit, so a link made on a laptop at Full
  // neck fits a phone; any other Frets is written. Reloads and Back keep the view, as no value reads as this screen's fit.
  const linkRange = (r) => (r === fitRange() ? null : r);
  useEffect(() => {
    const st = { top: { page, cshow, hv, labelMode, isolate, ghost, dotColour, more: false, range: linkRange(rangeKey) }, cfg, ch, md, at };
    const url = location.pathname + stateToQuery(st) + location.hash;
    const push = lastView.current !== view;
    lastView.current = view;
    if (url === location.pathname + location.search + location.hash && !push) return;
    try { history[push ? "pushState" : "replaceState"](null, "", url); } catch (e) { /* a sandboxed frame: the URL stays */ }
  }, [page, cshow, hv, labelMode, isolate, ghost, dotColour, rangeKey, cfg, ch, md, at]);
  // The whole state at once, as a link reads it (Back and Forward, an Example, a saved view). The pane closes.
  const applyState = (st) => {
    setPage(st.top.page); setCshow(st.top.cshow); setHv(st.top.hv); setLabelMode(st.top.labelMode); setIsolate(st.top.isolate); setGhost(st.top.ghost); setDotColour(st.top.dotColour); setMore(false); setRangeRaw(st.top.range || fitRange()); setFitted(!st.top.range);
    setCfgRaw(st.cfg); setCh(st.ch); setMd(st.md); setAt(st.at); setPane(null);
  };
  const liveState = () => ({ top: { page, cshow, hv, labelMode, isolate, ghost, dotColour, more: false, range: linkRange(rangeKey) }, cfg, ch, md, at });
  useEffect(() => {
    const onPop = () => {
      const st = readLink(location.search);
      lastView.current = viewOf(st);
      applyState(st);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);
  // Copy link (⋯ menu): the share sheet on a touch device that has one, else the clipboard; a line at the foot of the window
  // reads "Link copied" for 2 s.
  const [copied, setCopied] = useState("");
  const copyLink = async () => {
    const url = location.href;
    const done = (t) => { setCopied(t === "Copied" ? "Link copied" : "Link not copied"); setTimeout(() => setCopied(""), 2000); };
    if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
      try { await navigator.share({ title: "Fretboard Trainer", url }); } catch (e) { /* dismissed */ }
      return;
    }
    try { await navigator.clipboard.writeText(url); done("Copied"); return; } catch (e) { /* fall back below */ }
    const ta = document.createElement("textarea");
    ta.value = url; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    done(ok ? "Copied" : "Not copied");
  };
  // NNS labels (TC, 26 Nov) exist on Harmony · Chords only (Chord → In key to v0.58); every other neck reads a stored NNS as
  // Degrees / Intervals, and the setting comes back when Harmony · Chords is opened again.
  const lm = labelMode === "nns" && !(page === "harmony" && hv === "chords") ? "degree" : labelMode;
  const globals = { labelMode: lm, isolate, ghost, dotColour, more, setLabelMode, setIsolate, setGhost, setDotColour, setMore, range, setRange, fitted, fitTo, neckSize, hand, pane: paneTab, setPane: setPaneTab };
  // Key and Major / Minor (state.js keyPatch): a carried root letter goes with another key (Round 9); the Chord tab's chord
  // follows the key only when it is picked from the key (In key degrees).
  // Build B: a chosen path belongs to its key and scale, and takes Position's place, so a Key, Major / Minor, Scale or Mode
  // change, or a Position, drops it (and its step).
  const dropPath = () => setAt((a) => (a.pid || a.pstep ? { ...a, pid: null, pstep: 0 } : a));
  const up = (p) => {
    if ((p.pos !== undefined && p.pos !== null) || ["keyRoot", "keyMode", "scope", "mode"].some((k) => p[k] !== undefined && p[k] !== cfg[k])) dropPath();
    setCfg((c) => ({ ...c, ...p, ...(p.keyRoot !== undefined && p.keyRoot !== c.keyRoot && p.keySpell === undefined ? { keySpell: null } : {}) }));
  };
  // cv: the Chord view, or Harmony's view on the Harmony tab.
  const go = (pg, cv) => { setPane(null); setMore(false); setPage(pg); if (cv) (pg === "harmony" ? setHv : setCshow)(cv); };

  // Examples (Help): trainer state only, Strings included; Labels, View and Other notes stay (examples.js).
  const applyPreset = (p) => applyState(exampleState(liveState(), p));
  // A Harmony · Modes row link lands on the Scale tab in the state that Key (the mode root), then Scale, then Mode would give there
  // (Round 6). Filters, Labels and Other notes stay, as they do for those choices.
  const showMode = (r, mk, letter) => {
    dropPath();
    setCfg((c) => {
      let n = keyPatch(c, { keyRoot: r }, c.keyMode);
      n = { ...n, scope: "scale" };
      const q = MODE_Q(mk);
      n = q === n.keyMode ? { ...n, mode: mk } : keyPatch({ ...n, mode: mk }, { keyMode: q }, q);
      // The row's own root letter (G♭, A♭, C♭, D♯, A♯) goes with it (Round 9); normSpell keeps it only where it is a tie or better.
      return { ...n, keySpell: letter };
    });
    go("scale");
  };
  // A chord's arpeggio, from a voicing (Voicing's readout), a Chord finder card (Round 14 call 5, TC 19 Nov) or Harmony · Chords
  // (decision 76): the Chord tab on Arpeggio ("All positions" to v0.58) with the card's root and quality, and the card's CAGED
  // window as Position where one window holds the whole shape (else no Position). Strings, Focus and Notes: Chord tones are
  // cleared.
  const openChord = (card) => {
    dropPath();
    setCfg((c) => ({ ...c, arpMode: "quality", ...qualPatch(card.q, chTon(card.q)), root: card.root, pos: card.pos, strGroup: null, focus: [] }));
    setIsolate(false);
    go("chord", "all");
  };
  // Chord finder's link to every voicing of its chord: Chord → Voicing on that chord, every type, the filters cleared.
  const toVoicings = (root, q) => {
    setCfg((c) => ({ ...c, arpMode: "quality", ...qualPatch(q, chTon(q)), root }));
    setAt((a) => ({ ...a, ...CH_FILTER_DEFAULT, clit: null }));
    go("chord", "voicing");
  };

  // Saved views (v0.54). The view on screen, in link form, is what ☆ saves and what ★ marks.
  const sv = useSavedViews({ canon, starters, migrate: (v) => keepFull(migrateStarter(v, queryToState, (st) => canon(stateToQuery(st)))) });
  const cur = canon(stateToQuery(liveState()));
  const [focusId, setFocusId] = useState(null);
  const showSaved = (id) => { setFocusId(id); setPane("saved"); };
  // ★ un-saves (v0.57, HANDOFF §4 item 17 b); a line at the foot of the window offers Undo for 8 s, or until the next change.
  const [toast, setToast] = useState(false);
  useEffect(() => { if (!toast) return undefined; const t = setTimeout(() => setToast(false), 8000); return () => clearTimeout(t); }, [toast, sv.status]);
  const saved = { cur, idOf: sv.idOf, save: (name) => { setToast(false); if (!sv.save(cur, name)) showSaved(null); }, unsave: (id) => { sv.del(id, true); setToast(true); }, show: showSaved };
  // A saved view opens as a link does, with a history step, so Back returns to the view before it.
  const openSaved = (q) => {
    const st = readLink(q);
    const url = location.pathname + stateToQuery(st) + location.hash;
    if (url !== location.pathname + location.search + location.hash) try { history.pushState(null, "", url); } catch (e) { /* a sandboxed frame */ }
    lastView.current = viewOf(st);
    applyState(st);
    window.scrollTo(0, 0);
  };

  const body = page === "scale" ? <ScalePage tuning={tuning} cfg={cfg} update={up} globals={globals} at={at} setAt={setAt} />
    : page === "chord" ? <ChordPage tuning={tuning} cfg={cfg} update={up} globals={globals} cshow={cshow} setCshow={setCshow} ch={ch} setCh={setCh} at={at} setAt={setAt} onAll={openChord} />
    : page === "identify" ? <IdentifyPage tuning={tuning} at={at} setAt={setAt} labelMode={lm} setLabelMode={setLabelMode} onOpen={openChord} toVoicings={toVoicings} range={range} hand={hand} />
    : <HarmonyPage hv={hv} setHv={setHv} tuning={tuning} cfg={cfg} update={up} globals={globals} ch={ch} setCh={setCh} md={md} setMd={setMd} onNeck={showMode}
        onArp={(root, q) => openChord({ root, q, pos: null })} />;
  return (
    <SavedCtx.Provider value={saved}>
    <div className="page">
      {/* The head (design build, spec 3.8.1): the name at the left (Fretboard under 460 px; screen readers hear Fretboard
          Trainer), ⋯ (Saved, Copy link, Help) and ⚙ (Settings) at the right; the Explore tabs under it. Learn · Explore joins the
          head once the Learn engine exists (TC 19 Nov). */}
      <div className="cw">
        <header className="head">
          <h1 className="hname">Fretboard<span className="ttl2"> Trainer</span></h1>
          <div className="hicons">
            <MoreMenu onSaved={() => showSaved(null)} onCopy={copyLink} onHelp={() => setPane((p) => (p === "help" ? null : "help"))} help={help} />
            <SettingsMenu theme={theme} setTheme={setTheme} hand={hand} setHand={setHand} neckSize={neckSize} setNeckSize={setNeckSize} palette={palette} setPalette={setPalette} />
          </div>
        </header>
        <nav aria-label="Tabs"><Tabs label="Tabs" items={TABS} value={help ? null : page} onChange={(k) => go(k)} fit={narrow} className="xtabs" /></nav>
        {/* Saving from a neck is announced here; the Saved sheet has its own status line. */}
        <p className="sr-only" aria-live="polite">{pane !== "saved" && sv.status ? sv.status.text : ""}</p>
      </div>
      {toast && pane !== "saved" && sv.status && sv.status.undo && (
        <div className="toast" data-toast><span>{sv.status.text}</span><Btn quiet onClick={() => { sv.status.undo(); setToast(false); }}>Undo</Btn></div>
      )}
      {copied && <div className="toast" role="status" data-copied><span>{copied}</span></div>}
      {help ? <div className="cw"><Help onExample={applyPreset} /></div> : body}
      {pane === "saved" && <Sheet title="Saved views" id="saved" onDone={() => setPane(null)}><SavedPage sv={sv} cur={cur} focusId={focusId} onOpen={openSaved} /></Sheet>}
    </div>
    </SavedCtx.Provider>
  );
}

createRoot(document.getElementById("root")).render(<FretboardTrainer />);
// Installable and offline (v0.53): the service worker caches the page, manifest and icons on the first visit.
registerOffline();
