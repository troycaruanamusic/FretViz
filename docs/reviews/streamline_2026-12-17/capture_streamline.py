# Streamline round (17 Dec 2026, v0.65): this round's frames, v0.65 beside v0.64 ("before", main 0493321), Light and Dark, at 360, 390,
# 834 and 1,280 px and a phone on its side: capture_feedback2.py of the 15 Dec round with its measures (label wraps and cuts, touch
# targets, neck place, pinning) and new frame ids.
#   argument 1: dist/fretboard (v0.65)   argument 2: dist/fretboard (v0.64)   argument 3: output folder   argument 4: frame ids
import json, os, subprocess, sys, time
from playwright.sync_api import sync_playwright
NEW, BASE, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(OUT, exist_ok=True)
ONLY = sys.argv[4].split(',') if len(sys.argv) > 4 else None
SIZE = {360: (780, 2, True), 390: (844, 2, True), 834: (1194, 2, True), 1280: (800, 1.5, False), 844: (390, 2, True)}
W4 = [360, 390, 834, 1280]
# id, (before query, before act) or None, (after query, after act), widths. The same link before and after: what changed is
# how v0.60 opens it.
G = [
  ('intro_welcome', None, ('', None), W4 + [844]),
  ('first_run', ('', None), ('', None), W4),
  ('scale_major', ('?show=scale&pos=1&key=G', None), ('?show=scale&pos=1&key=G', None), W4),
  ('scale_minor_e', None, ('?key=A&mode=minor&pos=4', None), W4),
  ('scale_picked', None, ('?key=A&mode=minor&pos=4&focus=0.3.7&labels=name', None), W4),
  ('scale_long', None, ('?key=Bb&show=scale&scale=dimhw&pos=2', None), W4),
  ('positions', ('?show=scale&pos=1&list=pos&view=cards', 'tolist'), ('?show=scale&pos=1', 'tolist'), W4),
  ('runs', ('?key=G&path=4-10-123', 'tolist'), ('?key=G&path=4-10-123', 'tolist'), W4),
  ('runs_filter', None, ('?key=G&list=runs&oct=2&pstr=5-6&pspan=5', 'lfilter'), W4),
  ('chord_voicing', ('?p=chord&cv=voicing', None), ('?p=chord&cv=voicing', None), W4),
  ('voicing_cards', ('?p=chord&croot=G&cmode=minor&chord=any', 'tolist'), ('?p=chord&croot=G&cmode=minor&chord=any', 'tolist'), W4),
  ('voicing_long', None, ('?p=chord&croot=Gs&q=madd11&chord=any&labels=name', None), W4),
  ('arpeggio', ('?p=chord&cv=all&chord=any&croot=G&q=dom7&pos=4', None), ('?p=chord&cv=all&chord=any&croot=G&q=dom7&pos=4', None), W4),
  ('finder_empty', ('?p=identify', None), ('?p=identify', None), W4),
  ('finder_am_c', ('?p=identify&ishape=x.3.2.2.1.0', None), ('?p=identify&ishape=x.3.2.2.1.0', None), W4),
  ('finder_c9', ('?p=identify&ishape=x.3.2.3.3.x', None), ('?p=identify&ishape=x.3.2.3.3.x', None), W4),
  ('finder_gbd', None, ('?p=identify&ishape=x.x.x.7.8.7', 'bassed'), W4),
  ('finder_added', None, ('?p=identify&ishape=3.2.1.0.1.2', None), W4),
  ('harmony', ('?p=harmony&key=G', None), ('?p=harmony&key=G', None), W4),
  ('harmony_fold', None, ('?p=harmony&key=A&mode=minor&chords=7', 'fold'), W4),
  ('harmony_long', ('?p=harmony&key=Db&mode=minor&chords=7&minor=harmonic&deg=3', None), ('?p=harmony&key=Db&mode=minor&chords=7&minor=harmonic&deg=3', None), [360, 390]),
  ('menu', None, ('', 'menu'), W4),
  ('settings', ('', 'csettings'), ('', 'csettings'), W4),
  ('help_open', ('', 'chelpall'), ('', 'chelpall'), W4),
  ('landscape', ('?show=scale&pos=1', None), ('?show=scale&pos=1', None), [844]),
]
MEASURE = r"""() => {
 const W = innerWidth, H = innerHeight;
 const vis = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' };
 const R = e => { if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.x), Math.round(r.y + scrollY), Math.round(r.width), Math.round(r.height)] };
 const sheetOpen = document.querySelector('.sheet, #settings, [data-saved]');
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
 let frets = null;
 if (neck) { const cs = [...neck.querySelectorAll('[data-fret]')].map(c => [+c.dataset.fret, c.getBoundingClientRect().width]).filter(([f]) => f >= 1 && f <= 12);
   if (cs.length) { const w = cs.map(([, x]) => x); frets = { n: w.length, mean: +(w.reduce((a, b) => a + b, 0) / w.length).toFixed(1), min: +Math.min(...w).toFixed(1), max: +Math.max(...w).toFixed(1) } } }
 const tiles = neck ? [...neck.querySelectorAll('.tile')].filter(vis) : [];
 const tw = [...new Set(tiles.map(t => Math.round(t.getBoundingClientRect().width)))].sort((a, b) => a - b);
 const tf = [...new Set(tiles.map(t => getComputedStyle(t).fontSize + '/' + getComputedStyle(t).fontWeight))];
 const tabs = [...document.querySelectorAll('.xtabs .seg, nav [role=tab]')].filter(vis).map(e => ({ t: e.textContent, w: Math.round(e.getBoundingClientRect().width), cut: e.scrollWidth > e.clientWidth + 0.5 }));
 const bw = [...document.querySelectorAll('.boardwrap')].find(vis);
 // Labels that wrap or are cut: one-line controls and captions with a second line or text wider than the box; a clamped readout
 // line cut short; anything inside an open sheet or menu included.
 const ONE = '.seg,.btn,.sel,.tog,.ptabs button,.hmitem,.cap,.rd-m,.rd-d,.stepval,.atag,.tag,.badge,.chip,.ptile,.pchip,.pwin,.lfbtn,.tab,.hname,.prow,.psort,.lhead,.ctitle,.iname-big,.svname,.fnum,.slab:not(:has(.sl)),.sln,.sll,.numeral,.mstatus,.vtone,.hhd,.tourh h2,.iname .text-xs,.ibass b,.fold>summary,.hlt,.hlr,.hlb';
 // Lines: the text nodes' own line boxes (icons, swatches and screen-reader-only text left out), tops 4 px apart or more.
 const lines = e => { const tops = []; const tw = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
   for (let n = tw.nextNode(); n; n = tw.nextNode()) { if (!n.textContent.trim() || n.parentElement.closest('.ttl2,.sr,.sr-only')) continue;
     const rg = document.createRange(); rg.selectNodeContents(n); for (const q of rg.getClientRects()) if (q.width > 0.5) tops.push(q.top) }
   tops.sort((a, b) => a - b); let k = tops.length ? 1 : 0; for (let i = 1; i < tops.length; i++) if (tops[i] - tops[i - 1] >= 4) k++; return k };
 const issues = [];
 for (const e of document.querySelectorAll(ONE)) {
   if (!vis(e) || !e.textContent.trim()) continue;
   if (e.closest('.ptable td') && !e.matches('.prow')) continue;
   const t = [...e.childNodes].map(n => (n.nodeType === 3 || !n.closest || !n.matches('.ttl2,.sr,.sr-only')) ? n.textContent : '').join('').trim().replace(/\s+/g, ' ').slice(0, 40), r = e.getBoundingClientRect();
   const cut = e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== 'visible';
   const n = lines(e);
   if (cut) issues.push({ kind: 'cut', cls: e.className.toString().split(' ')[0], t, w: Math.round(r.width), need: e.scrollWidth });
   else if (n > 1 && !e.matches('.mstatus,.lhead,.ptile,.pchip')) issues.push({ kind: 'wraps', cls: e.className.toString().split(' ')[0], t, w: Math.round(r.width), lines: n });
 }
 for (const e of document.querySelectorAll('.rd-s')) if (vis(e) && e.scrollHeight > e.clientHeight + 1) issues.push({ kind: 'clamped', cls: 'rd-s', t: e.textContent.trim().slice(0, 60), w: Math.round(e.getBoundingClientRect().width) });
 return { w: W, h: H, scrollY: Math.round(scrollY), url: location.search, ruler: [...document.querySelectorAll('.neck [data-ruler]')].map(e => e.dataset.ruler + (e.dataset.on ? '*' : '')).join(' '), boardTop: bw ? Math.round(bw.getBoundingClientRect().top) : null, neckTop: nr ? Math.round(nr.top + scrollY) : null, neckW: neck ? neck.clientWidth : null,
   neckScroll: neck ? neck.scrollWidth > neck.clientWidth + 1 : null, pct: nr ? Math.round((nr.top + scrollY) / H * 1000) / 10 : null,
   pinned: !!(bw && bw.dataset && bw.dataset.stick !== undefined), block: R(bw),
   rdxPinned: !!document.querySelector('.rdx[data-stick]'), compact: !!document.querySelector('.view[data-compact]'), list: (document.querySelector('.view') || {dataset: {}}).dataset.list || null,
   boardTopView: bw ? Math.round(bw.getBoundingClientRect().top) : null, rdx: R(document.querySelector('.rdx')),
   above: nr ? inView.filter(({ r }) => r.bottom <= nr.top + 0.5).length : null, inView: inView.length, controls: ctr.length,
   under44: small.length, under44list: small.slice(0, 40), under44list_rows: smallList, frets, tiles: tw, tileFont: tf, tabs,
   head: R(document.querySelector('.head, header.head')), tabsBox: R(document.querySelector('.xtabs, nav')), readout: R(document.querySelector('.readout')),
   pane: R(document.querySelector('.pane')), chart: R(document.querySelector('#modes-title')), ptabs: [...document.querySelectorAll('.ptabs [role=tab]')].filter(vis).map(e => e.textContent).join(' · '), lookup: (document.querySelector('[data-lookup]') || {}).textContent || null, sheet: R(sheetOpen), docH: document.documentElement.scrollHeight, overflowX: document.documentElement.scrollWidth > W + 1,
   labels: issues,
   fonts: [...new Set([...document.querySelectorAll('.seg,.btn,.sel,.cap,.rd-m,.hname,h1')].filter(vis).map(e => getComputedStyle(e).fontFamily.split(',')[0] + ' ' + getComputedStyle(e).fontSize + '/' + getComputedStyle(e).fontWeight))].slice(0, 12) } }"""
TABFIT = r"""() => { const c = document.createElement('canvas').getContext('2d'); const out = {};
 for (const [px, labels] of [[16, ['Scale', 'Chord', 'Identify', 'Modes']], [16, ['Scale', 'Chord', 'Chord finder', 'Harmony']]]) {
   c.font = `600 ${px}px "Fira Sans Condensed"`; out[px + ':' + labels.join('|')] = labels.map(l => +c.measureText(l).width.toFixed(1)) }
 const t = document.querySelector('.xtabs'); return { widths: out, tabsInner: t ? t.clientWidth : null } }"""
def serve(d, port):
    return subprocess.Popen(['python3', '-m', 'http.server', str(port), '-d', d], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
srv = [serve(NEW, 8832), serve(BASE, 8831)]
time.sleep(1)
out, errors = {}, {}
def act(pg, a):
    if a == 'tapC':
        for t in ['4-3', '3-2', '1-1', '2-0', '0-0']: pg.click(f'[data-tap="{t}"]'); pg.wait_for_timeout(120)
    elif a == 'run': pg.click('button[aria-label="Next row"]')
    elif a == 'pane2' and pg.locator('[data-ptab="2"]').is_visible(): pg.click('[data-ptab="2"]')
    elif a == 'filter': pg.click('button[aria-controls="bar-more"]')
    elif a == 'cfilter':
        if pg.locator('[data-ptab="2"]').is_visible(): pg.click('[data-ptab="2"]')
        pg.click('[data-filterbtn]')
    elif a == 'settings': pg.click('button[aria-label=Settings]')
    elif a == 'csettings': pg.click('[data-settings]')
    elif a == 'saved': pg.click('[data-savedbtn]')
    elif a == 'csaved': pg.click('[data-more]'); pg.wait_for_timeout(150); pg.click('[data-mi="saved"]')
    elif a == 'menu': pg.click('[data-more]')
    elif a == 'lfilter': pg.click('[data-lfilter]')
    elif a == 'bassed': pg.click('[data-bassed] summary')
    elif a == 'fold': pg.click('[data-fold] summary'); pg.evaluate("() => window.scrollTo(0, 400)")
    elif a and a.startswith('tour'):
        pg.click('[data-tourstart]')
        for _ in range(int(a[4:]) - 1): pg.wait_for_timeout(250); pg.click('[data-tournext]')
    elif a == 'pane2foot':
        if pg.locator('[data-ptab="2"]').is_visible(): pg.click('[data-ptab="2"]')
        pg.evaluate("() => { const l = document.querySelector('.bar[data-pane2]'); window.scrollTo(0, l.getBoundingClientRect().bottom + scrollY - innerHeight + 20) }")
    elif a == 'rowlast': pg.evaluate("() => [...document.querySelectorAll('[data-row]')].pop().click()"); pg.wait_for_timeout(600)
    elif a == 'foot': pg.evaluate("() => { const l = document.querySelector('.plist'); window.scrollTo(0, l.getBoundingClientRect().bottom + scrollY - innerHeight + 40) }")
    elif a == 'tolist': pg.evaluate("() => { const l = document.querySelector('.plist'); window.scrollTo(0, l.getBoundingClientRect().top + scrollY - 420) }")
    elif a in ('scroll', 'runscroll'):
        if a == 'runscroll': pg.click('button[aria-label="Next row"]'); pg.wait_for_timeout(300); pg.click('button[aria-label="Next row"]'); pg.wait_for_timeout(300)
        pg.mouse.wheel(0, 900); pg.wait_for_timeout(500)
    elif a == 'cardtap':
        pg.evaluate("() => { const c = document.querySelectorAll('.acard')[5]; c.scrollIntoView({block: 'center'}) }"); pg.wait_for_timeout(300)
        pg.evaluate("() => document.querySelectorAll('.acard')[5].querySelector('.acard-hit').click()"); pg.wait_for_timeout(700)
    elif a == 'help': pg.get_by_role('button', name='Help', exact=True).first.click()
    elif a == 'chelp': pg.click('[data-more]'); pg.wait_for_timeout(150); pg.click('[data-mi="help"]')
    elif a == 'chelpall': pg.click('[data-more]'); pg.wait_for_timeout(150); pg.click('[data-mi="help"]'); pg.wait_for_timeout(200); pg.evaluate("() => document.querySelectorAll('details.hsec').forEach(d => d.open = true)")
    if a: pg.wait_for_timeout(450)
    if a in ('filter', 'settings', 'saved', 'help', 'chelp', 'chelpall'): pg.evaluate('window.scrollTo(0, 0)'); pg.wait_for_timeout(200)
VIEWPORT = ('csettings', 'fold', 'tour1', 'tour4', 'pane2foot', 'rowlast', 'foot', 'scroll', 'runscroll', 'cardtap', 'tolist', 'lfilter', 'cfilter', 'menu')
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for fid, before, after, widths in G:
            if ONLY and fid not in ONLY: continue
            for w in widths:
                h, dsf, touch = SIZE[w]
                runs = ([('before', 8831) + before] if before else []) + [('after', 8832) + after]
                for theme in ('light', 'dark'):
                    for ver, port, q, a in runs:
                        ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=dsf, is_mobile=touch, has_touch=touch)
                        ctx.add_init_script(f"localStorage.setItem('ft:theme','{theme}');" + ("" if fid.startswith('intro_') else "localStorage.setItem('ft:welcome','1');"))
                        pg = ctx.new_page(); errs = []
                        pg.on('pageerror', lambda e: errs.append(str(e)))
                        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
                        pg.goto(f'http://localhost:{port}/{q}')
                        pg.wait_for_timeout(700); pg.evaluate('document.fonts.ready')
                        try: act(pg, a)
                        except Exception as ex: errs.append('act: ' + str(ex)[:120])
                        pg.wait_for_timeout(250)
                        m = pg.evaluate(MEASURE)
                        if w in (360, 390, 599) and fid == 'scale_first': m['tabfit'] = pg.evaluate(TABFIT)
                        key = f'{fid}__{w}__{theme}__{ver}'
                        sheetish = a in VIEWPORT or w == 844
                        hgt = h if sheetish else int(min(m['docH'], h * 1.6))
                        if sheetish: pg.screenshot(path=f'{OUT}/{key}.png')
                        else: pg.screenshot(path=f'{OUT}/{key}.png', clip={'x': 0, 'y': 0, 'width': w, 'height': hgt}, full_page=True)
                        m['shotH'] = hgt; out[key] = m
                        if errs: errors[key] = [e for e in errs if 'accounts.google' not in e][:5]
                        ctx.close()
        b.close()
finally:
    for s in srv: s.terminate()
prev = {}
mp = f'{OUT}/measures.json'
if ONLY and os.path.exists(mp): prev = json.load(open(mp)).get('frames', {})
prev.update(out)
errors = {k: v for k, v in errors.items() if v}
json.dump({'frames': prev, 'errors': errors}, open(mp, 'w'), indent=1, ensure_ascii=False)
print(len(out), 'shots,', len(errors), 'with errors', list(errors.items())[:3])
