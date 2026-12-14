// FretViz · the app: state, head and tabs.
import React, { useState, useEffect } from "../../core/react.js";
import { createRoot } from "react-dom/client";
import { THEME, storedTheme, applyTheme } from "../../core/theme.js";
import { normSpell } from "../../core/spelling.js";
import { Tabs, useMedia } from "../../core/ui.jsx";
import { Help } from "./help.jsx";
import { exampleState } from "./examples.js";
import { ScalePage } from "./scale.jsx";
import { ChordPage } from "./chord.jsx";
import { IdentifyPage } from "./atlasidentify.jsx";
import { HarmonyPage } from "./harmony.jsx";
import { SettingsMenu, MoreMenu } from "./head.jsx";
import { storedHand, applyHand } from "../../core/hand.js";
import { storedPalette, applyPalette } from "../../core/dots.js";
import { registerOffline } from "../../core/offline.js";
import { STANDARD } from "./tunings.js";
import { rangeOf, storedNeckSize, saveNeckSize, screenView } from "./guitar.js";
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

// Saved views (v0.54–v0.62) left the app in v0.63 (TC 14 Dec, item 180: ☆ and ★, the Saved sheet, Import and Export, the
// starter views, ★'s Undo); views stored by earlier versions stay in the browser's storage (ft:saved), unread. Copy link keeps
// a view; every link a saved view held still opens (linkcheck.js).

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
  // Harmony's view (v0.59): Chords; Modes is out for now (v0.63, item 183); Intervals comes in its own build. In the link.
  const [hv, setHv] = useState(URL_INIT.top.hv);
  const [labelMode, setLabelMode] = useState(URL_INIT.top.labelMode);
  const [ghost, setGhost] = useState(URL_INIT.top.ghost);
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
  // Help (a page in place of the tab), or null.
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
  // Pinned neck (v0.63, TC 14 Dec, items 174 a and 176 a; v0.57–v0.62: the neck and its readout pinned together while they took
  // 60 % of the window height or less, else nothing). In Rows, and in the views with no list (Chord · Arpeggio, Harmony · Chords),
  // the neck and the readout's first row (.boardwrap: ‹ ›, the title and its filter line, the button) stay pinned; the rest of
  // the readout and the rows under it (.rdmore: Over's relation line, a run's notes, Degree in key, In key's strip) are pinned
  // under them while the whole block takes 60 % of the window height or less, and scroll with the page past that. In Cards
  // (data-cards) nothing is pinned and a card tap scrolls up to the neck (176 a). When the neck and its first row alone pass
  // 75 % (a phone on its side: 84–94 %), nothing is pinned, as before, so a quarter of the window is left for the page (Claude's
  // call, item 184: a small phone, 375 × 667, needs 60–61 % for them).
  // Chord finder's tap board is not pinned (as v0.57). Measured after every render, on resize (a rotation, a phone's browser
  // bars) and when either part changes height; data-stick: "all" or "neck".
  useEffect(() => {
    const fit = () => document.querySelectorAll(".view:not(.finder)").forEach((v) => {
      const b = v.querySelector(":scope > .boardwrap"), m = v.querySelector(":scope > .rdmore");
      if (!b) return;
      const H = window.innerHeight, top = b.offsetHeight, all = top + (m ? m.offsetHeight : 0);
      const pin = v.dataset.cards !== undefined || !b.querySelector(":scope > .neck") || top > 0.75 * H ? "" : all <= 0.6 * H ? "all" : "neck";
      if (pin) { if (b.dataset.stick !== pin) b.dataset.stick = pin; } else if (b.dataset.stick !== undefined) delete b.dataset.stick;
      if (!m) return;
      if (pin === "all") { if (m.dataset.stick === undefined) m.dataset.stick = ""; if (m.style.top !== top + "px") m.style.top = top + "px"; }
      else { if (m.dataset.stick !== undefined) delete m.dataset.stick; if (m.style.top) m.style.top = ""; }
    });
    fit();
    window.addEventListener("resize", fit);
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(fit);
    if (ro) document.querySelectorAll(".view:not(.finder) > .boardwrap, .view:not(.finder) > .rdmore").forEach((e) => ro.observe(e));
    return () => { window.removeEventListener("resize", fit); if (ro) ro.disconnect(); };
  });
  // Theme (Round 15): stored per browser, applied to <html>; the template already set it before first paint.
  const [theme, setThemeRaw] = useState(() => applyTheme(storedTheme(), false));
  const setTheme = (t) => setThemeRaw(applyTheme(t));
  // Hand (v0.52): stored per browser like Theme, applied to <html data-hand> (the template sets it before first paint).
  const [hand, setHandRaw] = useState(() => applyHand(storedHand(), false));
  const setHand = (h) => setHandRaw(applyHand(h));
  // CAGED colors (v0.55; in Settings since v0.57 as Standard · Color-safe): per browser like Theme and Hand, on <html data-dots>
  // (set before first paint). The dots always carry them since v0.63 (item 177: the bar's Dot color, CAGED · Neutral, is gone).
  const [palette, setPaletteRaw] = useState(() => applyPalette(storedPalette(), false));
  const setPalette = (p) => setPaletteRaw(applyPalette(p));
  const [cfg, setCfgRaw] = useState(() => (BARE ? { ...URL_INIT.cfg, pos: FIRST_POS } : URL_INIT.cfg));
  // Every cfg change passes through normSpell, so a carried root letter is dropped when it no longer applies (Round 9).
  const setCfg = (f) => setCfgRaw((c) => normSpell(typeof f === "function" ? f(c) : f));
  // Harmony · Chords (the v0.41 Chords page; Chord → In key to v0.58): chosen degree, string set, inversion. Key lives in cfg.
  const [ch, setCh] = useState(URL_INIT.ch);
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
    const st = { top: { page, cshow, hv, labelMode, ghost, more: false, range: linkRange(rangeKey) }, cfg, ch, at };
    const url = location.pathname + stateToQuery(st) + location.hash;
    const push = lastView.current !== view;
    lastView.current = view;
    if (url === location.pathname + location.search + location.hash && !push) return;
    try { history[push ? "pushState" : "replaceState"](null, "", url); } catch (e) { /* a sandboxed frame: the URL stays */ }
  }, [page, cshow, hv, labelMode, ghost, rangeKey, cfg, ch, at]);
  // The whole state at once, as a link reads it (Back and Forward, an Example). Help closes.
  const applyState = (st) => {
    setPage(st.top.page); setCshow(st.top.cshow); setHv(st.top.hv); setLabelMode(st.top.labelMode); setGhost(st.top.ghost); setMore(false); setRangeRaw(st.top.range || fitRange()); setFitted(!st.top.range);
    setCfgRaw(st.cfg); setCh(st.ch); setAt(st.at); setPane(null);
  };
  const liveState = () => ({ top: { page, cshow, hv, labelMode, ghost, more: false, range: linkRange(rangeKey) }, cfg, ch, at });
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
      try { await navigator.share({ title: "FretViz", url }); } catch (e) { /* dismissed */ }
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
  const globals = { labelMode: lm, ghost, more, setLabelMode, setGhost, setMore, range, setRange, fitted, fitTo, neckSize, hand, pane: paneTab, setPane: setPaneTab };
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
  // A chord's arpeggio, from a voicing (Voicing's readout), a Chord finder card (Round 14 call 5, TC 19 Nov) or Harmony · Chords
  // (decision 76): the Chord tab on Arpeggio ("All positions" to v0.58) with the card's root and quality, and the card's CAGED
  // window as Position where one window holds the whole shape (else no Position). Strings and Focus are cleared.
  const openChord = (card) => {
    dropPath();
    setCfg((c) => ({ ...c, arpMode: "quality", ...qualPatch(card.q, chTon(card.q)), root: card.root, pos: card.pos, strGroup: null, focus: [] }));
    go("chord", "all");
  };
  // Chord finder's link to every voicing of its chord: Chord → Voicing on that chord, every type, the filters cleared.
  const toVoicings = (root, q) => {
    setCfg((c) => ({ ...c, arpMode: "quality", ...qualPatch(q, chTon(q)), root }));
    setAt((a) => ({ ...a, ...CH_FILTER_DEFAULT, clit: null }));
    go("chord", "voicing");
  };

  const body = page === "scale" ? <ScalePage tuning={tuning} cfg={cfg} update={up} globals={globals} at={at} setAt={setAt} />
    : page === "chord" ? <ChordPage tuning={tuning} cfg={cfg} update={up} globals={globals} cshow={cshow} setCshow={setCshow} ch={ch} setCh={setCh} at={at} setAt={setAt} onAll={openChord} />
    : page === "identify" ? <IdentifyPage tuning={tuning} at={at} setAt={setAt} labelMode={lm} setLabelMode={setLabelMode} onOpen={openChord} toVoicings={toVoicings} range={range} hand={hand} />
    : <HarmonyPage tuning={tuning} cfg={cfg} update={up} globals={globals} ch={ch} setCh={setCh} onArp={(root, q) => openChord({ root, q, pos: null })} />;
  return (
    <div className="page">
      {/* The head (design build, spec 3.8.1): the name at the left (FretViz since v0.62, item 169 a; one word at every width, so
          the under-460 px short name is gone), ⋯ (Copy link, Help; Saved left in v0.63) and ⚙ (Settings) at the right; the Explore tabs under it. Learn · Explore joins the
          head once the Learn engine exists (TC 19 Nov). */}
      <div className="cw">
        <header className="head">
          <h1 className="hname">FretViz</h1>
          <div className="hicons">
            <MoreMenu onCopy={copyLink} onHelp={() => setPane((p) => (p === "help" ? null : "help"))} help={help} />
            <SettingsMenu theme={theme} setTheme={setTheme} hand={hand} setHand={setHand} neckSize={neckSize} setNeckSize={setNeckSize} palette={palette} setPalette={setPalette} />
          </div>
        </header>
        <nav aria-label="Tabs"><Tabs label="Tabs" items={TABS} value={help ? null : page} onChange={(k) => go(k)} fit={narrow} className="xtabs" /></nav>
      </div>
      {copied && <div className="toast" role="status" data-copied><span>{copied}</span></div>}
      {help ? <div className="cw"><Help onExample={applyPreset} /></div> : body}
    </div>
  );
}

createRoot(document.getElementById("root")).render(<FretboardTrainer />);
// Installable and offline (v0.53): the service worker caches the page, manifest and icons on the first visit.
registerOffline();
