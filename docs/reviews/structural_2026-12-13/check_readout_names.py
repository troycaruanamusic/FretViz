# Structural pass (13 Dec 2026): every Harmony · Chords name in its readout at the narrowest phone (360 px), with Arpeggio and ☆
# beside it. 12 keys × (major triads, minor triads, major sevenths, minor sevenths natural and harmonic) × 7 chords.
# Each name must stay on one line inside the readout (the readout's "keep" rule drops the buttons to a second line instead).
#   argument 1: dist/fretboard built from this branch; argument 2: output JSON; argument 3 (optional): width, default 360
import json, subprocess, sys, time
from playwright.sync_api import sync_playwright
D, OUT = sys.argv[1], sys.argv[2]
W = int(sys.argv[3]) if len(sys.argv) > 3 else 360
srv = subprocess.Popen(['python3', '-m', 'http.server', '8831', '-d', D], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
KEYS = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Fs', 'G', 'Ab', 'A', 'Bb', 'B']
MKEYS = ['C', 'Cs', 'D', 'Ds', 'E', 'F', 'Fs', 'G', 'Gs', 'A', 'Bb', 'B']
SETS = [('major', ''), ('minor', ''), ('major', '&chords=7'), ('minor', '&chords=7'), ('minor', '&chords=7&minor=harmonic')]
M = r"""() => { const r = document.querySelector('.readout'), t = r.querySelector('.rd-m'), b = r.querySelector('.rd-b');
  const cs = getComputedStyle(r), inner = r.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  const rg = document.createRange(); rg.selectNodeContents(t); const lines = new Set([...rg.getClientRects()].map(q => Math.round(q.top))).size;
  return { name: t.textContent, w: Math.round(t.scrollWidth), inner: Math.round(inner), lines, h: Math.round(r.offsetHeight),
    second: Math.round(b.getBoundingClientRect().top) > Math.round(t.getBoundingClientRect().top) + 4, arp: !document.querySelector('[data-arp]').disabled } }"""
rows, bad = [], []
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
        ctx = b.new_context(viewport={'width': W, 'height': 844}, device_scale_factor=1, is_mobile=True, has_touch=True)
        pg = ctx.new_page()
        for mode, extra in SETS:
            for k in (KEYS if mode == 'major' else MKEYS):
                pg.goto(f'http://localhost:8831/?p=harmony&hv=chords&key={k}&mode={mode}{extra}'); pg.wait_for_timeout(250)
                pg.evaluate('document.fonts.ready')
                for d in range(7):
                    pg.click(f'.stripcell:nth-child({d + 1})'); pg.wait_for_timeout(40)
                    m = pg.evaluate(M); m.update(key=k, mode=mode, set=extra or 'triads'); rows.append(m)
                    if m['lines'] > 1 or m['w'] > m['inner']: bad.append(m)
        b.close()
finally:
    srv.terminate()
two = [r for r in rows if r['second']]
json.dump({'rows': rows, 'bad': bad}, open(OUT, 'w'), indent=0, ensure_ascii=False)
print(len(rows), 'names;', len(bad), 'wrap or overflow;', len(two), 'with the buttons on a second line; widest', max(rows, key=lambda r: r['w'])['name'], max(r['w'] for r in rows), 'of', rows[0]['inner'], 'px;',
      'heights', sorted(set(r['h'] for r in rows)), '; Arpeggio off:', sorted(set(r['name'].split(' · ')[0] for r in rows if not r['arp'])))
print('second-line names:', sorted(set(r['name'] for r in two))[:30])
