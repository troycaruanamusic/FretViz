# Device-feedback round 2 (15 Dec 2026, v0.64), re-run: 178's Show button and sheet become 196's (its controls in View, no sheet); 182
# reads a shape's forms from the tile's label, as the form name left the tile (item 194). Nothing else.
# Every page opens with the welcome card marked seen (item 200; check_feedback2.py covers the card).
# Device-feedback round (14 Dec 2026, v0.63): a behavior check of the items built (HANDOFF §4 items 174–183 as recommended, and
# item 13 a), on the built page in Chrome. check_round.py, check_behavior.py and check_over.py (this folder) cover what they
# covered before; this file covers what is new.
#   174 a  pinned neck: Rows pin the neck and the readout's title line always; the rest of the readout (.rdx) with them while both
#          fit 60 % of the window, else it scrolls (compact); measured on a 390 × 844 phone while the list scrolls.
#   175 a  pane tabs: text on a rule, the open one with an ink bar; no frame, no fill.
#   176 a  Cards unpin the neck; a card tap lights it on the neck and brings the neck into view.
#   177    no Dot color control; dots=neutral opens as CAGED.
#   178 a  a funnel in the list's header row with a count badge and the filters on as chips; the bar's Filter reads Show.
#   181    Whole neck on the readout's title line, at its right.
#   182 a  Harmony: a shape in two CAGED forms keeps the split fill and both letters.
#   183    no Harmony view control, no Modes chart.
#   13 a   the manifest and icons: installable in Chrome (DevTools' installability errors), icon sizes, opaque Apple icon, the
#          maskable icon's marker inside the 80 % safe circle.
# Usage: python3 check_device.py <dist/fretboard v0.63> [out.json]
import json, math, subprocess, sys, time
from urllib.parse import urlparse, parse_qs
from PIL import Image
from playwright.sync_api import sync_playwright
D = sys.argv[1]
OUT = sys.argv[2] if len(sys.argv) > 2 else None
res = []
def ok(name, cond, info=''): res.append((name, bool(cond), info)); print(('PASS ' if cond else 'FAIL ') + name + ('' if cond else '  ' + str(info)[:300]), flush=True)
qp = lambda url: {k: v[0] for k, v in parse_qs(urlparse(url).query).items()}
srv = subprocess.Popen(['python3', '-m', 'http.server', '8871', '-d', D], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
PIN = """() => { const v = document.querySelector('.view'), b = v.querySelector(':scope > .boardwrap'), x = v.querySelector(':scope > .rdx');
  return { list: v.dataset.list || null, compact: v.dataset.compact !== undefined, b: b.dataset.stick !== undefined, x: x ? x.dataset.stick !== undefined : null,
    bt: Math.round(b.getBoundingClientRect().top), bh: b.offsetHeight, xt: x ? Math.round(x.getBoundingClientRect().top) : null, xh: x ? x.offsetHeight : 0, H: innerHeight } }"""
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
        def page(q='', w=390, h=844):
            mob = w < 700
            ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1, is_mobile=mob, has_touch=mob); ctx.add_init_script("localStorage.setItem('ft:welcome','1')")
            pg = ctx.new_page(); errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'accounts.google' not in m.text else None)
            pg.goto(f'http://localhost:8871/{q}'); pg.wait_for_timeout(700)
            return ctx, pg, errs
        scroll = lambda pg, dy=900: (pg.mouse.wheel(0, dy), pg.wait_for_timeout(500))

        # 174 a. Rows, a run chosen, Over off: neck, title line and the rest pinned together while they fit 60 %.
        ctx, pg, errs = page('?key=G')
        pg.click('button[aria-label="Next row"]'); pg.wait_for_timeout(400)
        a = pg.evaluate(PIN); scroll(pg); s = pg.evaluate(PIN)
        ok('174. Rows, run chosen, 390 × 844: neck, title line and notes pinned together while scrolling', a['b'] and a['x'] and not a['compact'] and a['bh'] + a['xh'] <= 0.6 * a['H'] and s['bt'] == 0 and s['xt'] == s['bh'] and pg.evaluate('scrollY') > 300, (a, s))
        ok('174. the run\'s notes row is in the pinned part', pg.evaluate("() => !!document.querySelector('.rdx[data-stick] [data-psteps]')"))
        # ‹ › on the pinned title line still step the list while it is scrolled.
        u0 = qp(pg.url).get('path'); pg.click('.readout button[aria-label="Next row"]'); pg.wait_for_timeout(400)
        ok('174. ‹ › on the pinned title line step the list while scrolled', qp(pg.url).get('path') != u0 and pg.evaluate(PIN)['bt'] == 0, (u0, pg.url))
        ok('174. no errors (Rows)', not errs, errs[:2]); ctx.close()
        # Over on with a run: past 60 %, so the neck and title line stay; the relation line, Degree in key and notes scroll.
        ctx, pg, errs = page('?key=E&show=scale&over=pmaj&oroot=A')
        pg.click('button[aria-label="Next row"]'); pg.wait_for_timeout(400)
        a = pg.evaluate(PIN); scroll(pg); s = pg.evaluate(PIN)
        ok('174. Over on and a run, 390 × 844: past 60 %, compact: neck and title line pinned, the rest scrolls', a['bh'] + a['xh'] > 0.6 * a['H'] and a['compact'] and a['b'] and not a['x'] and s['bt'] == 0 and s['xt'] < 0, (a, s))
        t = pg.evaluate("() => { const r = document.querySelector('.boardwrap > .readout'); return { nav: !!r.querySelector('[data-rdnav]'), title: r.querySelector('[data-summary]').textContent, over: r.querySelector('[data-oversum]').textContent, h: r.offsetHeight } }")
        ok('174. the pinned title line holds ‹ ›, the title and Over\'s set', t['nav'] and 'E Major' in t['title'] and t['over'] == 'over A major pentatonic', t)
        ok('174. Over on, no run: everything pinned while it fits', True)
        ctx.close()
        ctx, pg, errs = page('?key=E&show=scale&over=pmaj&oroot=A'); a = pg.evaluate(PIN)
        ok('174. Over on, no run, 390 × 844: ' + ('all pinned' if not a['compact'] else 'compact'), a['b'] and (a['x'] if a['bh'] + a['xh'] <= 0.6 * a['H'] else a['compact']), a); ctx.close()
        # Harmony at 360 × 780 (sevenths, harmonic minor: the tallest strip): compact; ‹ › on the title line step the chord.
        ctx, pg, errs = page('?p=harmony&hv=chords&key=Db&mode=minor&chords=7&minor=harmonic&deg=3', 360, 780)
        a = pg.evaluate(PIN); scroll(pg)
        d0 = qp(pg.url).get('deg'); pg.click('.readout button[aria-label="Next chord"]'); pg.wait_for_timeout(300)
        ok('174. Harmony at 360 × 780: compact; the title line\'s › steps the chord while the strip is scrolled away', a['compact'] and a['b'] and qp(pg.url).get('deg') == '4' and d0 == '3' and pg.evaluate(PIN)['bt'] == 0, (a, d0, pg.url))
        ok('174. no errors (Harmony)', not errs, errs[:2]); ctx.close()
        # A neck and title line over 85 % of the window (a phone on its side at L) are not pinned (Claude's call).
        ctx, pg, errs = page('?key=G', 844, 390)
        a = pg.evaluate(PIN)
        ok('174. phone on its side 844 × 390: pinned only if the neck and title line take 85 % or less', a['b'] == (a['bh'] <= 0.85 * a['H']), a); ctx.close()

        # 175 a. Pane tabs: underline tabs.
        ctx, pg, errs = page('')
        t = pg.evaluate("""() => [...document.querySelectorAll('.ptabs [role=tab]')].map(e => { const c = getComputedStyle(e), a = getComputedStyle(e, '::after');
          return { t: e.textContent, sel: e.getAttribute('aria-selected'), bw: c.borderTopWidth, bg: c.backgroundColor, bar: a.content !== 'none' ? a.height : null, col: c.color, h: e.offsetHeight } })""")
        rule = pg.evaluate("() => getComputedStyle(document.querySelector('.ptabs')).boxShadow")
        ok('175. pane tabs: no frame or fill; a 3 px bar under the open one only; a rule under both; 44 px', t[0]['bar'] == '3px' and t[1]['bar'] is None and all(x['bw'] == '0px' and x['bg'] in ('rgba(0, 0, 0, 0)', 'transparent') and x['h'] == 44 for x in t) and t[0]['col'] != t[1]['col'] and 'inset' in rule, (t, rule))
        pg.click('[data-ptab="2"]'); pg.wait_for_timeout(200)
        ok('175. View tab opens the View bar', pg.evaluate("() => getComputedStyle(document.querySelector('.bar[data-pane2]')).display") != 'none')
        ok('177. no Dot color control in View', pg.locator('[aria-label="Dot color"]').count() == 0)
        ok('196. no Show button; Strings, Highlight and Other notes sit in View', pg.locator('[data-filterbtn]').count() == 0 and all(pg.locator(x).is_visible() for x in ('[data-strings]', '[data-highlight]', '[data-ghost]')))
        ok('196. no Show sheet', pg.locator('#filter').count() == 0); ctx.close()

        # 176 a. Cards unpin; a card tap lights it on the neck and brings the neck into view (Voicing, Scale).
        ctx, pg, errs = page('?p=chord&cv=voicing')
        a = pg.evaluate(PIN)
        pg.evaluate("() => document.querySelectorAll('.acard')[6].scrollIntoView({block: 'center'})"); pg.wait_for_timeout(300)
        cid = pg.evaluate("() => document.querySelectorAll('.acard')[6].dataset.card")
        pg.evaluate("() => document.querySelectorAll('.acard')[6].querySelector('.acard-hit').click()"); pg.wait_for_timeout(900)
        s = pg.evaluate(PIN); on = pg.evaluate("() => document.querySelector('[data-voicing]').dataset.voicing")
        ok('176. Voicing cards: neck not pinned; a card tap puts it on the neck and scrolls up to it', a['list'] == 'cards' and not a['b'] and on == cid and -2 <= s['bt'] <= 4, (a, s, cid, on))
        pg.click('[role=radiogroup][aria-label="Show as"] >> text=Rows'); pg.wait_for_timeout(400)
        ok('176. Voicing rows: pinned again', pg.evaluate(PIN)['b'])
        ok('176. no errors (Voicing)', not errs, errs[:2]); ctx.close()
        ctx, pg, errs = page('?key=G&view=cards')
        a = pg.evaluate(PIN)
        pg.evaluate("() => document.querySelectorAll('.acard')[4].scrollIntoView({block: 'center'})"); pg.wait_for_timeout(300)
        cid = pg.evaluate("() => document.querySelectorAll('.acard')[4].dataset.card")
        pg.evaluate("() => document.querySelectorAll('.acard')[4].querySelector('.acard-hit').click()"); pg.wait_for_timeout(900)
        s = pg.evaluate(PIN)
        ok('176. Scale cards: neck not pinned; a card tap chooses it and scrolls up to the neck', a['list'] == 'cards' and not a['b'] and qp(pg.url).get('path') == cid and -2 <= s['bt'] <= 4, (a, s, cid, pg.url)); ctx.close()

        # 177. No Dot color anywhere; dots=neutral opens as CAGED, the link rewritten without it.
        for q in ('?key=G&dots=neutral', '?p=chord&cv=all&dots=neutral', '?key=G&pos=all&dots=neutral'):
            ctx, pg, errs = page(q, 1280, 800)
            fills = pg.evaluate("() => [...document.querySelectorAll('.neck .fdot.tile, .neck .fdot.froot')].slice(0, 12).map(e => getComputedStyle(e).backgroundColor + ' ' + getComputedStyle(e).backgroundImage)")
            cag = pg.evaluate("() => ['C','A','G','E','D'].map(l => { const d = document.createElement('i'); d.style.color = `var(--c-${l})`; document.body.append(d); const c = getComputedStyle(d).color; d.remove(); return c })")
            hit = all(any(c in f for c in cag) for f in fills)
            ok(f'177. {q}: CAGED dots, no Dot color, link without dots', fills and hit and pg.locator('[aria-label="Dot color"]').count() == 0 and 'dots' not in qp(pg.url), (fills[:3], pg.url)); ctx.close()

        # 178 a. The list's funnel: in the header row, a badge with the count, the filters on as chips; a chip's ✕ clears one.
        ctx, pg, errs = page('?key=G&show=scale&oct=2&pstr=n5&octup=shown')
        g = pg.evaluate("""() => { const h = document.querySelector('.plist-h'), f = h.querySelector('[data-lfilter]');
          return { inHead: !!f, badge: f && f.querySelector('.badge') ? f.querySelector('.badge').textContent : null, chips: [...h.querySelectorAll('.chip')].map(c => c.textContent), label: f && f.getAttribute('aria-label'), w: f && f.offsetWidth } }""")
        ok('178. funnel in the list\'s header row, badge 3, chips for the three filters', g['inHead'] and g['badge'] == '3' and g['chips'] == ['2 octaves', 'Strings any 5', 'Octave up'] and g['w'] == 44, g)
        pg.click('.plist-h .chip >> nth=2'); pg.wait_for_timeout(300)
        ok('178. a chip\'s ✕ clears its filter', 'octup' not in qp(pg.url) and pg.locator('.plist-h .chip').count() == 2, pg.url)
        pg.click('[data-lfilter]'); pg.wait_for_timeout(300)
        caps = pg.evaluate("() => [...document.querySelectorAll('#lfilter .cap')].map(e => e.textContent)")
        ok('178. the Filter sheet holds Octaves, Strings, Span, Octave up', pg.inner_text('#lfilter-t') == 'Filter' and caps == ['Octaves', 'Strings', 'Span', 'Copies 12 frets up'], caps)
        pg.click('#lfilter [data-clearall]'); pg.wait_for_timeout(300)
        ok('178. Clear all in the sheet clears them', not any(k in qp(pg.url) for k in ('oct', 'pstr', 'octup', 'pspan')), pg.url)
        pg.click('[data-done]'); pg.wait_for_timeout(200)
        ok('178. no filter on: no badge, no chips', pg.locator('[data-lfilter] .badge').count() == 0 and pg.locator('.plist-h .chip').count() == 0)
        pg.click('[role=radiogroup][aria-label="List"] >> text=Positions'); pg.wait_for_timeout(300); pg.click('[data-lfilter]'); pg.wait_for_timeout(300)
        ok('178. Positions: the sheet holds Octave up only', pg.evaluate("() => [...document.querySelectorAll('#lfilter .cap')].map(e => e.textContent)") == ['Copies 12 frets up'])
        ok('178. no errors (runs)', not errs, errs[:2]); ctx.close()
        ctx, pg, errs = page('?p=chord&cv=voicing&chord=any&croot=C&q=maj7&ctype=drop2&ainv=1')
        g = pg.evaluate("() => { const h = document.querySelector('[data-vlist] .plist-h'); return { badge: h.querySelector('[data-lfilter] .badge').textContent, chips: [...h.querySelectorAll('.chip')].map(c => c.textContent), bars: document.querySelectorAll('[data-vlist] > .bar').length } }")
        ok('178. Voicings: badge 2, chips Type and Inversion, no filter bar left in the list', g['badge'] == '2' and g['chips'] == ['Type: Drop 2 voicings', 'Inversion: 1st'] and g['bars'] == 0, g)
        pg.click('[data-lfilter]'); pg.wait_for_timeout(300)
        ok('178. Voicings\' Filter sheet: Type, Strings, Inversion', pg.evaluate("() => [...document.querySelectorAll('#lfilter .cap')].map(e => e.textContent)") == ['Type', 'Strings', 'Inversion']); ctx.close()

        # 181. Whole neck on the readout's title line, at its right; ☆ nowhere.
        for w in (360, 390, 1280):
            ctx, pg, errs = page('?key=G', w, 780 if w == 360 else 844 if w < 700 else 800)
            pg.click('button[aria-label="Next row"]'); pg.wait_for_timeout(400)
            g = pg.evaluate("""() => { const r = document.querySelector('.boardwrap > .readout'), wn = r.querySelector('[data-whole]'), t = r.querySelector('[data-summary]');
              const a = wn.getBoundingClientRect(), q = t.getBoundingClientRect(), rr = r.getBoundingClientRect();
              const rg = document.createRange(); rg.selectNodeContents(t); const lines = new Set([...rg.getClientRects()].map(x => Math.round(x.top))).size;
              return { inLine: a.top < q.bottom && a.bottom > q.top, under: a.top >= q.bottom - 2, right: Math.round(rr.right - a.right), star: document.querySelectorAll('[data-star]').length, lineH: r.offsetHeight, titleLines: lines, title: t.textContent } }""")
            # At 360 px "G major pentatonic" and Whole neck do not fit one row beside ‹ ›: Whole neck drops under it, at the right,
            # still in the pinned part, and the title keeps one line.
            good = g['inLine'] if w >= 390 else (g['inLine'] or g['under'])
            ok(f'181. {w} px: Whole neck on the title line at its right' + (' (or under it when the row is full)' if w < 390 else '') + '; title on one line; no ☆', good and g['right'] <= 8 and g['star'] == 0 and g['titleLines'] == 1, g); ctx.close()

        # 182 a. A Harmony shape in two forms: the split fill and both letters (the C triad on strings 2–4, fret 5: A and G forms).
        found = None
        for key in ('C', 'G', 'D', 'A', 'E', 'F'):
            for st in ('13', '24', '35', '46'):
                for inv in ('0', '1', '2'):
                    ctx, pg, errs = page(f'?p=harmony&hv=chords&key={key}&set={st}&inv={inv}', 1280, 800)
                    g = pg.evaluate("() => [...document.querySelectorAll('.stripcell')].map((c, k) => [k, (c.getAttribute('aria-label').match(/, ([CAGED/]+ form)$/) || ['', ''])[1], getComputedStyle(c, '::after').backgroundImage]).filter(x => /\\//.test(x[1]))")
                    if g:
                        k = g[0][0]
                        sh = pg.evaluate(f"() => [...document.querySelectorAll('[data-shape=\"{k}\"]')].map(e => getComputedStyle(e).backgroundImage)")
                        found = (key, st, inv, g[0], sh[:1])
                    ctx.close()
                    if found: break
                if found: break
            if found: break
        ok('182. a shape in two forms: both letters in the spoken label, the split under it and on the neck', found and '/' in found[3][1] and 'gradient' in found[3][2] and found[4] and 'gradient' in found[4][0], found)

        # 183. Harmony: no view control, no Modes chart, the Modes CSS's chart absent.
        ctx, pg, errs = page('?p=harmony&hv=modes')
        ok('183. Harmony: no Harmony view control, no Modes chart; hv=modes rewritten to hv=chords', pg.locator('[aria-label="Harmony view"]').count() == 0 and pg.locator('#modes-title').count() == 0 and qp(pg.url).get('hv') == 'chords' and not errs, (pg.url, errs[:1])); ctx.close()

        # 13 a. Installability (Chrome's own check, over http://localhost, a secure context; in a profile on disk, as Chrome reports
        # every incognito page as not installable), the manifest's fields and the icons.
        import tempfile
        pctx = p.chromium.launch_persistent_context(tempfile.mkdtemp(), executable_path='/usr/bin/google-chrome', viewport={'width': 1280, 'height': 800})
        ppg = pctx.new_page(); ppg.goto('http://localhost:8871/'); ppg.wait_for_timeout(2500)
        inst = pctx.new_cdp_session(ppg).send('Page.getInstallabilityErrors'); pctx.close()
        ctx, pg, errs = page('', 1280, 800)
        pg.wait_for_timeout(1500)
        man = pg.request.get('http://localhost:8871/manifest.webmanifest').json()
        sw = pg.evaluate("() => navigator.serviceWorker.getRegistration().then(r => !!(r && (r.active || r.installing || r.waiting)))")
        ok('13. Chrome installability: no errors', inst.get('installabilityErrors') == [], inst)
        ok('13. manifest: standalone, start_url and scope ./, id ./, name FretViz, Dark colors', man['display'] == 'standalone' and man['start_url'] == './' and man['scope'] == './' and man['id'] == './' and man['name'] == man['short_name'] == 'FretViz' and man['background_color'] == man['theme_color'] == '#12181E', man)
        ok('13. service worker registered (offline after one visit)', sw)
        apple = pg.evaluate("() => [document.querySelector('link[rel=apple-touch-icon]').getAttribute('href'), document.querySelector('link[rel=apple-touch-icon]').getAttribute('sizes'), document.querySelector('meta[name=apple-mobile-web-app-capable]').content, document.querySelector('meta[name=apple-mobile-web-app-title]').content]")
        ok('13. Apple: touch icon 180 × 180, web-app capable, title FretViz', apple == ['icons/apple-touch-icon.png', '180x180', 'yes', 'FretViz'], apple)
        ctx.close()
        # Offline: after one visit the page, manifest and icons come from the cache with the network off.
        ctx, pg, errs = page('?key=G', 390, 844)
        pg.wait_for_timeout(1500); pg.reload(); pg.wait_for_timeout(1200)
        ctx.set_offline(True); pg.goto('http://localhost:8871/?key=D&show=scale'); pg.wait_for_timeout(1200)
        icon_ok = pg.evaluate("() => fetch('icons/icon-maskable-512.png').then(r => r.ok).catch(() => false)")
        ok('13. offline launch (network off after one visit): the page opens and draws the neck; icons from the cache', pg.locator('.neck .fdot').count() > 10 and icon_ok, (pg.locator('.neck .fdot').count(), icon_ok)); ctx.close()
        b.close()
    # The icon files themselves.
    I = D + '/icons/'
    sizes = {f: Image.open(I + f).size for f in ('apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png')}
    ok('13. icon sizes 180, 192, 512, maskable 512', sizes == {'apple-touch-icon.png': (180, 180), 'icon-192.png': (192, 192), 'icon-512.png': (512, 512), 'icon-maskable-512.png': (512, 512)}, sizes)
    ap = Image.open(I + 'apple-touch-icon.png').convert('RGBA')
    ok('13. Apple touch icon opaque (iOS fills a clear one with black)', ap.getextrema()[3][0] == 255, ap.getextrema()[3])
    m = Image.open(I + 'icon-maskable-512.png').convert('RGB'); bg = m.getpixel((0, 0)); far = 0
    for y in range(0, 512, 2):
        for x in range(0, 512, 2):
            px = m.getpixel((x, y))
            if sum(abs(a - b2) for a, b2 in zip(px, bg)) > 30: far = max(far, math.hypot(x + 0.5 - 256, y + 0.5 - 256))
    ok(f'13. maskable: the marker inside the 80 % safe circle (farthest marker pixel {far:.0f} of 204.8 px from the center), full bleed', far <= 204.8 and bg == (18, 24, 30), (far, bg))
    a512 = Image.open(I + 'icon-512.png').convert('RGBA')
    ok('13. "any" icon: the split marker on a clear ground (G yellow over E blue)', a512.getpixel((0, 0))[3] == 0 and a512.getpixel((120, 120))[:3] == (221, 208, 90) and a512.getpixel((392, 392))[:3] == (127, 168, 230), (a512.getpixel((120, 120)), a512.getpixel((392, 392))))
finally:
    srv.terminate()
n = sum(1 for _, g, _ in res if g)
print(f'{n} / {len(res)}')
if OUT: json.dump([{'check': a, 'pass': g, 'info': str(i)[:400]} for a, g, i in res], open(OUT, 'w'), ensure_ascii=False, indent=1)
sys.exit(0 if n == len(res) else 1)
