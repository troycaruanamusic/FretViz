// FretViz · the app: state, head and tabs.
import React, { useState, useEffect } from "../../core/react.js";
import { createRoot } from "react-dom/client";
import { storedTheme, applyTheme } from "../../core/theme.js";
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
import { storedNeckSize, saveNeckSize, screenView } from "./guitar.js";
import { stateToQuery, queryToState, URL_INIT, qualPatch } from "./url.js";
import { chTon } from "./chordshapes.js";
import { CH_FILTER_DEFAULT } from "./atlaschords.jsx";
import { Welcome, welcomeSeen, saveWelcome } from "./intro.jsx";
import { storedAllNotes, saveAllNotes } from "./settings.js";

// The screen at load (v0.51): the first-run Neck size.
const SCREEN = screenView(STANDARD);
// A bare address (no link state), read before the app writes its state to the URL.
const BARE = !location.search;
// First run (v0.60, audit item 96 a, mock-up C): a bare address opens the C shape, the open C chord players know, in one color with
// its name on the ruler. Start over (v0.65, item 220) comes back to the same view.
const FIRST_POS = 1;
const firstState = (labelMode) => { const st = queryToState(""); return { ...st, top: { ...st.top, labelMode }, cfg: { ...st.cfg, pos: FIRST_POS } }; };
// Saved views (v0.54–v0.62) are removed (v0.63, item 180, TC 14 Dec): no ☆, no Saved sheet, no import or export, no starter
// views. The views a browser stored under ft:saved are left there unread; a link is the one way to keep or send a view.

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
  // Harmony's view: Chords only since v0.63 (item 183: Modes is out for now; Intervals comes in its own build). The link still
  // names it (hv=chords), so a later default cannot move an older link; hv=modes opens Chords (url.js).
  const hv = "chords";
  const [labelMode, setLabelMode] = useState(URL_INIT.top.labelMode);
  // Show all notes (v0.65, item 213): per browser, in Settings; "Show other notes" in View and in links to v0.64.
  const [allNotes, setAllNotesRaw] = useState(storedAllNotes);
  const setAllNotes = (v) => { saveAllNotes(v); setAllNotesRaw(v); };
  // center: what is chosen comes back into view when its row is tapped again after a swipe (neck.jsx centerFrets).
  const [centerN, setCenterN] = useState(0);
  const center = () => setCenterN((n) => n + 1);
  const [neckSize, setNeckSizeRaw] = useState(() => storedNeckSize() || SCREEN.size);
  const setNeckSize = (v) => { saveNeckSize(v); setNeckSizeRaw(v); };
  // Help (a page in place of the tab); null: the tab.
  const [pane, setPane] = useState(null);
  const help = pane === "help";
  // The welcome card (v0.64, item 200 a; one sentence and one button since v0.65, item 223): over the neck on the first run in a
  // browser, from a shared link too (item 206).
  const [welcome, setWelcome] = useState(() => !welcomeSeen());
  const closeWelcome = () => { saveWelcome(); setWelcome(false); };
  // Start over (v0.65, item 220 a): ⋯ → Start over, or a tap on the name, opens the first view again, on
  // every tab. Labels and Settings stay, as in SteelViz and TheoryViz; Back undoes it. startN remounts the tab, so a swiped neck starts at the nut again.
  const [startN, setStartN] = useState(0);
  const forcePush = React.useRef(false);
  // Phone on its side (v0.52, HANDOFF §4 item 7 a): the head and bar take most of a screen under 500 px tall, so the page
  // scrolls the neck's block (the neck and its readout) to the top once at load: a bare address and, since v0.60 (audit item
  // 100 a: the lesson pilot sends links to phones), a link too. Every later visit to the tab stays put.
  // On the first run it waits until the welcome card is closed (v0.64), as the card sits above the neck.
  useEffect(() => {
    if (SCREEN.kind !== "phone on its side" || welcome) return undefined;
    const id = requestAnimationFrame(() => { const b = document.querySelector(".boardwrap"); if (b) b.scrollIntoView({ block: "start" }); });
    return () => cancelAnimationFrame(id);
  }, [welcome]);
  // Pinned neck (v0.57, TC 30 Nov; v0.63, item 174 a, TC 14 Dec). Each view draws the neck's block in two parts: .boardwrap
  // (the neck and the readout's title line: ‹ ›, the title, Whole neck or Arpeggio) and .rdx (the rest of the readout: what
  // is on the neck named, the picked notes, a run's notes, Harmony's chord strip). In Rows (and on views with no
  // list) the neck is always pinned: both parts while together they take 60 % of the window height or less; past that only the
  // neck and the title line, and the rest scrolls with the page (data-compact on the view). Cards (item 176 a) unpin the neck: a
  // card tap lights it there and scrolls up to it. A neck and title line taller than 85 % of the window (a phone on its side at a
  // large Neck size) are not pinned, so the list stays reachable (Claude's call). Measured after every render and on resize (a
  // rotation, a phone's browser bars). Chord finder's tap board is not pinned (as v0.57).
  useEffect(() => {
    const fit = () => document.querySelectorAll(".view:not(.finder)").forEach((v) => {
      const b = v.querySelector(":scope > .boardwrap"), x = v.querySelector(":scope > .rdx");
      if (!b) return;
      const H = window.innerHeight, hb = b.offsetHeight, hx = x ? x.offsetHeight : 0;
      const pin = v.dataset.list !== "cards" && !!b.querySelector(".neck");
      const all = pin && hb + hx <= 0.6 * H, head = pin && !all && hb <= 0.85 * H;
      if (all || head) b.dataset.stick = ""; else delete b.dataset.stick;
      if (x) { if (all) { x.dataset.stick = ""; x.style.top = hb + "px"; } else { delete x.dataset.stick; x.style.top = ""; } }
      if (head) v.dataset.compact = ""; else delete v.dataset.compact;
    });
    fit();
    // Heights change without a render too: the faces arriving, a wrap after a rotation. Pinning changes no size (app.css), so
    // a refit settles at once.
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(fit);
    if (ro) document.querySelectorAll(".view > .boardwrap, .view > .rdx").forEach((e) => ro.observe(e));
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    window.addEventListener("resize", fit);
    return () => { window.removeEventListener("resize", fit); if (ro) ro.disconnect(); };
  });
  // Theme (Round 15): stored per browser, applied to <html>; the template already set it before first paint.
  const [theme, setThemeRaw] = useState(() => applyTheme(storedTheme(), false));
  const setTheme = (t) => setThemeRaw(applyTheme(t));
  // Hand (v0.52): stored per browser like Theme, applied to <html data-hand> (the template sets it before first paint).
  const [hand, setHandRaw] = useState(() => applyHand(storedHand(), false));
  const setHand = (h) => setHandRaw(applyHand(h));
  // CAGED colors (v0.55; in Settings since v0.57 as Standard · Color-safe): per browser like Theme and Hand, on <html data-dots>
  // (set before first paint). The bar's Dot color (CAGED · Neutral) is gone (v0.63, item 177): the dots always carry the CAGED
  // colors; a link's dots=neutral is read and opens as CAGED (url.js).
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
  const viewOf = (st) => st.top.page + (st.top.page === "chord" ? ":" + st.top.cshow : "");
  const view = viewOf({ top: { page, cshow } });
  const lastView = React.useRef(view);
  useEffect(() => {
    const st = { top: { page, cshow, hv, labelMode }, cfg, ch, at };
    const url = location.pathname + stateToQuery(st) + location.hash;
    const push = lastView.current !== view || forcePush.current;
    lastView.current = view;
    forcePush.current = false;
    if (url === location.pathname + location.search + location.hash && !push) return;
    try { history[push ? "pushState" : "replaceState"](null, "", url); } catch (e) { /* a sandboxed frame: the URL stays */ }
  }, [page, cshow, hv, labelMode, cfg, ch, at]);
  // The whole state at once, as a link reads it (Back and Forward, an Example). Help closes.
  const applyState = (st) => {
    setPage(st.top.page); setCshow(st.top.cshow); setLabelMode(st.top.labelMode);
    setCfgRaw(st.cfg); setCh(st.ch); setAt(st.at); setPane(null);
  };
  const liveState = () => ({ top: { page, cshow, hv, labelMode }, cfg, ch, at });
  const startOver = () => {
    const st = firstState(labelMode);
    if (stateToQuery(st) !== stateToQuery(liveState())) forcePush.current = true;
    applyState(st); setStartN((n) => n + 1); window.scrollTo(0, 0);
  };
  useEffect(() => {
    const onPop = () => {
      const st = queryToState(location.search);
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
  const globals = { labelMode, setLabelMode, allNotes, centerN, center, neckSize, hand };
  // Key and Major / Minor (state.js keyPatch): a carried root letter goes with another key (Round 9); the Chord tab's chord
  // follows the key only when it is picked from the key (In key degrees).
  // Build B: a chosen path belongs to its key and scale, and takes Position's place, so a Key, Major / Minor, Scale or Mode
  // change, or a Position, drops it (and its step).
  const dropPath = () => setAt((a) => (a.pid || a.pstep ? { ...a, pid: null, pstep: 0 } : a));
  const up = (p) => {
    if ((p.pos !== undefined && p.pos !== null) || ["keyRoot", "keyMode", "scope", "mode"].some((k) => p[k] !== undefined && p[k] !== cfg[k])) dropPath();
    setCfg((c) => ({ ...c, ...p, ...(p.keyRoot !== undefined && p.keyRoot !== c.keyRoot && p.keySpell === undefined ? { keySpell: null } : {}) }));
  };
  // cv: the Chord view.
  const go = (pg, cv) => { setPane(null); setPage(pg); if (cv && pg === "chord") setCshow(cv); };
  // Examples (Help): trainer state only; Labels and Settings stay (examples.js).
  const applyPreset = (p) => applyState(exampleState(liveState(), p));
  // A chord's arpeggio, from a voicing (Voicing's readout), a Chord finder card (Round 14 call 5, TC 19 Nov) or Harmony · Chords
  // (decision 76): the Chord tab on Arpeggio ("All positions" to v0.58) with the card's root and quality, and the card's CAGED
  // window as Position where one window holds the whole shape (else no Position). Picked notes are cleared.
  const openChord = (card) => {
    dropPath();
    setCfg((c) => ({ ...c, arpMode: "quality", ...qualPatch(card.q, chTon(card.q)), root: card.root, pos: card.pos, focus: [] }));
    go("chord", "all");
  };
  // Chord → Voicing on a chord, every type, the filters cleared, its familiar shape on the neck: the Chord finder's link to every
  // voicing, and Harmony's Play this chord (v0.65, item 221).
  const toVoicings = (root, q) => {
    setCfg((c) => ({ ...c, arpMode: "quality", ...qualPatch(q, chTon(q)), root }));
    setAt((a) => ({ ...a, ...CH_FILTER_DEFAULT, clit: null }));
    go("chord", "voicing");
  };

  const body = page === "scale" ? <ScalePage tuning={tuning} cfg={cfg} update={up} globals={globals} at={at} setAt={setAt} />
    : page === "chord" ? <ChordPage tuning={tuning} cfg={cfg} update={up} globals={globals} cshow={cshow} setCshow={setCshow} at={at} setAt={setAt} onAll={openChord} />
    : page === "identify" ? <IdentifyPage tuning={tuning} at={at} setAt={setAt} labelMode={labelMode} setLabelMode={setLabelMode} onOpen={openChord} toVoicings={toVoicings} hand={hand} />
    : <HarmonyPage tuning={tuning} cfg={cfg} update={up} globals={globals} ch={ch} setCh={setCh} onPlay={toVoicings} />;
  return (
    <div className="page">
      {/* The head (design build, spec 3.8.1): the name at the left (FretViz since v0.62, item 169 a; one word at every width, so
          the under-460 px short name is gone), ⋯ (Copy link, Help; Saved left in v0.63) and ⚙ (Settings) at the right; the Explore tabs under it. Learn · Explore joins the
          head once the Learn engine exists (TC 19 Nov). */}
      <div className="cw">
        <header className="head">
          <h1 className="hname"><button type="button" onClick={startOver} aria-label="FretViz: start over" title="Start over" data-home>FretViz</button></h1>
          <div className="hicons">
            <MoreMenu onStart={startOver} onCopy={copyLink} onHelp={() => setPane((p) => (p === "help" ? null : "help"))} help={help} />
            <SettingsMenu theme={theme} setTheme={setTheme} hand={hand} setHand={setHand} neckSize={neckSize} setNeckSize={setNeckSize} palette={palette} setPalette={setPalette} allNotes={allNotes} setAllNotes={setAllNotes} />
          </div>
        </header>
        <nav aria-label="Tabs"><Tabs label="Tabs" items={TABS} value={help ? null : page} onChange={(k) => go(k)} fit={narrow} className="xtabs" /></nav>
        {welcome && !help && <Welcome onClose={closeWelcome} />}
      </div>
      {copied && <div className="toast" role="status" data-copied><span>{copied}</span></div>}
      {help ? <div className="cw"><Help onExample={applyPreset} /></div> : <React.Fragment key={startN}>{body}</React.Fragment>}
    </div>
  );
}

createRoot(document.getElementById("root")).render(<FretboardTrainer />);
// Installable and offline (v0.53): the service worker caches the page, manifest and icons on the first visit.
registerOffline();
