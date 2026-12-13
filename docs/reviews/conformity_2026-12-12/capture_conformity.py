# Conformity round screenshots and measures (12 Dec 2026): the Fretboard Trainer drawn to the family spec and Chord Paths'
# layout, beside v0.57 ("before"). A test harness: no app file on main changes.
#   argument 1: dist/fretboard built from a scratch copy of main ceb8a0e with harmony_2026-12-03/harness.patch and this
#               round's harness.patch applied (fonts/*.woff2 copied beside it; see the record's "To redo")
#   argument 2: dist/fretboard built from main unpatched (v0.57)
#   argument 3: output folder (PNGs and measures.json)
# "After" frames set window.__CONF (conf.jsx); "before" frames of Over and Harmony use the same build without it, which is
# the 3 Dec harness (v0.57's look with the decided structure); every other "before" is v0.57 itself.
import json, os, subprocess, sys, time
from playwright.sync_api import sync_playwright
MOCK, BASE, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(OUT, exist_ok=True)
ONLY = sys.argv[4].split(',') if len(sys.argv) > 4 else None
SIZE = {360: (780, 2, True), 390: (844, 2, True), 834: (1194, 2, True), 1280: (800, 1.5, False), 1440: (900, 1.5, False)}
E_OVER = dict(mode='pick', root=9, type='s:pmaj', lf='scale', open=False)
LEARN_Q = '?key=C&show=scale&range=0-15&dots=neutral&labels=name'
# group, id, before (server, query, globals, act), after (query, globals, act), widths, after layouts at 861+ px
G = [
  ('scale', 'scale_first', ('base', '', {}, None), ('', {}, None), [360, 390, 834, 1280, 1440], 'ABX'),
  ('scale', 'scale_view_pane', None, ('', {'pane': 2}, None), [390], ''),
  ('over', 'scale_over', ('mock', '?key=E&show=pentatonic', {'__OVER': E_OVER}, None), ('?key=E&show=pentatonic', {'__OVER': E_OVER}, None), [390, 834, 1280], 'AB'),
  ('chord', 'chord_voicing', ('base', '?p=chord&cv=voicing', {}, None), ('?p=chord&cv=voicing', {}, None), [390, 834, 1280, 1440], 'AB'),
  ('finder', 'chord_finder', ('base', '?p=identify', {}, 'tapC'), ('?p=identify', {}, 'tapC'), [390, 1280], 'AB'),
  ('harmony', 'intervals', ('mock', '?key=C', {'__HARM': {'page': 'harmony', 'hv': 'intervals', 'iv': {'n': 3, 'pair': '12', 'deg': 0}}}, None),
                           ('?key=C', {'__HARM': {'page': 'harmony', 'hv': 'intervals', 'iv': {'n': 3, 'pair': '12', 'deg': 0}}}, None), [390, 1280], 'AB'),
  ('learn', 'learn_step', ('base', LEARN_Q, {}, None), (LEARN_Q, {'mode': 'learn'}, None), [390, 1280], 'AB'),
  ('sheets', 'sheet_filter', ('base', '', {}, 'filter'), ('', {'pane': 2}, 'cfilter'), [390, 1280], 'AB'),
  ('sheets', 'sheet_settings', ('base', '', {}, 'settings'), ('', {'sheet': 'settings'}, None), [390, 1280], 'AB'),
  ('sheets', 'sheet_saved', ('base', '', {}, 'saved'), ('', {'sheet': 'saved'}, None), [390, 1280], 'AB'),
  ('sheets', 'menu_more', None, ('', {'menu': True}, None), [390], ''),
]
MEASURE = r"""() => {
 const W = innerWidth, H = innerHeight;
 const vis = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' };
 const R = e => { if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.x), Math.round(r.y + scrollY), Math.round(r.width), Math.round(r.height)] };
 const neck = [...document.querySelectorAll('.neck:not(.mneck)')].find(vis) || null, nr = neck ? neck.getBoundingClientRect() : null;
 const sel = 'button,select,input,a[href],[role=radio],[role=tab]';
 const all = [...document.querySelectorAll(sel)].filter(vis);
 const inNeck = e => !!e.closest('.neck');
 const ctr = all.filter(e => !inNeck(e)).map(e => ({ e, r: e.getBoundingClientRect() }));
 const inView = ctr.filter(({ r }) => r.bottom > 0 && r.top < H && r.right > 0 && r.left < W);
 const lab = e => (e.getAttribute('aria-label') || e.textContent || e.tagName).trim().replace(/\s+/g, ' ').slice(0, 28);
 const isList = e => !!e.closest('.ptable, .ptable-w, [data-vlist] table, .acards, .acard, .inames');
 const small = ctr.filter(({ e, r }) => !isList(e) && (r.width < 43.5 || r.height < 43.5)).map(({ e, r }) => lab(e) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height));
 const smallList = ctr.filter(({ e, r }) => isList(e) && (r.width < 43.5 || r.height < 43.5)).length;
 // Fret spacing: string 1's fret cells (data-fret) inside the neck, frets 1-12 where drawn.
 let frets = null;
 if (neck) { const cs = [...neck.querySelectorAll('[data-fret]')].map(c => [+c.dataset.fret, c.getBoundingClientRect().width]).filter(([f]) => f >= 1 && f <= 12);
   if (cs.length) { const w = cs.map(([, x]) => x); frets = { n: w.length, mean: +(w.reduce((a, b) => a + b, 0) / w.length).toFixed(1), min: +Math.min(...w).toFixed(1), max: +Math.max(...w).toFixed(1), f5: +((cs.find(([f]) => f === 5) || [0, 0])[1]).toFixed(1) } } }
 const tiles = neck ? [...neck.querySelectorAll('.tile')].filter(vis) : [];
 const tw = [...new Set(tiles.map(t => Math.round(t.getBoundingClientRect().width)))].sort((a, b) => a - b);
 const tf = [...new Set(tiles.map(t => getComputedStyle(t).fontSize))];
 const tabs = [...document.querySelectorAll('.ctabs .fopt, nav [role=tab]')].filter(vis).map(e => ({ t: e.textContent, w: Math.round(e.getBoundingClientRect().width), cut: e.scrollWidth > e.clientWidth + 0.5 }));
 const bw = [...document.querySelectorAll('.boardwrap, .cfind > section.card')].find(vis);
 const sheet = document.querySelector('.fsheet, #settings, [data-saved], #bar-more');
 return { w: W, h: H, neckTop: nr ? Math.round(nr.top + scrollY) : null, neckBottom: nr ? Math.round(nr.bottom + scrollY) : null, neckW: neck ? neck.clientWidth : null,
   neckScroll: neck ? neck.scrollWidth > neck.clientWidth + 1 : null, pct: nr ? Math.round((nr.top + scrollY) / H * 1000) / 10 : null,
   neckWhole: nr ? nr.bottom + scrollY <= H : null, pinned: !!(bw && bw.dataset && bw.dataset.stick !== undefined), block: R(bw),
   above: nr ? inView.filter(({ r }) => r.bottom <= nr.top + 0.5).length : null, inView: inView.length, controls: ctr.length,
   under44: small.length, under44list: small.slice(0, 40), under44list_rows: smallList, frets, tiles: tw, tileFont: tf, tabs,
   head: R(document.querySelector('.chead, header.head')), ctabs: R(document.querySelector('.ctabs, nav')), fread: R(document.querySelector('.fread')),
   cpane: R(document.querySelector('.cpane')), sheet: R(sheet), docH: document.documentElement.scrollHeight, overflowX: document.documentElement.scrollWidth > W + 1,
   fonts: [...new Set([...document.querySelectorAll('.fopt,.btn,.sel,.seg,.cap,.fread-m,.cname,h1')].filter(vis).map(e => getComputedStyle(e).fontFamily.split(',')[0] + ' ' + getComputedStyle(e).fontSize + '/' + getComputedStyle(e).fontWeight))].slice(0, 12) } }"""
# Text widths for the Explore tabs at 390 px (Fira Sans Condensed 600, the face loaded on the page).
TABFIT = r"""() => { const c = document.createElement('canvas').getContext('2d'); const out = {};
 for (const [px, labels] of [[16, ['Scale', 'Chord', 'Chord finder', 'Harmony']], [15, ['Scale', 'Chord', 'Chord finder', 'Harmony']], [16, ['Scale', 'Chord', 'Finder', 'Harmony']], [16, ['Learn', 'Explore']], [16, ['Light', 'Dark', 'Stage', 'High contrast']], [16, ['Full neck', '0–15', '5 frets', '7 frets']], [16, ['Right-handed', 'Left-handed']], [16, ['Standard', 'Color-safe']]]) {
   c.font = `600 ${px}px "Fira Sans Condensed"`; out[px + ':' + labels.join('|')] = labels.map(l => +c.measureText(l).width.toFixed(1)) }
 const t = document.querySelector('.ctabs'); return { widths: out, ctabsInner: t ? t.clientWidth - 6 : null } }"""
def serve(d, port):
    return subprocess.Popen(['python3', '-m', 'http.server', str(port), '-d', d], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
srv = [serve(MOCK, 8802), serve(BASE, 8801)]
time.sleep(1)
out, errors = {}, {}
def act(pg, a):
    if a == 'tapC':
        for t in ['4-3', '3-2', '1-1', '2-0', '0-0']: pg.click(f'[data-tap="{t}"]'); pg.wait_for_timeout(120)
    elif a == 'filter': pg.click('button[aria-controls="bar-more"]')
    elif a == 'cfilter': pg.click('[data-filterbtn]')
    elif a == 'settings': pg.click('button[aria-label=Settings]')
    elif a == 'saved': pg.click('[data-savedbtn]')
    if a: pg.wait_for_timeout(500)
    if a in ('filter', 'cfilter', 'settings', 'saved'): pg.evaluate('window.scrollTo(0, 0)'); pg.wait_for_timeout(200)
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
        for grp, fid, before, after, widths, lays in G:
            if ONLY and fid not in ONLY: continue
            for w in widths:
                h, dsf, touch = SIZE[w]
                runs = []
                if before: runs.append(('before', before[0], before[1], before[2], before[3], None))
                for lay in ((lays or 'A') if w >= 861 else 'A'):
                    runs.append(('after' + (lay if w >= 861 else ''), 'mock', after[0], after[1], after[2], lay))
                for theme in ('light', 'dark'):
                    for ver, server, q, gl, a, lay in runs:
                        ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=dsf, is_mobile=w < 700, has_touch=touch)
                        init = f"localStorage.setItem('ft:theme','{theme}');"
                        g2 = dict(gl)
                        if ver.startswith('after'):
                            conf = {'lay': 'A' if lay == 'X' else lay}
                            if lay == 'X': init += "localStorage.setItem('ft:neck','XS');"
                            conf.update({k: v for k, v in g2.items() if not k.startswith('__')})
                            init += f"window.__CONF={json.dumps(conf)};"
                        for k, v in g2.items():
                            if k.startswith('__'): init += f"window.{k}={json.dumps(v)};"
                        ctx.add_init_script(init)
                        pg = ctx.new_page(); errs = []
                        pg.on('pageerror', lambda e: errs.append(str(e)))
                        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
                        pg.goto(f'http://localhost:{8801 if server == "base" else 8802}/{q}')
                        pg.wait_for_timeout(700); pg.evaluate('document.fonts.ready')
                        try: act(pg, a)
                        except Exception as ex: errs.append('act: ' + str(ex)[:120])
                        pg.wait_for_timeout(250)
                        m = pg.evaluate(MEASURE)
                        if ver.startswith('after') and w == 390 and fid == 'scale_first': m['tabfit'] = pg.evaluate(TABFIT)
                        key = f'{fid}__{w}__{theme}__{ver}'
                        sheetish = fid.startswith('sheet') or fid == 'menu_more'
                        hgt = h if sheetish else int(min(m['docH'], h * 1.6))
                        pg.screenshot(path=f'{OUT}/{key}.png', clip={'x': 0, 'y': 0, 'width': w, 'height': hgt}, full_page=not sheetish)
                        m['shotH'] = hgt; out[key] = m
                        if errs: errors[key] = errs[:5]
                        ctx.close()
        b.close()
finally:
    for s in srv: s.terminate()
prev = {}
mp = f'{OUT}/measures.json'
if ONLY and os.path.exists(mp): prev = json.load(open(mp)).get('frames', {})
prev.update(out)
json.dump({'frames': prev, 'errors': errors}, open(mp, 'w'), indent=1, ensure_ascii=False)
print(len(out), 'shots,', len(errors), 'with errors', list(errors.items())[:3])
