# Device-feedback round 2 (15 Dec 2026, v0.64): items 191–202 as answered by TC, and 172 b, on the built page in Chrome.
#   A. 202, an independent model (Python; windows, chord forms and formulas typed here, nothing read from the app): which notes of
#      every position are tinted, in 12 keys × 10 scales × 5 positions on the full neck, against the flat tiles on the page.
#   B. 202, contrast read back from the page in the four themes × the two CAGED sets: the tinted tile (fill or edge) 3 : 1 or more
#      against the neck, its label 4.5 : 1 or more, its height the second cue; no tint on a chord view, a run, All or with Over on.
#   C. 191–201 and 172 b: behavior.
# Usage: python3 check_feedback2.py <dist/fretboard v0.64> [out.json]
import json, subprocess, sys, time
from urllib.parse import urlparse, parse_qs
from playwright.sync_api import sync_playwright
D = sys.argv[1]; OUT = sys.argv[2] if len(sys.argv) > 2 else None
res = []
def ok(name, cond, info=''): res.append((name, bool(cond), info)); print(('PASS ' if cond else 'FAIL ') + name + ('' if cond else '  ' + str(info)[:500]), flush=True)
qp = lambda url: {k: v[0] for k, v in parse_qs(urlparse(url).query).items()}
OPEN = [64, 59, 55, 50, 45, 40]                      # strings 1–6, MIDI
TOK = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Fs', 'G', 'Ab', 'A', 'Bb', 'B']
MTOK = ['C', 'Cs', 'D', 'Eb', 'E', 'F', 'Fs', 'G', 'Gs', 'A', 'Bb', 'B']
# The open chord shapes, low E to high e, in their own key, and each CAGED window as frets from the shape's first fret.
FORM = {'major': {'C': (0, 'x32010'), 'A': (9, 'x02220'), 'G': (7, '320003'), 'E': (4, '022100'), 'D': (2, 'xx0232')},
        'minor': {'C': (0, 'x3101x'), 'A': (9, 'x02210'), 'G': (7, '310033'), 'E': (4, '022000'), 'D': (2, 'xx0231')}}
WIN = {'major': {'C': (0, 3), 'A': (-1, 2), 'G': (0, 3), 'E': (-1, 2), 'D': (-1, 3)},
       'minor': {'C': (0, 4), 'A': (0, 3), 'G': (0, 3), 'E': (0, 3), 'D': (0, 3)}}
SC = {'show=pentatonic': ('major', [0, 2, 4, 7, 9]), 'show=pentatonic&mode=minor': ('minor', [0, 3, 5, 7, 10]),
      'show=blues': ('major', [0, 2, 3, 4, 7, 9]), 'show=blues&mode=minor': ('minor', [0, 3, 5, 6, 7, 10]),
      'show=scale': ('major', [0, 2, 4, 5, 7, 9, 11]), 'show=scale&scale=mixolydian': ('major', [0, 2, 4, 5, 7, 9, 10]),
      'show=scale&mode=minor&scale=aeolian': ('minor', [0, 2, 3, 5, 7, 8, 10]), 'show=scale&mode=minor&scale=dorian': ('minor', [0, 2, 3, 5, 7, 9, 10]),
      'show=scale&mode=minor&scale=harmonic': ('minor', [0, 2, 3, 5, 7, 8, 11]), 'show=scale&scale=whole': ('major', [0, 2, 4, 6, 8, 10])}
def judge(key, ton, L, cells):
    """cells: the lit notes [(s, f)] of one copy of window L; returns those the rule tints, by pitch and the open shape."""
    home, sh = FORM[ton][L]; a, z = WIN[ton][L]; t = (key - home) % 12
    mid = (min(f for _, f in cells) + max(f for _, f in cells)) / 2
    t = min((t + k for k in (-12, 0, 12)), key=lambda x: abs(x + (a + z) / 2 - mid))
    form = {OPEN[5 - i] + int(c) + t for i, c in enumerate(sh) if c != 'x'}
    m = lambda c: OPEN[c[0]] + c[1]
    roots = [m(c) for c in cells if m(c) % 12 == key]
    if not roots: roots = [OPEN[5 - i] + int(c) + t for i, c in enumerate(sh) if c != 'x' and (OPEN[5 - i] + int(c) + t) % 12 == key]
    return {c for c in cells if m(c) < min(roots) or (m(c) > max(roots) and m(c) not in form)}
READ = """() => [...document.querySelectorAll('.neck:not(.mneck) .ngrid > .contents')].flatMap((r, s) => [...r.querySelectorAll(':scope > .fc')].map((c, f) => {
  const t = c.querySelector('button.fdot'); if (!t) return null; return [s, f, t.dataset.soft === '1', t.dataset.root === '1', Math.round(parseFloat(t.style.height) / parseFloat(t.style.width) * 100), t.style.background.includes('--t-')] }).filter(Boolean))"""
NAV = "q => { history.pushState(null, '', location.pathname + q); dispatchEvent(new PopStateEvent('popstate')); return new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))) }"
lum = lambda c: sum(k * (v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4) for k, v in zip((0.2126, 0.7152, 0.0722), [x / 255 for x in c]))
cr = lambda a, b: (max(lum(a), lum(b)) + 0.05) / (min(lum(a), lum(b)) + 0.05)
def rgba(s): v = [float(x) for x in s[s.index('(') + 1:s.index(')')].split(',')]; return v[:3], (v[3] if len(v) > 3 else 1.0)
srv = subprocess.Popen(['python3', '-m', 'http.server', '8891', '-d', D], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
U = 'http://localhost:8891/'
fig = {}
try:
  with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
    def page(q='', w=390, h=844, seen=True, theme=None, cb=False):
        mob = w < 700 or h < 500
        ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1, is_mobile=mob, has_touch=mob)
        ctx.add_init_script(("if (!sessionStorage.t) { sessionStorage.t = 1; localStorage.setItem('ft:welcome', '1') }" if seen else '') + (f"localStorage.setItem('ft:theme','{theme}');" if theme else '') + ("localStorage.setItem('ft:dots','cb');" if cb else ''))
        pg = ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'accounts.google' not in m.text else None)
        pg.goto(U + q); pg.wait_for_timeout(600); return ctx, pg, errs
    frets = lambda pg: pg.evaluate("() => { const a = [...document.querySelectorAll('.neck:not(.mneck) .fnum')].map(e => +e.textContent); return [Math.min(...a), Math.max(...a)] }")
    tap = lambda pg, sel: (pg.evaluate("s => document.querySelector(s).click()", sel), pg.wait_for_timeout(500))

    # A. The model.
    ctx, pg, errs = page('?range=0-21', 1280, 800); bad = []; n = soft = 0
    for part, (ton, ivs) in SC.items():
        for key in range(12):
            for num, L in enumerate('CAGED', 1):
                for oc in ('', '&octup=shown'):
                    q = f"?key={(MTOK if ton == 'minor' else TOK)[key]}&{part}&range=0-21&pos={num}{oc}"
                    pg.evaluate(NAV, q); cells = pg.evaluate(READ)
                    # The lit notes fall into copies 12 frets apart: grouped by the window copy nearest each.
                    home, _ = FORM[ton][L]; a, z = WIN[ton][L]; t = (key - home) % 12
                    grp = {}
                    for s, f, so, r, ht, tv in cells:
                        k = min((t + d for d in (-12, 0, 12, 24)), key=lambda x: max(x + a - f, f - x - z, 0))
                        grp.setdefault(k, []).append((s, f))
                    want = set().union(*(judge(key, ton, L, c) for c in grp.values())) if grp else set()
                    got = {(s, f) for s, f, so, *_ in cells if so}; n += 1; soft += len(got)
                    shape = all((ht == 100 and not tv) if not so else (66 <= ht <= 72 and tv and not r) for s, f, so, r, ht, tv in cells)
                    if want != got or not shape or not cells: bad.append((q, sorted(want - got), sorted(got - want), shape))
    ok(f'202. model: {n} positions, {soft} tinted notes: the app tints the same notes; each is flat and in the tint, every other full', not bad, (len(bad), bad[:4])); ctx.close()
    # TC's own example, C form in C major: E F G on string 6 (and A B on 5) tinted; above, D F G tinted, the open high E full.
    ctx, pg, errs = page('?show=scale&pos=1&range=w5-0'); c = {(s + 1, f) for s, f, so, *_ in pg.evaluate(READ) if so}
    ok('202. C form in C: tinted E F G (6), A B (5), D (2), F G (1); the open high E full', c == {(6, 0), (6, 1), (6, 3), (5, 0), (5, 2), (2, 3), (1, 1), (1, 3)}, c); ctx.close()
    for q, why in (('?p=chord&cv=all&chord=any&croot=C&pos=1&range=0-21', 'Arpeggio with a position'), ('?p=chord&cv=voicing&cview=rows&range=0-21', 'Voicing'), ('?p=harmony', 'Harmony'),
                   ('?show=scale&pos=all&range=0-21', 'All'), ('?show=scale&path=4-10-123&key=G&range=0-21', 'a run'), ('?show=scale&range=0-21', 'no position'), ('?show=scale&pos=1&over=pmaj&range=0-21', 'Over on')):
        ctx, pg, errs = page(q, 1280, 800); ok(f'202. no tint: {why}', pg.locator('[data-soft]').count() == 0 and pg.locator('.neck .fdot').count() > 2 and not errs, (pg.url, errs[:1])); ctx.close()
    # A position's card carries the neck's tint.
    ctx, pg, errs = page('?show=scale&pos=1&list=pos&view=cards&range=0-21', 1280, 800)
    card = pg.evaluate("() => [...document.querySelectorAll('[data-card=w1] [data-soft]')].map(e => e.dataset.c).sort().join()")
    neck = pg.evaluate("() => [...document.querySelectorAll('.neck:not(.mneck) .ngrid > .contents')].flatMap((r, s) => [...r.querySelectorAll(':scope > .fc')].map((c, f) => c.querySelector('[data-soft]') ? s + '-' + f : null)).filter(Boolean).sort().join()")
    ok('202. the Position 1 C card is tinted as the neck is', card and card == neck, (card, neck)); ctx.close()

    # B. Contrast, read back.
    for th in ('dark', 'light', 'stage', 'contrast'):
        for cb in (False, True):
            ctx, pg, errs = page('?show=scale&range=0-21', 1280, 800, theme=th, cb=cb); row = {}
            for num, L in enumerate('CAGED', 1):
                pg.evaluate(NAV, f'?show=scale&range=0-21&pos={num}'); pg.wait_for_timeout(220)
                v = pg.evaluate("""() => { const e = document.querySelector('.neck [data-soft]'), c = getComputedStyle(e), f = [...document.querySelectorAll('.neck button.fdot')].find(x => !x.dataset.soft);
                  return { fill: c.backgroundColor, lab: c.color, edge: (c.boxShadow.match(/rgba?\\([^)]*\\)/) || ['rgba(0, 0, 0, 0)'])[0], neck: getComputedStyle(document.querySelector('.neck')).backgroundColor, full: getComputedStyle(f).backgroundColor, h: e.offsetHeight, w: e.offsetWidth } }""")
                fill, _ = rgba(v['fill']); nk, _ = rgba(v['neck']); e, a = rgba(v['edge']); edge = [a * x + (1 - a) * y for x, y in zip(e, fill)]; full, _ = rgba(v['full'])
                row[L] = dict(fill=round(cr(fill, nk), 2), edge=round(cr(edge, nk), 2) if a else None, label=round(cr(rgba(v['lab'])[0], fill), 2), full_vs_tint=round(cr(full, fill), 2), flat=round(v['h'] / v['w'], 2))
            fig[f"{th}, {'Color-safe' if cb else 'Standard'}"] = row
            lo = min(max(r['fill'], r['edge'] or 0) for r in row.values()); ll = min(r['label'] for r in row.values())
            by = 'fill alone' if all(r['fill'] >= 3 for r in row.values()) else 'edge'
            ok(f"202. contrast, {th}, {'Color-safe' if cb else 'Standard'}: tint against the neck {lo:.2f} or more ({by}), label {ll:.2f} or more, height ≤ 0.72 of the width", lo >= 3 and ll >= 4.5 and all(r['flat'] <= 0.72 for r in row.values()), row); ctx.close()

    # C. 191. The lists cover the whole neck on a phone's 7-fret window; a row outside it moves Frets.
    cnt = lambda pg: pg.inner_text('[data-pcount]')
    for q, want in (('?show=pentatonic&range=w7-0', '38 paths'), ('?show=pentatonic&range=w5-0', '38 paths'), ('?show=pentatonic&range=0-21', '38 paths'), ('?show=scale&range=w7-0', '54 paths'), ('?list=pos&range=w5-0', '5 windows')):
        ctx, pg, errs = page(q); ok(f'191. {q}: {want}', cnt(pg) == want, cnt(pg)); ctx.close()
    ctx, pg, errs = page('?key=G&range=w7-0'); f0 = frets(pg)
    rows = pg.evaluate("() => [...document.querySelectorAll('[data-row]')].map(r => [r.dataset.row, r.children[3].textContent])")
    sp = {i: [int(x) for x in (t + '–' + t).split('–')[:2]] for i, t in rows}
    narrow = next(i for i, (a, z) in sp.items() if a >= 9 and z - a < 7); wide15 = next((i for i, (a, z) in sp.items() if z - a >= 7 and z <= 15), None); wide21 = next((i for i, (a, z) in sp.items() if z - a >= 7 and z > 15), None)
    tap(pg, f'[data-row="{narrow}"]'); a, z = sp[narrow]; f1 = frets(pg)
    ok('191. a run outside the window slides it to the lowest place that holds it', f0 == [0, 6] and f1 == [z - 6, z] and qp(pg.url)['path'] == narrow, (narrow, sp[narrow], f1))
    pg.click('[data-ptab="2"]'); pg.wait_for_timeout(200)
    for _ in range(5): pg.click('[aria-label="Window down a fret"]'); pg.wait_for_timeout(80)
    f2 = frets(pg); ok('191. Frets slid by hand stay put; the run stays chosen', f2 == [z - 11, z - 5] and qp(pg.url)['path'] == narrow, (f2, pg.url))
    tap(pg, f'[data-row="{narrow}"]'); ok('191. tapping the chosen row again brings it back', frets(pg) == [z - 6, z], frets(pg))
    if wide15: tap(pg, f'[data-row="{wide15}"]'); ok(f'191. a run wider than the window, ending by 15 ({sp[wide15]}): 0–15', frets(pg) == [0, 15], frets(pg))
    if wide21: tap(pg, f'[data-row="{wide21}"]'); ok(f'191. a run past 15 and wider than the window ({sp[wide21]}): Full neck', frets(pg) == [0, 21], frets(pg))
    ok('191. both widths found; no errors', wide15 and wide21 and not errs, (wide15, wide21, errs[:2])); ctx.close()
    ctx, pg, errs = page('?key=A&show=scale&range=w7-0&focus=4'); pg.click('[role=radiogroup][aria-label=List] >> text=Positions'); pg.wait_for_timeout(300)
    tap(pg, '[data-row="w1"]'); ok('191. a position outside the window slides it (A: Position 1 C)', frets(pg)[0] > 0 and frets(pg)[1] - frets(pg)[0] == 6 and qp(pg.url)['pos'] == '1', (frets(pg), pg.url))
    pg.select_option('select.key', '2'); pg.wait_for_timeout(500); lit = pg.locator('.neck .fdot').count()
    ok('191. a Key change keeps the position and brings it into view', qp(pg.url).get('pos') == '1' and lit > 0 and 'focus' in qp(pg.url), (pg.url, lit)); ctx.close()
    ctx, pg, errs = page('?p=chord&cv=voicing&cview=rows&range=w5-0'); n5 = pg.inner_text('[data-vcount]'); last = pg.evaluate("() => [...document.querySelectorAll('[data-vlist] [data-row]')].pop().dataset.row")
    tap(pg, f'[data-row="{last}"]'); lit = pg.evaluate("() => document.querySelectorAll('.neck:not(.mneck) [data-v]').length"); f = frets(pg); ctx.close()
    ctx, pg, errs = page('?p=chord&cv=voicing&cview=rows&range=0-21'); nf = pg.inner_text('[data-vcount]'); ctx.close()
    ok(f'191. Voicing: the same list at 5 frets and Full neck ({nf}); a row outside moves Frets, the whole voicing in view', n5 == nf and lit >= 3 and f[0] > 0, (n5, nf, lit, f))
    ctx, pg, errs = page('?p=chord&cv=all&croot=A&chord=any&range=w5-0'); pg.click('[data-ptab="2"]'); pg.click('.postiles .ptile:nth-child(2)'); pg.wait_for_timeout(400)
    ok('191. Arpeggio: no Position tile is off; one outside the window moves it', pg.locator('.postiles .ptile:disabled').count() == 0 and frets(pg)[0] > 0 and qp(pg.url)['pos'] == '1', (frets(pg), pg.url)); ctx.close()
    # A link with its own Frets opens as written; Back restores it.
    ctx, pg, errs = page('?key=G&path=4-10-123&range=w7-0'); f = frets(pg)
    pg.click('[data-tab=harmony]'); pg.wait_for_timeout(300); pg.go_back(); pg.wait_for_timeout(500)
    ok('191. a link that names its Frets opens as written, and Back keeps it', f == [0, 6] and frets(pg) == [0, 6] and qp(pg.url)['path'] == '4-10-123', (f, frets(pg), pg.url)); ctx.close()

    # 192–193. The list's foot.
    for q, w, h in (('?key=G&range=w7-0', 390, 844), ('?key=G&view=cards', 390, 844), ('?p=chord&cv=voicing', 390, 844), ('?p=chord&cv=voicing&cview=rows', 1280, 800), ('?p=chord&cv=voicing', 834, 1194)):
        ctx, pg, errs = page(q, w, h); pg.evaluate("() => document.querySelector('[data-totop]') && document.querySelector('[data-totop]').scrollIntoView({block: 'center'})"); pg.wait_for_timeout(300)
        y0 = pg.evaluate('scrollY'); has = pg.locator('[data-totop]').count() == 1
        if has: pg.click('[data-totop]'); pg.wait_for_function('() => scrollY === 0', timeout=5000)
        ok(f'192. {q} at {w}: Back to top under the list; a tap goes to the top', has and y0 > 200 and pg.evaluate('scrollY') == 0, (has, y0, pg.evaluate('scrollY'))); ctx.close()
    ctx, pg, errs = page('?key=C&list=pos', 1280, 800); ok('192. a short list (five positions) has none', pg.locator('[data-totop], [data-showmore]').count() == 0); ctx.close()
    ctx, pg, errs = page('?show=pentatonic&view=cards'); a = pg.inner_text('[data-showmore]'); pg.click('[data-showmore]'); pg.wait_for_timeout(400)
    ok('193. 38 runs as cards: "Show all 38", then every card and no button', a == 'Show all 38' and pg.locator('.pcards [data-card]').count() == 38 and pg.locator('[data-showmore]').count() == 0, a); ctx.close()
    ctx, pg, errs = page('?show=scale&view=cards'); a = pg.inner_text('[data-showmore]'); pg.click('[data-showmore]'); pg.wait_for_timeout(400)
    ok('193. 54 runs as cards: "Show 24 more", then "Show all 54"', a == 'Show 24 more' and pg.inner_text('[data-showmore]') == 'Show all 54', (a, pg.inner_text('[data-showmore]'))); ctx.close()

    # 194. Harmony's tiles.
    ctx, pg, errs = page('?p=harmony'); t = pg.evaluate("() => [...document.querySelectorAll('.stripcell')].map(e => [e.innerText.replace(/\\s+/g, ' '), e.getAttribute('aria-label'), getComputedStyle(e, '::after').height])")
    ok('194. tiles: no form name, the bar kept, the form in the spoken label; the readout names it', all('form' not in x[0] and 'form' in x[1] and x[2] == '3px' for x in t) and pg.inner_text('[data-named]') == 'C major · strings 1–3, root position · A form', (t, pg.inner_text('[data-named]'))); ctx.close()

    # 195–198. View holds Strings, Highlight and Other notes; no Show sheet.
    for q, caps in (('?show=scale', ['Frets', 'Labels', 'Strings', 'Highlight', 'Other notes']), ('?p=chord&cv=all', ['Position', 'Frets', 'Labels', 'Strings', 'Highlight', 'Other notes'])):
        ctx, pg, errs = page(q); pg.click('[data-ptab="2"]'); pg.wait_for_timeout(200)
        got = pg.evaluate("() => [...document.querySelectorAll('.bar[data-pane2] > .bgrp > .cap')].map(e => e.textContent)")
        ok(f'196. View on {q}: {" · ".join(caps)}; no Show button, sheet or chips', got == caps and pg.locator('[data-filterbtn], #filter, .schips').count() == 0, got)
        so = pg.evaluate("() => [...document.querySelector('select[aria-label=Strings]').options].map(o => o.textContent)")
        ok('197. Strings: a dropdown, All strings · 1–3 · 2–4 · 3–5 · 4–6', so == ['All strings', '1–3', '2–4', '3–5', '4–6'], so)
        hw = pg.evaluate("() => [...document.querySelectorAll('[data-pick] .ptile')].map(e => [e.offsetWidth, e.offsetHeight, e.getAttribute('aria-pressed')])")
        full = pg.locator('.neck .fdot').count()
        ok('195. Highlight: degree tiles, none lit, every note shown, no All · Pick; 44 px or more', hw and all(x[0] >= 44 and x[1] >= 44 and x[2] == 'false' for x in hw) and pg.locator('[role=radiogroup][aria-label=Highlight]').count() == 0, hw)
        pg.click('[data-pick] .ptile:nth-child(1)'); pg.wait_for_timeout(200); one = pg.locator('.neck .fdot').count()
        pg.evaluate("() => [...document.querySelectorAll('.neck .fdot')][0].click()"); pg.wait_for_timeout(200); back = pg.locator('.neck .fdot').count()
        ok('195. a tile picks a degree, a dot drops it again', one < full and back == full and 'focus' not in qp(pg.url), (full, one, back))
        pg.focus('[data-pick] .ptile:nth-child(2)'); pg.keyboard.press('Space'); pg.select_option('select[aria-label=Strings]', '1'); pg.click('[data-ghost]'); pg.wait_for_timeout(300)
        nm = pg.inner_text('[data-named]'); ok('195–197. a key press picks too; the readout names Strings, Picked and Other notes', 'Strings 2–4 · Picked' in nm and nm.endswith('Other notes') and not errs, nm); ctx.close()
    ctx, pg, errs = page('?show=scale&pos=all'); pg.click('[data-ptab="2"]'); ok('195. off in All, with its line', pg.locator('[data-pick] .ptile:not(:disabled)').count() == 0 and 'Off while all positions show.' in pg.inner_text('[data-highlight]')); ctx.close()
    for q, want in (('?show=scale', 'Degrees'), ('?p=chord', 'Intervals'), ('?p=chord&cv=all', 'Intervals'), ('?p=identify', 'Intervals'), ('?p=harmony', 'Intervals')):
        ctx, pg, errs = page(q, 1280, 800); ls = pg.evaluate("() => [...document.querySelectorAll('[aria-label=Labels] .seg')].map(e => e.textContent)"); ok(f'198. Labels on {q}: {want}; NNS on Harmony only', ls[0] == want and ('NNS' in ls) == ('harmony' in q), ls); ctx.close()
    ctx, pg, errs = page('?show=scale'); ok('199. the Scale menu\'s first entry is Modes', pg.evaluate("() => { const s = document.querySelector('select[aria-label=Scale]'); return s.selectedOptions[0].textContent + s.options[0].textContent }") == 'ModesModes'); ctx.close()
    ctx, pg, errs = page('?show=scale'); pg.click('[data-ptab="2"]'); ok('201. Frets keeps the 5-fret window', [e.inner_text() for e in pg.locator('[aria-label=Frets] .seg').all()] == ['Full neck', '0–15', '5 frets', '7 frets']); ctx.close()

    # 200. The intro cards.
    for w, h in ((360, 780), (390, 844), (834, 1194), (1280, 800), (844, 390)):
        ctx, pg, errs = page('', w, h, seen=False)
        v = pg.locator('[data-welcome]').count() == 1
        vis = pg.evaluate("() => { const r = document.querySelector('[data-welcome]').getBoundingClientRect(); return r.top >= 0 && r.top < innerHeight && r.right <= innerWidth }")
        n0 = pg.evaluate('history.length'); names = []
        pg.click('[data-tourstart]'); pg.wait_for_timeout(300); clear = []
        for i in range(4):
            names.append((pg.inner_text('.tourh h2'), pg.evaluate("() => document.querySelector('.xtabs [aria-selected=true]').textContent")))
            clear.append(pg.evaluate("() => { const t = document.querySelector('.tour').getBoundingClientRect(), n = document.querySelector('.neck').getBoundingClientRect(); return t.top >= n.bottom && t.bottom <= innerHeight && t.left >= 0 && t.right <= innerWidth }"))
            foc = pg.evaluate("() => document.activeElement.matches('[data-tournext]')")
            turn = 'sideways' in pg.inner_text('.tour p'); pg.click('[data-tournext]'); pg.wait_for_timeout(300)
        ok(f'200. {w} × {h}: welcome card, tour through the four tabs (card and tab agree), focus on its button, back to Scale, no history steps', v and vis and [x[0] for x in names] == ['Scale', 'Chord', 'Chord finder', 'Harmony'] and all(a == t for a, t in names) and foc and pg.locator('[data-tour]').count() == 0 and 'p=' not in pg.url and pg.evaluate('history.length') == n0, (vis, names, foc, pg.url))
        ok(f'200. {w} × {h}: the tour card ' + ('leaves the whole neck in view' if h > 500 and w < 861 else 'is on screen') + ('; Harmony\'s says to turn the phone' if w < 700 else ''), (all(clear) if h > 500 and w < 861 else True) and turn == (w < 700), (clear, turn))
        pg.reload(); pg.wait_for_timeout(500); ok(f'200. {w} × {h}: not shown again', pg.locator('[data-welcome]').count() == 0 and not errs, errs[:2]); ctx.close()
    ctx, pg, errs = page('?key=G&show=scale', seen=False); pg.click('[data-explore]'); pg.wait_for_timeout(200); a = pg.locator('[data-welcome]').count()
    pg.click('[data-more]'); pg.click('[data-mi=help]'); pg.wait_for_timeout(200); pg.click('[data-helpwelcome]'); pg.wait_for_timeout(300); c = pg.locator('[data-welcome]').count(); foc = pg.evaluate("() => !!document.activeElement.closest('[data-welcome]')")
    pg.click('[data-explore]'); pg.click('[data-more]'); pg.click('[data-mi=help]'); pg.wait_for_timeout(200); pg.click('[data-helptour]'); pg.wait_for_timeout(300); pg.click('[data-tab=identify]'); pg.wait_for_timeout(300); at = pg.inner_text('.tourh h2')
    pg.keyboard.press('Escape'); pg.wait_for_timeout(200)
    ok('200. Start exploring closes it; Help reopens the card (focus on it) and the tour; a tapped tab takes the tour there; Escape stays in the tab', a == 0 and c == 1 and foc and at == 'Chord finder' and pg.locator('[data-tour]').count() == 0 and qp(pg.url).get('p') == 'identify' and qp(pg.url).get('key') == 'G' and not errs, (a, c, foc, at, pg.url)); ctx.close()
    # 172 b. The Legend's marks.
    for w, h in ((360, 780), (1280, 800)):
        ctx, pg, errs = page('', w, h); pg.click('[data-more]'); pg.click('[data-mi=help]'); pg.wait_for_timeout(200); hh = pg.evaluate("() => document.querySelector('[data-help]').getBoundingClientRect().height"); pg.click('#help-legend summary'); pg.wait_for_timeout(200)
        g = pg.evaluate("() => [...document.querySelectorAll('.hleg li')].map(l => { const m = l.querySelector('.hlm'), r = m.getBoundingClientRect(), k = [...m.children].every(c => { const q = c.getBoundingClientRect(); return q.width > 4 && q.left >= r.left - 3 && q.right <= r.right + 3 }); return k && l.children[1].textContent.length > 8 })")
        ok(f'172. Legend at {w}: {len(g)} lines, each with its mark drawn beside it; Help closed is {round(hh)} px tall', len(g) == 12 and all(g) and not errs, (g, errs[:1])); ctx.close()
    b.close()
finally: srv.terminate()
k = sum(1 for _, g, _ in res if g); print(f'{k} / {len(res)}')
if OUT: json.dump({'checks': [{'check': a, 'pass': g, 'info': str(i)[:400] if not g else ''} for a, g, i in res], 'contrast': fig}, open(OUT, 'w'), ensure_ascii=False, indent=1)
sys.exit(0 if k == len(res) else 1)
