# Streamline round (17 Dec 2026, v0.65): items 209–225 and F1 on the built page in Chrome, with what earlier rounds' checks still
# hold (check_feedback2, check_device, check_round and check_behavior of 15 Dec; the parts about controls that are gone left out).
#   A. 202, the independent tint model of 15 Dec (Python; nothing read from the app), on the whole neck, lowest copies only.
#   B. What is gone, what is there, the first views, the Scale menu, Start over, Settings, links, pinning, keyboard, offline.
#   C. The Chord finder: the 54 grips' first names on the page, the words that left, Also, If the bass plays.
# Usage: python3 check_streamline.py <dist/fretboard v0.65> [out.json]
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
PIN = """() => { const b = document.querySelector('.boardwrap'), v = document.querySelector('.view'); return { pinned: b.dataset.stick !== undefined, list: v.dataset.list || null, top: Math.round(b.getBoundingClientRect().top) } }"""
GRIPS = """022xxx E5 · x022xx A5 · 332010 C/G · 200232 D/F♯ · x20033 G/B · 302210 Am/G · x3233x C9 · x32333 C9 · 020102 E9 · 3x0201 G9 · x3243x Cmaj9 · 575557 Am9 · x02413 Am9 · x5355x Dm9 · x7678x E7♯9 · 020131 E7♭9 · x02323 A7♭9 · 3x345x G13 · 3x3455 G13 · 5x5677 A13 · x32233 C6/9 · 5x553x Am11 · x53533 Dm11 · x00033 A9sus or G/A · x55555 D9sus4 · x02110 Am(maj7) · x3445x Cmaj7♯11 · 1x2200 Fmaj7♯11 · 3x344x G7♯5 · 3x342x G7♭5 · xx0230 Dsus2 · 022200 Esus4 · x02030 A7sus4 · x2323x Bm7♭5 · x32033 Cadd9 · x32030 Cadd9 · 022033 Em7 · xx3213 Fadd9 · xx0202 D6 · x323xx C7 (no 5) · 022000 Em · xx0010 C/D · 3x3211 F/G · xx0210 Am7/D · x02100 Amaj9 · x24252 B7sus4 · 020200 E7sus4 · 3x44xx Gmaj7 (no 5) · 2x0222 Dmaj7/F♯ · x42220 A/C♯ · x02000 Em(add11)/A or A9sus · 022105 Eadd11 · 022100 E · x32210 Am/C"""
GRIPS = [g.strip().split(' ', 1) for g in GRIPS.split(' · ')]
srv = subprocess.Popen(['python3', '-m', 'http.server', '8893', '-d', D], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
U = 'http://localhost:8893/'; diffs = []
try:
  with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    def page(q='', w=390, h=844, seen=True, init=''):
        mob = w < 900
        ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1, is_mobile=mob, has_touch=mob)
        ctx.add_init_script(("if (!sessionStorage.t) { sessionStorage.t = 1; localStorage.setItem('ft:welcome', '1') }" if seen else '') + init)
        pg = ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'accounts.google' not in m.text else None)
        pg.goto(U + q); pg.wait_for_timeout(600); return ctx, pg, errs
    T = lambda pg, s: pg.inner_text(s).strip()
    caps = lambda pg: pg.evaluate("() => [...document.querySelectorAll('.cw .bar .cap')].map(e => e.textContent)")
    opts = lambda pg, l: pg.evaluate("l => [...document.querySelectorAll(`[role=radiogroup][aria-label=\"${l}\"] [role=radio]`)].map(e => e.textContent)", l)
    def wait(pg, t=350): pg.wait_for_timeout(t)

    # A. The tint model.
    ctx, pg, errs = page('', 1280, 800); bad = []; n = soft = 0
    for part, (ton, ivs) in SC.items():
        for key in range(12):
            for num, L in enumerate('CAGED', 1):
                q = f"?key={(MTOK if ton == 'minor' else TOK)[key]}&{part}&pos={num}"
                pg.evaluate(NAV, q); cells = pg.evaluate(READ)
                home, _ = FORM[ton][L]; a, z = WIN[ton][L]; t = (key - home) % 12; grp = {}
                for s, f, *_ in cells: grp.setdefault(min((t + d for d in (-12, 0, 12, 24)), key=lambda x: max(x + a - f, f - x - z, 0)), []).append((s, f))
                want = set().union(*(judge(key, ton, L, c) for c in grp.values())) if grp else set()
                got = {(s, f) for s, f, so, *_ in cells if so}; n += 1; soft += len(got)
                shape = all((ht == 100 and not tv) if not so else (66 <= ht <= 72 and tv and not r) for s, f, so, r, ht, tv in cells)
                if want != got or not shape or not cells: bad.append((q, sorted(want - got), sorted(got - want), shape))
    ok(f'202. tint model: {n} positions, {soft} tinted notes, the same notes as the app', not bad, (len(bad), bad[:3])); ctx.close()
    for q, why in (('?p=chord&cv=all&croot=C&pos=1', 'Arpeggio'), ('?p=chord', 'Voicing'), ('?p=harmony', 'Harmony'), ('?show=scale&pos=all', 'All'), ('?show=scale&path=4-10-123&key=G', 'a run')):
        ctx, pg, errs = page(q, 1280, 800); ok(f'202. no tint: {why}', pg.locator('.neck:not(.mneck) [data-soft]').count() == 0 and not errs, (pg.url, errs[:1])); ctx.close()

    # B. The first run.
    ctx, pg, errs = page('', 390, 844, seen=False)
    w = pg.evaluate("() => { const e = document.querySelector('[data-welcome]'); return [e.querySelectorAll('p').length, e.textContent.split(/[.:] /).length, [...e.querySelectorAll('button')].map(b => b.textContent)] }")
    ok('223. the welcome card: one sentence, one button', w[0] == 1 and w[2] == ['Start'] and T(pg, '[data-welcome] p').count('.') == 1, w)
    pg.click('[data-explore]'); wait(pg); pg.reload(); wait(pg, 600)
    ok('223. Start closes it for good; no tour', pg.locator('[data-welcome]').count() == 0 and pg.locator('[data-tour], [data-tourstart]').count() == 0)
    ok('218, 222. first view: C major pentatonic, C shape, frets 0–3; list on Positions', T(pg, '[data-summary]') == 'C major pentatonic' and T(pg, '[data-named]') == 'C shape, frets 0–3' and pg.locator('[data-card]').count() == 6 and qp(pg.url) == {'pos': '1'}, (pg.url, T(pg, '[data-named]')))
    ok('209–216. Scale: Scale (Key and the one menu) and Labels, nothing else', caps(pg) == ['Scale', 'Labels'], caps(pg))
    ok('F1. Labels: Numbers · Letters · None; the root reads 1', opts(pg, 'Labels') == ['Numbers', 'Letters', 'None'] and pg.evaluate("() => new Set([...document.querySelectorAll('.neck [data-root]')].map(e => e.textContent)).size === 1 && document.querySelector('.neck [data-root]').textContent === '1'"))
    ok('215. no pane tabs on any tab', all((pg.click(f'[data-tab={t}]'), wait(pg, 250), pg.locator('.ptabs').count() == 0)[2] for t in ('chord', 'identify', 'harmony', 'scale')))
    g = pg.evaluate("() => [...document.querySelectorAll('select[aria-label=Scale] optgroup')].map(o => [o.label, [...o.children].map(x => x.textContent)])")
    ok('216. one Scale menu: Common · Modes · More', g[0] == ['Common', ['Major', 'Minor', 'Major pentatonic', 'Minor pentatonic', 'Major blues', 'Minor blues']] and [x[0] for x in g] == ['Common', 'Modes', 'More'] and len(g[1][1]) == 7 and g[2][1][0] == 'Major and minor', g)
    want = {'Major': 'C Major / Ionian', 'Minor': 'C Minor / Aeolian', 'Major pentatonic': 'C major pentatonic', 'Minor pentatonic': 'C minor pentatonic', 'Major blues': 'C major blues', 'Minor blues': 'C minor blues', 'Dorian': 'C Dorian', 'Lydian': 'C Lydian', 'Major and minor': 'C major and minor pentatonic', 'Harmonic minor': 'C harmonic minor', 'Whole tone': 'C whole tone'}
    got = {}
    for k in want: pg.select_option('select[aria-label=Scale]', label=k); wait(pg, 150); got[k] = T(pg, '[data-summary]')
    ok('216. every choice sets its scale', got == want, {k: v for k, v in got.items() if v != want[k]})
    val = []
    for k in ('Minor pentatonic', 'Dorian', 'Major', 'Harmonic minor'): pg.select_option('select[aria-label=Scale]', label=k); wait(pg, 120); val.append(pg.evaluate("() => { const s = document.querySelector('select[aria-label=Scale]'); return s.selectedOptions[0].textContent }"))
    ok('216. the menu shows the choice', val == ['Minor pentatonic', 'Dorian', 'Major', 'Harmonic minor'], val)
    ok('no errors (Scale menu)', not errs, errs[:2]); ctx.close()

    # 222. Minor opens on the E shape; a hand-picked shape stays.
    ctx, pg, errs = page(''); pg.select_option('select.key', '9'); pg.select_option('select[aria-label=Scale]', label='Minor pentatonic'); wait(pg, 700)
    vis = pg.evaluate("() => { const n = document.querySelector('.neck'), b = n.getBoundingClientRect(); return [...n.querySelectorAll('[data-fret]')].filter(c => { const r = c.getBoundingClientRect(); return r.left >= b.left - 1 && r.right <= b.right + 1 }).map(c => +c.dataset.fret) }")
    ok('222. A, Minor pentatonic: E shape, frets 5–8, centered on the phone', T(pg, '[data-named]') == 'E shape, frets 5–8' and {5, 6, 7, 8} <= set(vis), (T(pg, '[data-named]'), vis))
    pg.select_option('select[aria-label=Scale]', label='Major'); wait(pg); m1 = T(pg, '[data-named]')
    pg.click('[data-card=w3]'); wait(pg); pg.select_option('select[aria-label=Scale]', label='Minor'); wait(pg); m2 = T(pg, '[data-named]')
    ok('222. back to major: C shape; a shape picked by hand (G) stays', m1.startswith('C shape') and m2.startswith('G shape'), (m1, m2))
    cards = pg.evaluate("() => [...document.querySelectorAll('[data-card]')].map(c => c.querySelector('[data-title], b').textContent)")
    ok('222. cards named by shape; no position numbers', set(cards[1:]) >= {'C shape', 'A shape', 'G shape', 'E shape', 'D shape'} and 'Position 1' not in pg.inner_text('body'), cards)
    ok('217. each position once; no Filter on Positions', len([c for c in cards if c.endswith('shape')]) == 5 and pg.locator('[data-lfilter]').count() == 0 and not errs); ctx.close()

    # 212. Tap a note.
    ctx, pg, errs = page('?show=scale&pos=1'); pg.evaluate("() => document.querySelector('.neck [data-fret=\"3\"]').closest('.contents').querySelectorAll('.fc')[3].click()"); wait(pg)
    c1 = T(pg, '.rdx .chip'); q1 = qp(pg.url).get('focus'); lit = pg.evaluate("() => [...new Set([...document.querySelectorAll('.neck:not(.mneck) .fdot')].map(e => e.textContent))]")
    ok('212. a tap lights one degree everywhere, named in the readout with an ✕', c1 == 'Picked 5' and q1 == '7' and lit == ['5'], (c1, q1, lit))
    pg.click('[role=radiogroup][aria-label=Labels] >> text=Letters'); wait(pg, 200); c2 = T(pg, '.rdx .chip'); pg.click('.rdx .chip'); wait(pg)
    ok('212. Letters names it by note; ✕ clears it', c2 == 'Picked G' and pg.locator('.rdx .chip').count() == 0 and 'focus' not in qp(pg.url) and pg.locator('.picks').count() == 0, (c2, pg.url)); ctx.close()

    # 213. Show all notes in Settings, per browser.
    ctx, pg, errs = page('?show=scale'); n0 = pg.locator('[data-other]').count(); pg.click('[data-settings]'); wait(pg, 200); pg.click('[data-allnotes]'); wait(pg, 200); pg.click('[data-done]'); wait(pg)
    n1 = pg.locator('[data-other]').count(); pg.reload(); wait(pg, 600); n2 = pg.locator('[data-other]').count()
    ok('213. Show all notes: in Settings, kept in the browser, not in the link, named under the neck', n0 == 0 and n1 == n2 == sum((o + f) % 12 not in (0, 2, 4, 5, 7, 9, 11) for o in OPEN for f in range(22)) and 'other' not in qp(pg.url) and 'all notes shown' in T(pg, '[data-named]'), (n0, n1, n2, pg.url)); ctx.close()

    # 218, 224. The lists.
    ctx, pg, errs = page(''); pg.click('[role=radiogroup][aria-label=List] >> text=Runs'); wait(pg)
    th = pg.evaluate("() => [...document.querySelectorAll('.ptable th')].map(e => e.textContent)"); cnt = T(pg, '[data-pcount]')
    ok('224. Runs are rows, with sorting and a Filter; no Rows / Cards switch', th == ['Path', 'Strings', 'Per string', 'Frets', 'Span', 'Shape'] and cnt == '38 runs' and pg.locator('[aria-label="Show as"]').count() == 0 and pg.locator('[data-lfilter]').count() == 1, (th, cnt))
    pg.click('[data-lfilter]'); wait(pg, 250); f = pg.evaluate("() => [...document.querySelectorAll('#lfilter .cap')].map(e => e.textContent)")
    pg.click('#lfilter [aria-label="Octaves"] >> text=2'); wait(pg, 200); pg.click('[data-done]'); wait(pg)
    ok('217. the Runs Filter holds Octaves, Strings and Span', f == ['Octaves', 'Strings', 'Span'] and qp(pg.url).get('oct') == '2' and pg.locator('.plist-h .chip').count() == 1, (f, pg.url))
    pg.click('.plist-h .chip'); wait(pg); rows = pg.evaluate("() => [...document.querySelectorAll('[data-row]')].map(r => [r.dataset.row, r.children[3].textContent])")
    far = max(rows, key=lambda r: int(r[1].split('–')[0])); pg.evaluate("i => document.querySelector(`[data-row=\"${i}\"]`).click()", far[0]); wait(pg, 900)
    a = pg.evaluate(PIN); lo = int(far[1].split('–')[0])
    inv = pg.evaluate("f => { const n = document.querySelector('.neck'), b = n.getBoundingClientRect(), r = n.querySelector(`[data-fret=\"${f}\"]`).getBoundingClientRect(); return r.left >= b.left - 2 && r.right <= b.right + 2 }", lo)
    ok('210. a run high on the neck swipes into view', inv, (far, inv))
    pg.evaluate("() => document.querySelector('.neck').scrollTo({ left: 0 })"); wait(pg, 500); pg.evaluate("i => document.querySelector(`[data-row=\"${i}\"]`).click()", far[0]); wait(pg, 900)
    ok('210. a tap on the chosen row brings it back', pg.evaluate("f => { const n = document.querySelector('.neck'), b = n.getBoundingClientRect(), r = n.querySelector(`[data-fret=\"${f}\"]`).getBoundingClientRect(); return r.left >= b.left - 2 && r.right <= b.right + 2 }", lo))
    one = next(r for r in rows if r[0].count('-') == 2 and len(r[0].split('-')[2]) == 1); pg.evaluate("i => document.querySelector(`[data-row=\"${i}\"]`).click()", one[0]); wait(pg, 900)
    okstep = True
    for _ in range(5):
        pg.click('[aria-label="Next note"]'); wait(pg, 600)
        okstep &= pg.evaluate("() => { const n = document.querySelector('.neck'), b = n.getBoundingClientRect(), r = n.querySelector('[data-step]').getBoundingClientRect(); return r.left >= b.left && r.right <= b.right }")
    ok(f'210. a one-string run ({one[1]}): each step of ‹ › stays in view', okstep)
    ok('174. Runs: the neck is pinned; 176. Positions: it is not', a['pinned'] and a['list'] == 'rows' and (pg.click('[role=radiogroup][aria-label=List] >> text=Positions'), wait(pg), not pg.evaluate(PIN)['pinned'])[2])
    pg.evaluate("() => document.querySelector('[data-card=w5]').scrollIntoView({ block: 'center' })"); wait(pg); pg.click('[data-card=w5]'); wait(pg, 900)
    ok('176. a card tap lights it on the neck and scrolls up to it', qp(pg.url).get('pos') == '5' and -2 <= pg.evaluate(PIN)['top'] <= 4 and not errs, (pg.url, pg.evaluate(PIN), errs[:1])); ctx.close()

    # 219. The familiar shape.
    fam = {('C', 'major'): 'x 3 2 0 1 0', ('A', 'major'): 'x 0 2 2 2 0', ('G', 'major'): '3 2 0 0 0 3', ('E', 'major'): '0 2 2 1 0 0', ('D', 'major'): 'x x 0 2 3 2', ('F', 'major'): '1 3 3 2 1 1', ('Bb', 'major'): 'x 1 3 3 3 1', ('Ab', 'major'): '4 6 6 5 4 4',
           ('Eb', 'major'): 'x 6 8 8 8 6', ('A', 'minor'): 'x 0 2 2 1 0', ('E', 'minor'): '0 2 2 0 0 0', ('D', 'minor'): 'x x 0 2 3 1', ('C', 'minor'): 'x 3 5 5 4 3', ('G', 'minor'): '3 5 5 3 3 3', ('B', 'dom7'): 'x 2 1 2 0 2', ('G', 'dom7'): '3 2 0 0 0 1',
           ('C', 'dom7'): 'x 3 2 3 1 0', ('C', 'maj7'): 'x 3 2 0 0 0', ('F', 'maj7'): 'x x 3 2 1 0', ('A', 'min7'): 'x 0 2 0 1 0', ('C', 'min7'): 'x 3 5 3 4 3', ('B', 'm7b5'): 'x 2 3 2 3 x', ('D', 'sus4'): 'x x 0 2 3 3', ('C', 'add9'): 'x 3 2 0 3 0'}
    ctx, pg, errs = page('?p=chord', 1280, 800); bad = {}
    for (r, q), fr in fam.items():
        pg.evaluate(NAV, f'?p=chord&chord=any&croot={r}' + (f'&cmode={q}' if q in ('major', 'minor') else f'&q={q}')); wait(pg, 60)
        s = T(pg, '[data-vsub]'); lit = pg.evaluate("() => document.querySelectorAll('[data-card][data-lit]').length")
        if fr not in s or lit != 1: bad[(r, q)] = s
    ok(f'219. {len(fam)} chords open on their familiar shape, its card lit', not bad, bad)
    allq = pg.evaluate("() => [...document.querySelectorAll('select[aria-label=\"Chord type\"] option')].map(o => o.value)"); none = []
    for r in TOK:
        for q in allq:
            pg.evaluate(NAV, f'?p=chord&chord=any&croot={r}' + (f'&cmode={q}' if q in ('major', 'minor') else f'&q={q}'))
            if pg.locator('[data-vpanel]').count() != 1: none.append((r, q))
    ok(f'219. all {12 * len(allq)} chords open on a voicing', not none and len(allq) == 19, none[:4])
    ok('224. Chord: cards only, the filter kept; Chord view, Chord, Labels', caps(pg) == ['Chord view', 'Chord', 'Labels'] and pg.locator('.ptable').count() == 0 and pg.locator('[data-lfilter]').count() == 1, caps(pg))
    pg.evaluate(NAV, '?p=chord'); first = pg.evaluate("() => [...document.querySelectorAll('[data-card] [data-frets]')].slice(0, 4).map(e => e.textContent)")
    ok('219. the known shapes lead the list', first[0] == 'x 3 2 0 1 0' and 'x 3 5 5 5 3' in first, first)
    pg.evaluate(NAV, '?p=chord&ctype=open'); labs = pg.evaluate("() => [...document.querySelectorAll('[data-card] .acard-foot')].map((e, i) => [document.querySelectorAll('[data-card] [data-frets]')[i].textContent, e.textContent])")
    ok('225. an open shape 12 frets up is not called Open position', len(labs) == 4 and all(('12 frets up' in t) == (min(int(x) for x in fr.split() if x != 'x') >= 12) for fr, t in labs), labs); ctx.close()
    ctx, pg, errs = page('?p=chord&cv=all&croot=A&cmode=minor&chord=any')
    ok('215. Arpeggio: its Position tiles join the chord controls', caps(pg) == ['Chord view', 'Chord', 'Position', 'Labels'], caps(pg))
    pg.click('.postiles >> text=E'); wait(pg, 700); ok('222. the tiles name shapes', T(pg, '[data-named]').startswith('E shape, frets 5–8') and pg.evaluate("() => [...document.querySelectorAll('.ptile')].map(e => e.textContent).join(' ')") == 'Off C A G E D All', T(pg, '[data-named]')); ctx.close()

    # 220. Start over.
    ctx, pg, errs = page('?key=G&show=scale&path=4-10-123'); pg.click('[role=radiogroup][aria-label=Labels] >> text=Letters'); wait(pg, 200); before = pg.url
    pg.click('[data-home]'); wait(pg, 500); a = (T(pg, '[data-summary]'), T(pg, '[data-named]'), qp(pg.url), opts(pg, 'Labels'), pg.evaluate("() => document.querySelector('[aria-label=Labels] [aria-checked=true]').textContent"), pg.evaluate("() => document.querySelector('.neck').scrollLeft"))
    ok('220. a tap on the name: the first view; Labels stays', a[0] == 'C major pentatonic' and a[1] == 'C shape, frets 0–3' and a[2] == {'pos': '1', 'labels': 'name'} and a[4] == 'Letters' and a[5] == 0, a)
    pg.go_back(); wait(pg, 500); ok('220. Back undoes it', pg.url == before, (pg.url, before))
    pg.click('[data-tab=harmony]'); wait(pg); pg.click('[data-more]'); wait(pg, 150); mi = pg.evaluate("() => [...document.querySelectorAll('[data-menu] [role=menuitem]')].map(e => e.textContent)"); pg.click('[data-mi=start]'); wait(pg, 500)
    ok('220. ⋯ holds Start over, Copy link, Help; Start over from another tab', mi == ['Start over', 'Copy link', 'Help'] and T(pg, '[data-summary]') == 'C major pentatonic' and not errs, (mi, errs[:1])); ctx.close()
    ctx, pg, errs = page('', init="localStorage.setItem('ft:theme','light');localStorage.setItem('ft:neck','S');"); pg.click('[data-home]'); wait(pg)
    ok('220. Settings stay', pg.evaluate("() => [document.documentElement.dataset.theme, localStorage.getItem('ft:neck')]") == ['light', 'S']); ctx.close()

    # 221. Harmony.
    ctx, pg, errs = page('?p=harmony&key=G')
    ok('221. Harmony: Key, Chords, Labels; the rest under one closed fold', [c for c in caps(pg)][:3] == ['Key', 'Chords', 'Labels'] and pg.evaluate("() => !document.querySelector('[data-fold]').open") and T(pg, '[data-fold] summary') == 'Strings and inversion', caps(pg))
    pg.click('.stripcell:nth-child(4)'); wait(pg); pg.click('[data-play]'); wait(pg, 700)
    ok('221. Play this chord: IV in G is C, x 3 2 0 1 0, on Chord · Voicing', 'x 3 2 0 1 0' in T(pg, '[data-vsub]') and qp(pg.url).get('croot') is None and qp(pg.url)['p'] == 'chord', (pg.url, T(pg, '[data-vsub]')))
    pg.go_back(); wait(pg, 500); ok('221. Back returns to Harmony', qp(pg.url).get('p') == 'harmony')
    pg.evaluate(NAV, '?p=harmony&mode=minor&key=A'); rn = pg.evaluate("() => [...document.querySelectorAll('.snum')].map(e => e.textContent)")
    pg.evaluate(NAV, '?p=harmony&mode=minor&key=A&chords=7'); r7 = pg.evaluate("() => [...document.querySelectorAll('.snum')].map(e => e.textContent)"); fold7 = T(pg, '[data-fold] summary')
    pg.evaluate(NAV, '?p=harmony&mode=minor&key=A&chords=7&minor=harmonic&deg=3'); rh = pg.evaluate("() => [...document.querySelectorAll('.snum')].map(e => e.textContent)"); dis = pg.locator('[data-play]').is_disabled()
    ok('225. minor-key numerals: ♭III, ♭VI, ♭VII', rn == ['i', 'ii°', '♭III', 'iv', 'v', '♭VI', '♭VII'] and r7[2] == '♭IIImaj7' and r7[5] == '♭VImaj7' and rh[2] == '♭III+maj7' and rh[5] == '♭VImaj7' and fold7 == 'Strings, inversion and type', (rn, r7, rh))
    ok('221. a chord outside the 19 types (maj7♯5): the button is off', dis and not errs, errs[:1]); ctx.close()

    # Old links on the page: removed values ignored, rewritten without them.
    for q, summ, gone in (('?key=E&show=scale&over=pmaj&oroot=A&onum=over', 'E Major / Ionian', 'over'), ('?key=G&range=w7-5&pos=2&str=24&other=shown', 'G major pentatonic', 'range'), ('?p=harmony&labels=nns&key=D', 'I · D major', 'labels'),
                          ('?p=chord&cview=rows&csort=span&croot=A&cmode=minor&chord=any', 'Am', 'cview'), ('?notes=ct&key=E', 'E major pentatonic', 'notes'), ('?dots=neutral&key=G', 'G major pentatonic', 'dots'), ('?p=atlas&atlas=identify', 'Tap a shape', 'atlas')):
        ctx, pg, errs = page(q); u = qp(pg.url); ok(f'links. {q} opens, rewritten without {gone}', T(pg, '[data-summary]') == summ and gone not in u and not errs, (T(pg, '[data-summary]'), pg.url, errs[:1])); ctx.close()
    ctx, pg, errs = page('?key=G&path=4-10-123'); ok('218. an old link to a run opens the Runs list with the run lit', pg.locator('tr.on[data-row="4-10-123"]').count() == 1 and qp(pg.url).get('list') == 'runs', pg.url); ctx.close()

    # Screens.
    for w, h, tile, fits in ((390, 844, 26, False), (834, 1194, 23, True), (1024, 768, 26, True), (1280, 800, 30, True), (1600, 900, 34, True)):
        ctx, pg, errs = page('', w, h); t = pg.evaluate("() => Math.max(...[...document.querySelectorAll('.neck:not(.mneck) .tile')].map(e => e.offsetWidth))"); s = pg.evaluate("() => { const n = document.querySelector('.neck'); return n.scrollWidth <= n.clientWidth + 1 }")
        ok(f'210. {w} × {h}: 21 frets, marker {t} px, ' + ('the whole neck fits' if fits else 'the neck swipes'), t == tile and s == fits and pg.evaluate("() => document.querySelectorAll('.neck:not(.mneck) .fnum').length") == 22 and pg.evaluate("() => document.documentElement.scrollWidth <= innerWidth + 1"), (t, s)); ctx.close()
    ctx, pg, errs = page('', init="localStorage.setItem('ft:hand','left');"); pg.click('[data-card=w4]'); wait(pg, 900)
    ok('left-handed: a position swipes into view on the mirrored neck', pg.evaluate("() => { const n = document.querySelector('.neck'), b = n.getBoundingClientRect(); return [...n.querySelectorAll('.fdot')].every(e => { const r = e.getBoundingClientRect(); return r.right > b.left && r.left < b.right }) }") and not errs, errs[:1]); ctx.close()
    ctx, pg, errs = page('', 844, 390); ok('a phone on its side opens with the neck at the top', abs(pg.evaluate(PIN)['top']) <= 2, pg.evaluate(PIN)); ctx.close()

    # C. The Chord finder.
    ctx, pg, errs = page('?p=identify')
    for t in ('4-3', '3-2', '2-2', '1-1', '0-0'): pg.click(f'[data-tap="{t}"]'); wait(pg, 80)
    al = pg.evaluate("() => [...document.querySelectorAll('[data-name] .iname-big')].map(e => e.textContent)")
    ok('211, 225. x32210 reads Am/C, C6 (no 5) under Also', T(pg, '[data-iname]') == 'Am/C' and al == ['C6 (no 5)'], (T(pg, '[data-iname]'), al))
    pg.click('[data-name]'); wait(pg); ok('211. a tap on another name makes it the name, and links hold it', T(pg, '[data-iname]') == 'C6 (no 5)' and qp(pg.url).get('iname') == 'C.add13' and pg.evaluate("() => document.querySelector('.itb [data-root]').textContent") == '1', pg.url)
    ok('Chord finder: Clear by the name, Labels; no Undo', caps(pg) == ['Labels'] and pg.locator('[data-clear]').count() == 1 and pg.locator('[data-undo]').count() == 0, caps(pg))
    pg.click('[data-clear]'); wait(pg); ok('211. nothing tapped: an instruction, not a name', T(pg, '[data-iname]') == 'Tap a shape' and pg.locator('[data-clear]').is_disabled())
    pg.click('[data-tap="2-0"]'); wait(pg, 120); n1 = T(pg, '[data-iname]'); pg.click('[data-tap="1-0"]'); wait(pg, 120); n2 = (T(pg, '[data-iname]'), T(pg, '[data-ifrets]')); pg.click('[data-tap="3-0"]'); wait(pg, 120); n3 = T(pg, '[data-iname]')
    pg.click('[data-bassed] summary'); wait(pg, 150); bs = pg.evaluate("() => [...document.querySelectorAll('.ibass li')].map(e => [...e.children].map(x => x.textContent))")
    ok('211. one note its name; two the interval; G B D is G', n1 == 'G' and n2[0] == 'G–B' and 'Major 3rd' in n2[1] and n3 == 'G/D', (n1, n2, n3))
    ok('211. If the bass plays: E gives Em7, C gives Cmaj7sus2 and Cmaj9 (no 3), A gives A9sus4', bs == [['E', 'Em7'], ['C', 'Cmaj7sus2 · Cmaj9 (no 3)'], ['A', 'A9sus4 (no 5)']], bs)
    same = 0
    for g, usual in GRIPS:
        pg.evaluate(NAV, '?p=identify&ishape=' + '.'.join(g)); nm = T(pg, '[data-iname]')
        if nm == usual or nm.replace(' (no 5)', '') == usual: same += 1
        else: diffs.append([g, usual, nm, pg.evaluate("() => [...document.querySelectorAll('[data-name] .iname-big')].map(e => e.textContent)")])
    ok(f'211. {len(GRIPS)} common grips named; {same} as the usual name, {len(diffs)} differ (listed for TC)', same >= 40, diffs)
    cut = []
    for w in (360, 390):
        pg.set_viewport_size({'width': w, 'height': 844})
        for g in ('3.2.1.0.1.2', '1.2.3.4.5.6', '2.1.3.x.4.5', '6.6.5.8.7.4', 'x.4.3.6.4.1'):
            pg.evaluate(NAV, '?p=identify&ishape=' + g)
            c = pg.evaluate("() => { const e = document.querySelector('[data-iname]'); return [e.textContent, e.scrollWidth <= e.clientWidth + 1, document.documentElement.scrollWidth <= innerWidth + 1] }")
            if not (c[1] and c[2]): cut.append((w, g, c))
    ok('211. long names wrap, never cut', not cut, cut)
    words = []
    for q in ('?p=identify', '?p=identify&ishape=0.1.2.3.x.x', '?p=identify&ishape=x.3.2.0.1.0', '?p=identify&ishape=x.x.x.0.0.x', '?p=identify&ishape=x.x.x.7.7.7'):
        pg.evaluate(NAV, q); t = pg.inner_text('body')
        words += [(q, x) for x in ('No chord', 'No name', 'No match', '9th, 11th') if x in t]
    ok('211. "No chord", "No name" and "No match" are gone', not words, words)
    pg.set_viewport_size({'width': 390, 'height': 844}); pg.evaluate(NAV, '?p=identify&ishape=x.3.2.0.1.0'); tot = pg.locator('[data-tochords]').count(); pg.evaluate(NAV, '?p=identify&ishape=x.3.2.3.3.x'); ok('211. a chord outside the 19 types has no voicing list (C9)', tot == 1 and pg.locator('[data-ishapes]').count() == 0 and T(pg, '[data-iname]') == 'C9 (no 5)')
    ok('no errors (Chord finder)', not errs, errs[:2]); ctx.close()

    # Help.
    ctx, pg, errs = page(''); pg.click('[data-more]'); wait(pg, 150); pg.click('[data-mi=help]'); wait(pg); pg.evaluate("() => document.querySelectorAll('details.hsec').forEach(d => d.open = true)"); h = pg.inner_text('[data-help]')
    head = h.split('Changes')[0]
    ok('Help matches: no Over, Frets zoom, Octave up, tour, Degrees, window', not any(x in head for x in ('Over on', 'zooms', 'Octave up', 'tour', 'Degree in key', 'window', 'Position 1', 'R 3 5')) and 'v0.65' in h and 'Start over' in head and pg.locator('[data-helpintro]').count() == 0, [x for x in ('Over on', 'zooms', 'Octave up', 'tour', 'Degree in key', 'window', 'Position 1', 'R 3 5') if x in head])
    ex = []
    for i, want in enumerate(('C major pentatonic', 'C7', 'I · C major')):
        if i: pg.click('[data-more]'); wait(pg, 150); pg.click('[data-mi=help]'); wait(pg)
        pg.locator('#help-examples button').nth(i).click(); wait(pg); ex.append(T(pg, '[data-summary]') == want)
    ok('Help: its three Examples open', ex == [True] * 3 and not errs, (ex, errs[:1])); ctx.close()

    # Offline after one visit.
    ctx, pg, errs = page('', 1280, 800); pg.evaluate("() => navigator.serviceWorker.ready.then(() => true)"); wait(pg, 1200); ctx.set_offline(True); pg.reload(); wait(pg, 800)
    ok('offline after one visit', pg.locator('.neck .fdot').count() > 10); ctx.close()
    b.close()
finally: srv.kill()
bad = [r for r in res if not r[1]]
print(f'{len(res) - len(bad)} / {len(res)} passed')
for d in diffs: print('  grip', *d)
if OUT: json.dump({'passed': len(res) - len(bad), 'of': len(res), 'checks': [[n, c, '' if c else str(i)[:400]] for n, c, i in res], 'grips_that_differ': diffs}, open(OUT, 'w'), indent=1, ensure_ascii=False)
sys.exit(1 if bad else 0)
