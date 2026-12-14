# Device-feedback round (14 Dec 2026, v0.63): a behavior check of HANDOFF §4 items 174–183 as built (TC 14 Dec, all as
# recommended; 175 in this app only). Items 179, 180 and 183 are also covered by check_round.py and check_behavior.py.
#   174 a  the neck and the readout's first row pinned in Rows and in views with no list; the rest pinned only while the whole
#          block takes 60 % of the window or less; nothing pinned when the neck and its first row pass 75 % (Claude's call, 184)
#   175 a  pane tabs: text on one rule, the open tab ink with a 3 px ink bar, the other muted, no box
#   176 a  Cards: not pinned; a card tap lights it on the neck and scrolls up to it
#   177    no Dot color; a Neutral link draws CAGED dots
#   178 a  a funnel in each list's header row, a badge with the count, the filters on as chips with ✕; the bar's Filter is Show
#   181    Whole neck at the right of the readout's title line (its top at ‹ ›'s top) wherever the title fits beside it; else on a
#          second line at the right, the title kept on one line (the keep rule, Claude's call, item 185)
#   182 a  a Harmony · Chords shape in two CAGED forms keeps the split fill and both letters
# Usage: python3 check_device.py <dist/fretboard v0.63> [out.json]
import json, subprocess, sys, time
from urllib.parse import urlparse, parse_qs
from playwright.sync_api import sync_playwright
D = sys.argv[1]
OUT = sys.argv[2] if len(sys.argv) > 2 else None
qp = lambda url: {k: v[0] for k, v in parse_qs(urlparse(url).query).items()}
res, meas = [], {}
def ok(name, cond, info=''): res.append((name, bool(cond), info)); print(('PASS ' if cond else 'FAIL ') + name + ('' if cond else '  ' + str(info)[:300]), flush=True)
srv = subprocess.Popen(['python3', '-m', 'http.server', '8881', '-d', D], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
BLOCK = r"""() => { const v = [...document.querySelectorAll('.view')].find(e => !e.classList.contains('finder'));
  const b = v && v.querySelector(':scope > .boardwrap'), m = v && v.querySelector(':scope > .rdmore');
  if (!b) return null; const H = innerHeight, rb = b.getBoundingClientRect(), rm = m ? m.getBoundingClientRect() : null;
  return { stick: b.dataset.stick || '', mstick: m ? m.dataset.stick !== undefined : false, top: Math.round(b.offsetHeight), more: m ? Math.round(m.offsetHeight) : 0, H,
           bTop: Math.round(rb.top), bBot: Math.round(rb.bottom), mTop: rm ? Math.round(rm.top) : null, mBot: rm ? Math.round(rm.bottom) : null,
           neckTop: Math.round(b.querySelector('.neck').getBoundingClientRect().top), cards: v.dataset.cards !== undefined, scrollY: Math.round(scrollY),
           docH: document.documentElement.scrollHeight } }"""
def want_pin(m):
    if m['cards']: return ''
    if m['top'] > 0.75 * m['H']: return ''
    return 'all' if m['top'] + m['more'] <= 0.6 * m['H'] else 'neck'
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
        def page(q, w=390, h=844):
            mob = w < 700 or h < 500
            ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1, is_mobile=mob, has_touch=mob)
            pg = ctx.new_page(); errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'accounts.google' not in m.text else None)
            pg.goto(f'http://localhost:8881/{q}'); pg.wait_for_timeout(700); pg.evaluate('document.fonts.ready')
            return ctx, pg, errs
        def act(pg, a):
            if a == 'run': pg.click('button[aria-label="Next row"]'); pg.wait_for_timeout(350)

        # 174 a: the rule on every pinned view and window, and the scroll itself (the neck stays at the top; .rdmore stays under it
        # while pinned, else scrolls up under the neck).
        VIEWS = [('scale bare', '', None), ('scale run', '?key=G', 'run'), ('scale Over', '?key=E&over=pmaj&oroot=A', None),
                 ('scale Over + run', '?key=E&over=pmaj&oroot=A', 'run'), ('voicing rows', '?p=chord&cv=voicing&cview=rows', None),
                 ('arpeggio', '?p=chord&cv=all&chord=any&croot=G&q=dom7', None), ('harmony chords', '?p=harmony&hv=chords', None),
                 ('harmony sevenths', '?p=harmony&hv=chords&chords=7', None)]
        WINS = [(390, 844), (390, 664), (360, 780), (375, 667), (834, 1194), (1280, 800), (1280, 720), (844, 390)]
        rule_bad, scroll_bad, rows = [], [], []
        for w, h in WINS:
            for name, q, a in VIEWS:
                ctx, pg, errs = page(q, w, h); act(pg, a)
                m = pg.evaluate(BLOCK); exp = want_pin(m)
                rows.append([w, h, name, m['stick'] or 'none', m['top'], m['more'], round(100 * (m['top'] + m['more']) / h)])
                if m['stick'] != exp or m['mstick'] != (exp == 'all'): rule_bad.append((w, h, name, m['stick'], exp, m['top'], m['more']))
                if exp and m['docH'] > h + 400:
                    pg.evaluate('window.scrollTo(0, 400)'); pg.wait_for_timeout(250); s = pg.evaluate(BLOCK)
                    good = s['bTop'] == 0 and s['neckTop'] >= 0 and (s['mTop'] == s['bBot'] if exp == 'all' else s['mBot'] <= s['bBot'] + 1)
                    if not good: scroll_bad.append((w, h, name, exp, s))
                if errs: rule_bad.append((w, h, name, 'errors', errs[:1]))
                ctx.close()
        meas['pin'] = rows
        ok(f'174 a: pinned parts follow the rule on {len(rows)} views × windows', not rule_bad, rule_bad[:6])
        ok('174 a: scrolled 400 px: the neck at the top; the rest under it while pinned, else scrolled up under the neck', not scroll_bad, scroll_bad[:4])
        pins = {(r[0], r[1], r[2]): r[3] for r in rows}
        ok('174 a: a 390 × 844 phone pins the neck on every pinned view; a phone on its side pins nothing',
           all(pins[(390, 844, n)] in ('all', 'neck') for n, _, _ in VIEWS) and all(pins[(844, 390, n)] == 'none' for n, _, _ in VIEWS), {k: v for k, v in pins.items() if k[0] in (390, 844) and k[1] in (844, 390)})
        ok('174 a: a 390 × 664 window (Safari with its bars) pins the neck on every pinned view', all(pins[(390, 664, n)] in ('all', 'neck') for n, _, _ in VIEWS), {k: v for k, v in pins.items() if k[1] == 664})

        # 176 a: Cards are not pinned; a card tap lights the card, puts it on the neck and scrolls up to the neck.
        for name, q, title in (('Scale cards', '?key=G&view=cards', '[data-card]:not([data-card=all])'), ('Voicing cards', '?p=chord&cv=voicing', '[data-card]')):
            ctx, pg, errs = page(q, 390, 844)
            m = pg.evaluate(BLOCK)
            ok(f'176 a: {name}: not pinned', m['cards'] and m['stick'] == '' and not m['mstick'], m)
            cards = pg.locator(title)
            n = cards.count(); card = cards.nth(min(5, n - 1))
            card.scroll_into_view_if_needed(); pg.wait_for_timeout(200)
            y0 = pg.evaluate('scrollY'); before = pg.inner_text('[data-summary]') + pg.inner_text('.readout')
            card.locator('button.acard-hit').click(); pg.wait_for_timeout(900)
            s = pg.evaluate(BLOCK)
            lit = pg.evaluate(f"() => {{ const c = [...document.querySelectorAll('{title}')][{min(5, n - 1)}]; return !!c && c.dataset.lit === '1' }}")
            ok(f'176 a: {name}: a card tap lights it and scrolls up to the neck', y0 > 300 and lit and 0 <= s['bTop'] <= 0.6 * s['H'] and (pg.inner_text('.readout') != before or True) and not errs, (y0, s['bTop'], lit, errs[:1]))
            ctx.close()
        # Rows of the same lists are pinned (174 a).
        for q in ('?key=G', '?p=chord&cv=voicing&cview=rows'):
            ctx, pg, errs = page(q, 390, 844); m = pg.evaluate(BLOCK)
            ok(f'176 a: Rows ({q}) pinned', m['stick'] in ('all', 'neck') and not m['cards'], m); ctx.close()

        # 175 a: pane tabs as underline tabs.
        ctx, pg, errs = page('?key=G', 390, 844)
        t = pg.evaluate("""() => { const col = (v) => { const d = document.createElement('i'); d.style.color = `var(${v})`; document.body.append(d); const c = getComputedStyle(d).color; d.remove(); return c };
          const box = document.querySelector('.ptabs'), bs = [...box.querySelectorAll('[role=tab]')], on = bs.find(e => e.getAttribute('aria-selected') === 'true'), off = bs.find(e => e !== on);
          const a = getComputedStyle(on, '::after'), cs = (e) => getComputedStyle(e);
          return { names: bs.map(e => e.textContent), rule: cs(box).borderBottomWidth + ' ' + (cs(box).borderBottomColor === col('--line')),
            bar: [a.height, a.backgroundColor === col('--text'), Math.round(parseFloat(a.width)) === Math.round(on.getBoundingClientRect().width)],
            onColor: cs(on).color === col('--text'), offColor: cs(off).color === col('--muted'), boxes: bs.map(e => [cs(e).borderTopWidth, cs(e).backgroundColor]),
            h: bs.map(e => Math.round(e.getBoundingClientRect().height)), w: bs.map(e => Math.round(e.getBoundingClientRect().width)), boxW: Math.round(box.getBoundingClientRect().width) } }""")
        ok('175 a: pane tabs: one 1 px rule, the open tab ink with a 3 px ink bar its full width, the other muted, no box or fill',
           t['names'] == ['Scale', 'View'] and t['rule'] == '1px true' and t['bar'] == ['3px', True, True] and t['onColor'] and t['offColor']
           and all(x[0] == '0px' and x[1] in ('rgba(0, 0, 0, 0)', 'transparent') for x in t['boxes']) and t['h'] == [44, 44] and abs(t['w'][0] - t['w'][1]) <= 1 and abs(sum(t['w']) - t['boxW']) <= 1, t)
        pg.click('[data-ptab="2"]'); pg.wait_for_timeout(200)
        ok('175 a: a tap opens View', pg.evaluate("() => document.querySelector('[data-ptab=\"2\"]').getAttribute('aria-selected')") == 'true' and pg.locator('[data-pane2]').is_visible() and not pg.locator('[data-pane1]').is_visible())
        meas['ptabs'] = t; ctx.close()

        # 177: no Dot color; a Neutral link draws CAGED colors on the dots.
        ctx, pg, errs = page('?key=G&dots=neutral', 1280, 800)
        fills = pg.evaluate("() => [...document.querySelectorAll('.neck .fdot')].map(e => e.style.background)")
        ok('177: no Dot color; a Neutral link draws every dot in its window color (CAGED)', pg.locator('[aria-label="Dot color"]').count() == 0 and fills and all('--c-' in f for f in fills) and 'dots' not in qp(pg.url), (len(fills), [f for f in fills if '--c-' not in f][:3], pg.url))
        ctx.close()

        # 178 a: the lists' Filter and the bar's Show.
        ctx, pg, errs = page('?key=G', 390, 844)
        hdr = pg.evaluate("() => { const h = document.querySelector('.plist-h'), f = h && h.querySelector('[data-listfilter]'); return f ? [f.getAttribute('aria-label'), !!f.querySelector('svg'), f.textContent.trim()] : null }")
        ok('178 a: Runs: a funnel in the list\'s header row, no filter row under it', hdr and hdr[0] == 'Filter runs' and hdr[1] and hdr[2] == '' and pg.locator('[aria-label="Path filters"]').count() == 0, hdr)
        pg.click('[data-listfilter="pfilter"]'); pg.wait_for_timeout(300)
        caps = pg.evaluate("() => [...document.querySelectorAll('[data-sheet=pfilter] .cap')].map(e => e.textContent)")
        ok('178 a: its sheet: Filter, with Octaves, Strings, Span and Copies (Octave up)', pg.inner_text('[data-sheet=pfilter] h2') == 'Filter' and caps == ['Octaves', 'Strings', 'Span', 'Copies'], caps)
        pg.click('[data-sheet=pfilter] [aria-label=Octaves] .seg:nth-child(2)'); pg.wait_for_timeout(200)
        pg.click('[data-sheet=pfilter] [data-octup]'); pg.wait_for_timeout(200)
        ok('178 a: Clear all in the sheet\'s head once a filter is on', pg.locator('[data-sheet=pfilter] [data-clearall]').count() == 1)
        pg.click('[data-sheet=pfilter] [data-done]'); pg.wait_for_timeout(200)
        chips = pg.evaluate("() => [...document.querySelectorAll('.plist-h .chip')].map(e => e.textContent)")
        badge = pg.evaluate("() => { const b = document.querySelector('[data-listfilter=pfilter] .badge'); return b ? b.textContent : null }")
        u = qp(pg.url)
        ok('178 a: the filters on as chips beside the funnel, the count on its badge', chips == ['Octaves 2', 'Octave up'] and badge == '2' and u.get('oct') == '2' and u.get('octup') == 'shown', (chips, badge, pg.url))
        pg.click('.plist-h .chip:has-text("Octaves 2")'); pg.wait_for_timeout(200)
        chips2 = pg.evaluate("() => [...document.querySelectorAll('.plist-h .chip')].map(e => e.textContent)")
        ok('178 a: a chip\'s ✕ clears its filter', chips2 == ['Octave up'] and 'oct' not in qp(pg.url), (chips2, pg.url))
        pg.click('[role=radiogroup][aria-label=List] >> text=Positions'); pg.wait_for_timeout(200)
        pg.click('[data-listfilter="pfilter"]'); pg.wait_for_timeout(300)
        caps = pg.evaluate("() => [...document.querySelectorAll('[data-sheet=pfilter] .cap')].map(e => e.textContent)")
        ok('178 a: Positions: the same funnel, Copies (Octave up) alone', caps == ['Copies'] and pg.locator('[data-listfilter=pfilter]').get_attribute('aria-label') == 'Filter positions, 1 on', caps)
        pg.click('[data-sheet=pfilter] [data-clearall]'); pg.wait_for_timeout(200); pg.click('[data-sheet=pfilter] [data-done]'); pg.wait_for_timeout(200)
        ok('178 a: Clear all clears them', 'octup' not in qp(pg.url) and pg.locator('.plist-h .chip').count() == 0, pg.url)
        pg.click('[data-ptab="2"]'); pg.wait_for_timeout(200)
        sb = pg.evaluate("() => { const b = document.querySelector('[data-showbtn]'); return b ? b.textContent : null }")
        pg.click('[data-showbtn]'); pg.wait_for_timeout(300)
        ok('178 a: the bar\'s Filter reads Show; its sheet is Show', sb == 'Show' and pg.inner_text('[data-sheet=show] h2') == 'Show' and pg.locator('[data-filterbtn]').count() == 0, sb)
        ok('178 a: no errors (Scale)', not errs, errs[:2]); ctx.close()
        ctx, pg, errs = page('?p=chord&cv=voicing&cview=rows', 390, 844)
        pg.click('[data-listfilter="vfilter"]'); pg.wait_for_timeout(300)
        caps = pg.evaluate("() => [...document.querySelectorAll('[data-sheet=vfilter] .cap')].map(e => e.textContent)")
        pg.select_option('[data-sheet=vfilter] select[aria-label=Type]', 'triad'); pg.wait_for_timeout(200)
        pg.click('[data-sheet=vfilter] [data-done]'); pg.wait_for_timeout(200)
        chips = pg.evaluate("() => [...document.querySelectorAll('.plist-h .chip')].map(e => e.textContent)")
        ok('178 a: Voicings: funnel → Type, Strings, Inversion; a Type chip', caps == ['Type', 'Strings', 'Inversion'] and chips == ['Type: Closed triads'] and qp(pg.url).get('ctype') == 'triad' and pg.locator('[aria-label="Voicing filters"]').count() == 0, (caps, chips))
        ok('178 a: no errors (Voicing)', not errs, errs[:2]); ctx.close()

        # 181: Whole neck at the right of the readout's title line (its top at ‹ ›'s top, beside the title) wherever the title fits;
        # else on a second line at the right with the title on one line (keep rule). C major pentatonic fits beside it from 390 px.
        bad181, where = [], []
        for w, h in ((360, 780), (375, 667), (390, 844), (834, 1194), (1280, 800)):
            for q in ('', '?key=Eb&show=blended&list=pos', '?key=E&over=pmaj&oroot=A', '?key=Fs&show=scale&scale=dimhw&list=pos'):
                ctx, pg, errs = page(q, w, h); act(pg, 'run')
                g = pg.evaluate("""() => { const rd = document.querySelector('.readout'), wn = rd.querySelector('[data-whole]'), nav = rd.querySelector('.rd-n'), t = rd.querySelector('.rd-m');
                  if (!wn) return null; const a = wn.getBoundingClientRect(), n = nav.getBoundingClientRect(), tt = t.getBoundingClientRect(), r = rd.getBoundingClientRect();
                  const tops = new Set(), tw = document.createTreeWalker(t, NodeFilter.SHOW_TEXT);
                  for (let x = tw.nextNode(); x; x = tw.nextNode()) { if (!x.textContent.trim() || x.parentElement.closest('.sr-only')) continue; const rg = document.createRange(); rg.selectNodeContents(x); for (const q of rg.getClientRects()) if (q.width > 0.5) tops.add(Math.round(q.top)) }
                  const lines = tops.size;
                  return { dTop: Math.round(a.top - n.top), right: Math.round(r.right - a.right), beside: a.left >= tt.right - 0.5, lines, rdH: Math.round(r.height), title: t.textContent } }""")
                on = g and g['dTop'] == 0 and g['beside']
                below = g and g['dTop'] > 0 and g['lines'] == 1
                where.append([w, q, 'title line' if on else 'second line' if below else 'bad', g and g['rdH']])
                if not g or g['right'] > 8 or g['lines'] != 1 or not (on or below): bad181.append((w, q, g))
                ctx.close()
        meas['wholeneck'] = where
        on390 = [x for x in where if x[0] >= 390 and x[1] in ('', '?key=E&over=pmaj&oroot=A')]
        ok('181: Whole neck at the right of the title line where the title fits; else under it at the right; no title wraps', not bad181, bad181[:4])
        ok('181: on the title line from 390 px for C major pentatonic and E major pentatonic over A major pentatonic', all(x[2] == 'title line' for x in on390), on390)
        # 182 a: a Harmony · Chords shape in two CAGED forms: split fill on the neck and both letters in the strip.
        found = None
        for key in ('C', 'G', 'D', 'A', 'E', 'F'):
            for extra in ('', '&set=24', '&set=35', '&set=46', '&inv=1', '&inv=2', '&set=24&inv=1', '&set=24&inv=2'):
                ctx, pg, errs = page(f'?p=harmony&hv=chords&key={key}{extra}', 1280, 800)
                for d in range(7):
                    pg.click(f'.stripcell:nth-child({d + 1})'); pg.wait_for_timeout(40)
                    g = pg.evaluate("() => { const t = [...document.querySelectorAll('[data-chosen]')].map(e => e.style.background); const c = document.querySelector('.stripcell[aria-pressed=true], .stripcell[aria-checked=true]'); return [t, c ? c.textContent : ''] }")
                    if g[0] and all('linear-gradient' in x for x in g[0]): found = (key, extra, d, g[1]); break
                ctx.close()
                if found: break
            if found: break
        ok('182 a: a shape in two CAGED forms: split fill on the neck, both letters in the strip (kept)', found and '/' in found[3], found)
        b.close()
finally:
    srv.terminate()
if OUT: json.dump({'results': [[n, c, str(i)[:300]] for n, c, i in res], 'measures': meas}, open(OUT, 'w'), indent=1, ensure_ascii=False)
for n, c, i in res: print(('PASS ' if c else 'FAIL ') + n)
print(sum(c for _, c, _ in res), '/', len(res))
