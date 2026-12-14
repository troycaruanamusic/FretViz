# Device-feedback round (14 Dec 2026, v0.63): the readout's title lines with a row chosen, so Whole neck is in the readout
# (item 181). For each width: every Scale-tab title (12 keys × 20 scales and modes, All positions chosen) and every Over title
# line (12 roots × 38 sets over C major pentatonic, All positions chosen): how many take more than one line (must be none: the
# keep rule), how many leave Whole neck on the title line and how many drop it to a second line, and the readout's height.
# Nothing chosen (no Whole neck) is check_over.py's D. A first pass with Whole neck always on the title line (no keep rule) is
# kept in measures_titles_always.json.
#   argument 1: dist/fretboard (v0.63); argument 2: output JSON
import json, subprocess, sys, time
from playwright.sync_api import sync_playwright
D, OUT = sys.argv[1], sys.argv[2]
srv = subprocess.Popen(['python3', '-m', 'http.server', '8883', '-d', D], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
TOK = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Fs', 'G', 'Ab', 'A', 'Bb', 'B']
MTOK = ['C', 'Cs', 'D', 'Eb', 'E', 'F', 'Fs', 'G', 'Gs', 'A', 'Bb', 'B']
SC = [('show=pentatonic', 0), ('show=pentatonic&mode=minor', 1), ('show=blues', 0), ('show=blues&mode=minor', 1), ('show=blended', 0)] + \
     [(f'show=scale&scale={k}', 0) for k in ('ionian', 'lydian', 'mixolydian', 'lyddom', 'altered', 'whole')] + \
     [(f'show=scale&mode=minor&scale={k}', 1) for k in ('dorian', 'phrygian', 'aeolian', 'locrian', 'harmonic', 'melodic', 'phrdom', 'dimhw', 'dimwh')]
NAV = "q => { history.pushState(null, '', location.pathname + q); dispatchEvent(new PopStateEvent('popstate')); return new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))) }"
M = r"""(sel) => { const e = document.querySelector(sel); if (!e) return null; const tops = new Set(), tw = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let x = tw.nextNode(); x; x = tw.nextNode()) { if (!x.textContent.trim() || x.parentElement.closest('.sr-only')) continue; const rg = document.createRange(); rg.selectNodeContents(x); for (const q of rg.getClientRects()) if (q.width > 0.5) tops.add(Math.round(q.top)) }
  return [e.textContent.replace(/\s+/g, ' ').trim(), tops.size,
          Math.round(document.querySelector('.readout').getBoundingClientRect().height), !!document.querySelector('.readout [data-whole]'),
          (() => { const wn = document.querySelector('.readout [data-whole]'), nv = document.querySelector('.readout .rd-n'); return !!wn && !!nv && Math.abs(wn.getBoundingClientRect().top - nv.getBoundingClientRect().top) < 2 })()] }"""
out = {}
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
        for w in (360, 375, 390, 414):
            ctx = b.new_context(viewport={'width': w, 'height': 844}, device_scale_factor=1, is_mobile=True, has_touch=True); pg = ctx.new_page()
            pg.goto('http://localhost:8883/?key=C&pos=all'); pg.wait_for_timeout(700); pg.evaluate('document.fonts.ready')
            titles, wraps, hs, drop = 0, [], [], []
            for part, minor in SC:
                for k in range(12):
                    pg.evaluate(NAV, f'?key={(MTOK if minor else TOK)[k]}&{part}&pos=all&list=pos'); r = pg.evaluate(M, '[data-summary]'); titles += 1
                    if not r[3]: wraps.append(('no Whole neck', r[0]))
                    if r[1] > 1: wraps.append(r[0])
                    if not r[4]: drop.append(r[0])
                    hs.append(r[2])
            types = pg.evaluate("() => [...document.querySelector('[aria-label=\"Over: chord or scale\"]').options].map(o => o.value).filter(v => v !== 'none' && v !== 'ct')")
            otitles, owraps, ohs, odrop = 0, [], [], []
            for t in types:
                for k in range(12):
                    pg.evaluate(NAV, f'?key=C&over={t}&oroot={TOK[k]}&pos=all&list=pos'); r = pg.evaluate(M, '[data-oversum]'); otitles += 1
                    if r[1] > 1: owraps.append(r[0])
                    if not r[4]: odrop.append(r[0])
                    ohs.append(r[2])
            out[w] = {'scale titles': titles, 'scale titles on 2 lines': len(wraps), 'examples': sorted(set(wraps))[:12],
                      'Whole neck dropped to a second line': len(drop), 'dropped for': sorted(set(drop))[:12], 'Over: Whole neck dropped': len(odrop),
                      'readout px (min, max)': [min(hs), max(hs)], 'Over title lines': otitles, 'Over lines on 2 lines': len(owraps),
                      'Over examples': sorted(set(owraps))[:12], 'Over readout px (min, max)': [min(ohs), max(ohs)]}
            print(w, json.dumps({k: v for k, v in out[w].items() if 'examples' not in k}), flush=True)
            ctx.close()
        b.close()
finally:
    srv.terminate()
json.dump(out, open(OUT, 'w'), indent=1, ensure_ascii=False)
