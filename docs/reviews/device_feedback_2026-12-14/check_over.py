# Over round (13 Dec 2026, v0.61): Over on the Scale tab (HANDOFF §4 items 45–48, 82–85, 125, 129; 91 a step 2) and TC's three
# 13 Dec layout notes (the readout's ‹ › at its left, the run's › beside its notes, window letters underlined).
#  A. An independent model (Python; formulas typed here, nothing read from the app) of every tile on the full neck with Over on:
#     its class (shared · scale only · Over only · none), its size and its label, for Numbers from Scale root and Over root, with
#     and without a Strings filter; and the relation line's groups and degrees.
#  B. Behavior: Over: None leaves the neck as v0.60 drew it (markup compared), links and redirects, the controls' states,
#     Degree in key, Highlight and Dot color while Over is on, saved views, Back, the readout's arrows, the step chips, pinning.
#  C. Contrast of Over's marks in the four themes, from computed values.
# Device-feedback round (14 Dec 2026, v0.63), re-run against v0.62 with these expectations moved: B1 compares the neck with
# v0.62's for the same link less its dots value (item 177: a Neutral link opens as CAGED, so its neck is v0.62's CAGED neck);
# B4 opens Show (Filter to v0.62, item 178 a); B5 Dot color is gone; B12 ☆ and Saved are gone (item 180), so the link alone
# keeps Over; B15 the step chips mark their window by a color bar under the note, without letters (item 179); B16 the neck and
# the readout's first row stay pinned at 390 × 844 with Over on (item 174 a). The model (A), B2–B3, B6–B11, B13, B14, B17–B20,
# D and C are unchanged.
# Usage: python3 check_over.py <dist/fretboard v0.63> <dist/fretboard v0.62> [out.json]
import json, subprocess, sys, time
from urllib.parse import urlparse, parse_qs
from playwright.sync_api import sync_playwright
NEW, OLD = sys.argv[1], sys.argv[2]
OUT = sys.argv[3] if len(sys.argv) > 3 else None
qp = lambda url: {k: v[0] for k, v in parse_qs(urlparse(url).query).items()}
res = []
def ok(name, cond, info=''): res.append((name, bool(cond), info)); print(('PASS ' if cond else 'FAIL ') + name + ('' if cond else '  ' + str(info)[:300]), flush=True)

# ---- A. The model -------------------------------------------------------------------------------------------------------
OPEN = [4, 11, 7, 2, 9, 4]                    # strings 1–6: e B G D A E
STD = ['R', '♭2', '2', '♭3', '3', '4', '♭5', '5', '♭6', '6', '♭7', '7']
def names(ivs, over=None):
    d = dict(zip(range(12), STD)); d.update(over or {}); return {i: d[i] for i in ivs}
# The Scale tab's scales: link part, intervals with their names, and the scale's chord (its 1 3 5 7, or the chord it goes over).
SCALES = {
  'pmaj':   ('show=pentatonic', names([0, 2, 4, 7, 9]), {0, 4, 7}),
  'pmin':   ('show=pentatonic&mode=minor', names([0, 3, 5, 7, 10]), {0, 3, 7, 10}),
  'bmaj':   ('show=blues', names([0, 2, 3, 4, 7, 9]), {0, 4, 7}),
  'ionian': ('show=scale', names([0, 2, 4, 5, 7, 9, 11]), {0, 4, 7, 11}),
  'dorian': ('show=scale&mode=minor&scale=dorian', names([0, 2, 3, 5, 7, 9, 10]), {0, 3, 7, 10}),
  'lydian': ('show=scale&scale=lydian', names([0, 2, 4, 6, 7, 9, 11], {6: '♯4'}), {0, 4, 7, 11}),
  'altered': ('show=scale&scale=altered', names([0, 1, 3, 4, 6, 8, 10], {3: '♯2', 8: '♯5'}), {0, 4, 10}),
  'whole':  ('show=scale&scale=whole', names([0, 2, 4, 6, 8, 10], {6: '♯4', 8: '♯5'}), {0, 4, 8, 10}),
}
# Over sets: link token, intervals with their names.
OVERS = {
  'major': names([0, 4, 7]), 'minor': names([0, 3, 7]), 'dom7': names([0, 4, 7, 10]), 'aug': names([0, 4, 8], {8: '♯5'}),
  'add9': names([0, 2, 4, 7], {2: '9'}), 'm7b5': names([0, 3, 6, 10]), 'pmaj': names([0, 2, 4, 7, 9]), 'pmin': names([0, 3, 5, 7, 10]),
  'dorian': names([0, 2, 3, 5, 7, 9, 10]), 'altered': names([0, 1, 3, 4, 6, 8, 10], {3: '♯2', 8: '♯5'}),
}
TOK = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Fs', 'G', 'Ab', 'A', 'Bb', 'B']
MINOR_TOK = ['C', 'Cs', 'D', 'Eb', 'E', 'F', 'Fs', 'G', 'Gs', 'A', 'Bb', 'B']

def model(key, sk, ov, oroot, num, strs=None):
    """{(s, f): (kind, big, label)} on frets 0–21; kind: both | so | oo | dim | none."""
    _, sc, ct = SCALES[sk]
    oset = {i: STD[i] for i in ct} if ov == 'ct' else OVERS[ov]
    oroot = key if ov == 'ct' else oroot
    out = {}
    for s in range(6):
        for f in range(22):
            pc = (OPEN[s] + f) % 12; iv = (pc - key) % 12; oi = (pc - oroot) % 12
            in_s, in_o = iv in sc, oi in oset
            on = strs is None or strs[0] <= s <= strs[1]
            if num == 'over' and ov != 'ct': lab = oset.get(oi, STD[oi])
            else: lab = sc[iv] if in_s else STD[iv]
            if in_s: kind = ('both' if in_o else 'so') if on else 'dim'
            elif in_o: kind = 'oo' if on else 'none'
            else: kind = 'none'
            big = kind in ('both', 'oo') or (in_s and iv == 0 and on)
            out[(s, f)] = (kind, big, lab if kind != 'none' else '')
    return out

def rel_model(key, sk, ov, oroot, num):
    _, sc, ct = SCALES[sk]
    oset = {i: STD[i] for i in ct} if ov == 'ct' else OVERS[ov]
    oroot = key if ov == 'ct' else oroot
    frm = oroot if num == 'over' else key
    g = {'both': [], 'so': [], 'oo': []}
    for pc in sorted(range(12), key=lambda p: (p - frm) % 12):
        iv, oi = (pc - key) % 12, (pc - oroot) % 12
        lab = oset.get(oi, STD[oi]) if (num == 'over' and ov != 'ct') else (sc[iv] if iv in sc else STD[iv])
        if iv in sc: g['both' if oi in oset else 'so'].append(lab)
        elif oi in oset: g['oo'].append(lab)
    return {k: ' '.join(v) for k, v in g.items() if v}

READ = r"""() => {
  const rows = [...document.querySelectorAll('.neck:not(.mneck) .ngrid > .contents')];
  const out = [];
  rows.forEach((row, s) => [...row.querySelectorAll(':scope > .fc')].forEach((c, i) => {
    const t = c.querySelector('button.tile'), o = c.querySelector('[data-overonly]');
    const kind = o ? 'oo' : !t ? 'none' : !t.classList.contains('fdot') ? 'dim' : t.style.background.includes('--n-ct') ? 'both' : t.style.background.includes('--n-other') ? 'so' : 'other:' + t.style.background;
    const el = o || t; out.push([s, i, kind, el ? Math.round(parseFloat(el.style.width)) : 0, el ? el.textContent.trim() : '']);
  }));
  const rel = {}; document.querySelectorAll('[data-relline] [data-rel]').forEach((e) => { const m = /\(([^)]*)\)\s*$/.exec(e.textContent.trim()); rel[e.dataset.rel] = m ? m[1] : '?'; });
  return { cells: out, rel, tiles: [...new Set([...document.querySelectorAll('.neck .tile')].map((t) => Math.round(parseFloat(t.style.width))))] };
}"""
NAV = "q => { history.pushState(null, '', location.pathname + q); dispatchEvent(new PopStateEvent('popstate')); return new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))) }"

def serve(d, port): return subprocess.Popen(['python3', '-m', 'http.server', str(port), '-d', d], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
srv = [serve(NEW, 8861), serve(OLD, 8862)]; time.sleep(1)
try:
  with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
    def page(q='', w=1280, h=800, port=8861, store=None):
        mob = w < 700
        ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1, is_mobile=mob, has_touch=mob)
        if store: ctx.add_init_script(store)
        pg = ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'accounts.google' not in m.text else None)
        pg.goto(f'http://localhost:{port}/{q}'); pg.wait_for_timeout(700)
        return ctx, pg, errs

    # A. Model: 12 keys × 8 scales × (Scale's chord + 10 sets on 3 roots) × Numbers from, Full neck; then Strings 2–4.
    ctx, pg, errs = page('?range=0-21')
    states = bad = cells = 0; first_bad = []; rel_bad = []
    for key in range(12):
        for sk, (part, sc, ct) in SCALES.items():
            ktok = (MINOR_TOK if 'mode=minor' in part else TOK)[key]
            for ov in ['ct'] + list(OVERS):
                for oroot in ([key] if ov == 'ct' else [key, (key + 5) % 12, (key + 7) % 12]):
                    for num in ('scale', 'over'):
                        if ov == 'ct' and num == 'over': continue
                        strs = (1, 3) if (key + len(ov)) % 5 == 0 else None
                        q = f'?key={ktok}&{part}&range=0-21&over={ov}' + (f'&oroot={TOK[oroot]}' if ov != 'ct' else '') + ('&onum=over' if num == 'over' else '') + ('&str=24' if strs else '')
                        pg.evaluate(NAV, q); d = pg.evaluate(READ); states += 1
                        m = model(key, sk, ov, oroot, num, strs)
                        big_px = max(d['tiles']) if d['tiles'] else 0
                        for s, f, kind, w, lab in d['cells']:
                            cells += 1
                            ek, ebig, elab = m[(s, f)]
                            # an open square keeps its label (muted); the model's label for it is the scale's name
                            good = kind == ek and (kind == 'none' or (lab == elab and ((w == big_px) == ebig or kind == 'dim')))
                            if not good:
                                bad += 1
                                if len(first_bad) < 8: first_bad.append((q, s + 1, f, kind, w, lab, ek, ebig, elab))
                        er = rel_model(key, sk, ov, oroot, num)
                        if d['rel'] != er and len(rel_bad) < 8: rel_bad.append((q, d['rel'], er))
                        elif d['rel'] != er: rel_bad.append(None)
    ok(f'A. model: every tile on {states} states ({cells} cells): class, size, label', bad == 0, first_bad)
    ok('A. model: relation line groups and degrees on every state', not rel_bad, rel_bad[:8])
    ok('A. no errors (model run)', not errs, errs[:3]); ctx.close()

    # B. Behavior.
    # B1. Over: None draws the neck v0.62 drew (markup), for links without Over, on every tab with a neck; v0.62 is given the link
    # without its dots value (v0.63: dots are always CAGED), so a Neutral link must draw v0.62's CAGED neck.
    links = ['', '?key=G', '?key=E&show=scale', '?key=A&show=scale&mode=minor&scale=dorian&pos=3', '?key=D&show=blues&pos=all', '?key=C&str=24&other=shown',
             '?key=F&labels=name&dots=neutral', '?key=B&show=scale&scale=altered&pos=1', '?key=G&focus=0.4', '?key=E&show=blended&pos=2&range=0-15',
             '?key=Eb&show=pentatonic&mode=minor&range=w5-3', '?p=chord&cv=all&chord=any&croot=G&q=dom7', '?p=chord&cv=all&croot=A&q=min7&pos=2&focus=3',
             '?p=harmony&hv=chords&key=D', '?key=A&show=scale&pos=1&labels=none', '?key=C&show=scale&scale=whole&pos=all&dots=neutral']
    same = diff = 0; diffs = []
    for w in (390, 1280):
        for q in links:
            outs = []
            for port in (8861, 8862):
                qq = q if port == 8861 else ('?' + '&'.join(x for x in q[1:].split('&') if not x.startswith('dots=')) if q else q).rstrip('?')
                c2, p2, e2 = page(qq, w, 844 if w < 700 else 800, port)
                outs.append(p2.evaluate("() => [...document.querySelectorAll('.neck')].map(n => n.outerHTML).join('|')")); c2.close()
            if outs[0] == outs[1]: same += 1
            else: diff += 1; diffs.append((w, q))
    ok(f'B1. Over: None: neck markup identical to v0.62 ({same + diff} links × widths; Neutral links as CAGED)', diff == 0, diffs)

    # B2. notes=ct (Highlight: Chord tones, to v0.60) opens Over: Scale's chord; the link is rewritten.
    ctx, pg, errs = page('?key=E&show=scale&notes=ct', 390, 844)
    u = qp(pg.url)
    ok("B2. notes=ct opens as over=ct", u.get('over') == 'ct' and 'notes' not in u and 'oroot' not in u and 'onum' not in u, pg.url)
    ok('B2. readout names the scale\'s chord', 'over Emaj7' in pg.inner_text('[data-oversum]'), pg.inner_text('[data-oversum]'))
    ok('B2. Over menu reads Scale\'s chord; Root disabled on the scale root; Numbers from shown',
       pg.eval_on_selector('[aria-label="Over: chord or scale"]', 'e => e.value') == 'ct' and pg.eval_on_selector('[aria-label="Over root"]', 'e => e.disabled && e.selectedOptions[0].textContent') == 'E'
       and pg.locator('[data-onum]').count() == 1, None)
    ctx.close()
    # B3. Help's Example "Chord tones in the scale" opens Over: Scale's chord.
    ctx, pg, errs = page('?key=G', 1280, 800)
    pg.click('[data-more]'); pg.wait_for_timeout(150); pg.click('[data-mi="help"]'); pg.wait_for_timeout(300)
    pg.get_by_role('button', name='Chord tones in the scale').click(); pg.wait_for_timeout(400)
    u = qp(pg.url); ok('B3. Example "Chord tones in the scale" → over=ct', u.get('over') == 'ct' and u.get('show') == 'scale', pg.url); ctx.close()
    # B4–B6. Highlight, Dot color and the ruler.
    ctx, pg, errs = page('?key=E&range=0-21', 1280, 800)
    pg.click('[data-showbtn]'); pg.wait_for_timeout(300)
    hl = pg.evaluate("() => [...document.querySelectorAll('[data-sheet=show] [aria-label=Highlight] .seg')].map(e => [e.textContent, e.disabled])")
    ok('B4. Highlight on the Scale tab: All · Pick (Chord tones went into Over)', [h[0] for h in hl] == ['All', 'Pick'] and not any(h[1] for h in hl), hl)
    pg.click('[data-done]'); pg.wait_for_timeout(200)
    dot0 = pg.evaluate("() => [...document.querySelectorAll('[aria-label=\"Dot color\"] .seg')].map(e => [e.disabled, e.getAttribute('aria-checked')])")
    ruler0 = pg.evaluate("() => [...document.querySelectorAll('.neck [data-ruler]')].filter(e => e.dataset.on).length")
    pg.select_option('[aria-label="Over: chord or scale"]', 'pmaj'); pg.wait_for_timeout(300)
    dot1 = pg.evaluate("() => [...document.querySelectorAll('[aria-label=\"Dot color\"] .seg')].map(e => [e.disabled, e.getAttribute('aria-checked')])")
    ruler1 = pg.evaluate("() => [...document.querySelectorAll('.neck [data-ruler]')].filter(e => e.dataset.on).length")
    ok('B5. Dot color: gone (item 177), with Over on or off', dot0 == [] and dot1 == [] and pg.locator('[aria-label="Dot color"]').count() == 0, (dot0, dot1))
    ok('B6. ruler: window colors with Over: None (97 a); gray with Over on', ruler0 > 0 and ruler1 == 0, (ruler0, ruler1))
    u = qp(pg.url); ok('B6. a set from None takes the key\'s root (E)', u.get('over') == 'pmaj' and u.get('oroot') == 'E', pg.url)
    pg.click('[data-showbtn]'); pg.wait_for_timeout(300)
    hl = pg.evaluate("() => [...document.querySelectorAll('[data-sheet=show] [aria-label=Highlight] .seg')].map(e => e.disabled)")
    ok('B4. Highlight off while Over is on', hl == [True, True] and 'Off while Over is on.' in pg.inner_text('[data-sheet=show]'), hl)
    pg.click('[data-done]'); pg.wait_for_timeout(200)
    url0 = pg.url; pg.locator('.neck .fdot').first.click(); pg.wait_for_timeout(200)
    ok('B9. a dot tap picks nothing while Over is on', pg.url == url0, (url0, pg.url))
    pg.goto('http://localhost:8861/?key=E&over=pmaj&oroot=A&pos=2&range=0-21'); pg.wait_for_timeout(600)
    lit = pg.evaluate("() => [...document.querySelectorAll('.neck [data-ruler]')].filter(e => e.dataset.on).map(e => e.dataset.ruler)")
    # Over-only notes inside Position 2 A only: each dashed tile's fret lies in a lit span's frets.
    span = pg.evaluate("""() => { const sp = [...document.querySelectorAll('.neck [data-ruler][data-on]')].map(e => e.style.gridColumn.split('/').map(x => +x.trim()));
      const rows = [...document.querySelectorAll('.neck .ngrid > .contents')]; const oo = [];
      rows.forEach((r, s) => [...r.querySelectorAll(':scope > .fc')].forEach((c, i) => { if (c.querySelector('[data-overonly]')) oo.push(i) }));
      return { sp, oo } }""")
    # a span's grid columns run from fret a + 2 to fret z + 3 (exclusive), the first fret column being 2 (neck.jsx rulerCells)
    inside = all(any(a - 2 <= f <= z - 3 for a, z in span['sp']) for f in span['oo'])
    ok('B6. Over with Position 2: the A window lit; Over-only notes only inside it', set(lit) == {'2 A'} and span['oo'] and inside, (lit, span))
    ctx.close()
    # B7. Degree in key.
    ctx, pg, errs = page('?key=E&over=pmaj&oroot=A', 390, 844)
    cells_ = pg.evaluate("() => [...document.querySelectorAll('[data-degrow] .seg')].map(e => [e.textContent, e.getAttribute('aria-label'), e.getAttribute('aria-checked')])")
    ok('B7. Degree in key: I–vii° with names, none lit for a scale', [c[0] for c in cells_] == ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'] and cells_[4][1] == 'V: B major' and cells_[6][1] == 'vii°: D♯ diminished' and all(c[2] == 'false' for c in cells_), cells_)
    pg.locator('[data-degrow] .seg').nth(4).click(); pg.wait_for_timeout(300)
    u = qp(pg.url)
    ok('B7. V sets Over to B major, lit', u.get('over') == 'major' and u.get('oroot') == 'B' and pg.locator('[data-degrow] .seg').nth(4).get_attribute('aria-checked') == 'true', pg.url)
    ok('B7. readout: E major pentatonic · over B major', pg.inner_text('[data-oversum]') == 'over B major', pg.inner_text('[data-oversum]'))
    # v0.63 (item 174 a): the neck and the readout's first row stay pinned; the rest (relation line, Degree in key) is pinned
    # too only while the whole block takes 60 % of the window or less.
    st16 = pg.evaluate("() => { const b = document.querySelector('.boardwrap'), m = document.querySelector('.rdmore'); return [b.dataset.stick, m.dataset.stick !== undefined, Math.round(100 * (b.offsetHeight + m.offsetHeight) / innerHeight)] }")
    ok('B16. pinned at 390 × 844 with Over on (the neck and its first row; the rest while the block fits 60 %)', st16[0] in ('all', 'neck') and (st16[0] == 'all') == (st16[2] <= 60) and st16[1] == (st16[0] == 'all'), st16)
    pg.goto('http://localhost:8861/?key=A&mode=minor&over=minor&oroot=D'); pg.wait_for_timeout(500)
    cells_ = pg.evaluate("() => [...document.querySelectorAll('[data-degrow] .seg')].map(e => [e.textContent, e.getAttribute('aria-checked')])")
    ok('B7. minor key: i ii° III iv v VI ♭VII; iv lit for D minor', [c[0] for c in cells_] == ['i', 'ii°', 'III', 'iv', 'v', 'VI', '♭VII'] and cells_[3][1] == 'true', cells_)
    pg.goto('http://localhost:8861/?key=Db&over=major&oroot=Fs'); pg.wait_for_timeout(500)
    ok('B7. a root in the key is spelled as the key spells it (D♭: IV is G♭)', pg.inner_text('[data-oversum]') == 'over G♭ major', pg.inner_text('[data-oversum]'))
    pg.goto('http://localhost:8861/?key=E'); pg.wait_for_timeout(500)
    ok('B7. Degree in key absent with Over: None; Root and Numbers from hidden', pg.locator('[data-degrow]').count() == 0 and pg.locator('[aria-label="Over root"]').count() == 0 and pg.locator('[data-onum]').count() == 0, None)
    ctx.close()
    # B8. Over clears Pick; B11 a Key change keeps Over; B13 Back.
    ctx, pg, errs = page('?key=E&focus=4&range=0-21', 1280, 800)
    pg.select_option('[aria-label="Over: chord or scale"]', 'dom7'); pg.wait_for_timeout(300)
    u = qp(pg.url); ok('B8. Over on clears Pick (focus)', 'focus' not in u and u.get('over') == 'dom7', pg.url)
    pg.select_option('[aria-label="Over root"]', '9'); pg.wait_for_timeout(200)
    pg.select_option('select.key', '7'); pg.wait_for_timeout(300)
    u = qp(pg.url); ok('B11. a Key change keeps Over (A7 over G)', u.get('over') == 'dom7' and u.get('oroot') == 'A' and u.get('key') == 'G', pg.url)
    pg.click('[data-onum] .seg:nth-child(2)'); pg.wait_for_timeout(200)
    ok('B19. onum=over written', qp(pg.url).get('onum') == 'over', pg.url)
    pg.select_option('[aria-label="Over: chord or scale"]', 'none'); pg.wait_for_timeout(200)
    u = qp(pg.url); ok('B19. Over: None writes no Over field', not any(k in u for k in ('over', 'oroot', 'onum')), pg.url)
    ctx.close()
    ctx, pg, errs = page('?key=E', 1280, 800)
    pg.click('[data-tab="chord"]'); pg.wait_for_timeout(200); pg.click('[data-tab="scale"]'); pg.wait_for_timeout(200)
    pg.select_option('[aria-label="Over: chord or scale"]', 'pmin'); pg.wait_for_timeout(200)
    pg.click('[data-tab="chord"]'); pg.wait_for_timeout(200); pg.go_back(); pg.wait_for_timeout(400)
    ok('B13. Back to the Scale tab restores Over', qp(pg.url).get('over') == 'pmin' and pg.locator('[data-relline]').count() == 1, pg.url)
    ok('B17. no errors (behavior pages)', not errs, errs[:3]); ctx.close()
    # B12. Saved is gone (v0.63, item 180): no ☆; the link (Copy link) keeps Over, and a link with Over reopens it.
    ctx, pg, errs = page('?key=E&over=pmaj&oroot=A&range=0-21', 1280, 800)
    ok('B12. no ☆ in the readout', pg.locator('[data-star], .star').count() == 0)
    link = pg.url.split('/', 3)[3]; ctx.close()
    ctx, pg, errs = page(link, 390, 844)
    u = qp(pg.url); ok('B12. the view\'s link reopens with Over', u.get('over') == 'pmaj' and u.get('oroot') == 'A' and u.get('key') == 'E' and 'over A major pentatonic' in pg.inner_text('[data-oversum]'), pg.url); ctx.close()
    # B18. The 2 Dec record's relation lines (its Fact table), word for word.
    EX = [('?key=E&over=pmaj&oroot=A', 'Shared E F♯ B C♯ (R 2 5 6); Scale only G♯ (3); Over only A (4)'),
          ('?key=A&over=pmin&oroot=A', 'Shared A E (R 5); Scale only B C♯ F♯ (2 3 6); Over only C D G (♭3 4 ♭7)'),
          ('?key=E&over=major&oroot=B&onum=over', 'Shared B F♯ (R 5); Scale only C♯ E G♯ (2 4 6); Over only D♯ (3)'),
          ('?key=E&over=major&oroot=A&onum=over', 'Shared C♯ E (3 5); Scale only B F♯ G♯ (2 6 7); Over only A (R)')]
    ctx, pg, errs = page('', 390, 844)
    for q, want in EX:
        pg.goto(f'http://localhost:8861/{q}'); pg.wait_for_timeout(400)
        got = pg.evaluate("() => document.querySelector('[data-relline]').textContent.replace(/\\s+/g, ' ').trim()")
        ok(f'B18. relation line {q}', got == want, (got, want))
    ctx.close()
    # B14. The readout's ‹ › at its left end, under the neck's left edge (Scale and Chord · Voicing), at 390 and 1,280.
    for w in (390, 1280):
        for q, lab in (('?key=G', 'Previous row'), ('?p=chord&cv=voicing', 'Previous voicing')):
            ctx, pg, errs = page(q, w, 844 if w < 700 else 800)
            g = pg.evaluate(f"""() => {{ const rd = document.querySelector('.readout'), n = document.querySelector('.neck'), a = rd.querySelector('[aria-label="{lab}"]');
              return {{ first: rd.firstElementChild.classList.contains('rd-n'), dx: Math.round(a.getBoundingClientRect().left - n.getBoundingClientRect().left),
                        dt: Math.round(a.getBoundingClientRect().top - rd.getBoundingClientRect().top) }} }}""")
            ok(f'B14. {lab} at the readout\'s left, {w} px', g['first'] and 0 <= g['dx'] <= 10 and g['dt'] <= 20, g); ctx.close()
    # B15. Step chips: › follows the last note; each note's window marked by its color as a bar under the note (split where two
    # windows share it), no letters (v0.63, item 179).
    for w in (390, 1280):
        ctx, pg, errs = page('?key=G', w, 844 if w < 700 else 800)
        pg.click('button[aria-label="Next row"]'); pg.wait_for_timeout(400)
        g = pg.evaluate("""() => { const box = document.querySelector('.pstep-chips'), chips = [...box.querySelectorAll('.pchip')], nx = document.querySelector('[data-psteps] [aria-label="Next note"]');
          const last = chips[chips.length - 1].getBoundingClientRect(), fits = box.scrollWidth <= box.clientWidth + 1;
          const col = (v) => { const d = document.createElement('i'); d.style.color = `var(${v})`; document.body.append(d); const c = getComputedStyle(d).color; d.remove(); return c };
          const tags = chips.map(c => { const a = getComputedStyle(c, '::after'), wl = c.dataset.win || '';
            return [wl, wl.length === 1 ? a.backgroundColor === col('--c-' + wl) : a.backgroundImage.includes(col('--c-' + wl[0])) && a.backgroundImage.includes(col('--c-' + wl[1])), a.height] });
          return { fits, gap: Math.round(nx.getBoundingClientRect().left - (fits ? last.right : box.getBoundingClientRect().right)), tags, box: document.querySelectorAll('.pwin, .pwl').length } }""")
        good_tags = all(t[0] and all(ch in 'CAGED' for ch in t[0]) and t[1] and t[2] == '3px' for t in g['tags'])
        ok(f'B15. step chips at {w}: › within 12 px of the notes; a bar in the window color under each note, split for two; no letters', 0 <= g['gap'] <= 12 and good_tags and g['box'] == 0, g)
        ctx.close()
    # D. Every Over title line ("over" and the set's name: 12 roots × 38 sets, and Scale's chord on 15 scales) on one line in the
    # readout at 360 and 390 px, with nothing chosen and with a row chosen (Whole neck in the readout).
    for w in (360, 390):
        ctx, pg, errs = page('?key=C', w, 780 if w == 360 else 844)
        types = pg.evaluate("() => [...document.querySelector('[aria-label=\"Over: chord or scale\"]').options].map(o => o.value).filter(v => v !== 'none' && v !== 'ct')")
        wrap = []; n = 0
        for t in types:
            for r in range(12):
                pg.evaluate(NAV, f'?key=C&over={t}&oroot={TOK[r]}'); n += 1
                l = pg.evaluate("() => { const e = document.querySelector('[data-oversum]'); const rg = document.createRange(); rg.selectNodeContents(e); return [e.textContent, new Set([...rg.getClientRects()].map(q => Math.round(q.top))).size] }")
                if l[1] > 1: wrap.append(l[0])
        for sc in ('pentatonic', 'blues', 'blended') + tuple('scale&scale=' + k for k in ('ionian', 'dorian', 'phrygian', 'lydian', 'mixolydian', 'aeolian', 'locrian', 'harmonic', 'melodic', 'lyddom', 'altered', 'phrdom', 'dimhw', 'dimwh', 'whole')):
            pg.evaluate(NAV, f'?key=Fs&show={sc}&over=ct'); n += 1
            l = pg.evaluate("() => { const e = document.querySelector('[data-oversum]'); const rg = document.createRange(); rg.selectNodeContents(e); return [e.textContent, new Set([...rg.getClientRects()].map(q => Math.round(q.top))).size] }")
            if l[1] > 1: wrap.append(l[0])
        # v0.62: at 360 px the two diminished scales' names wrapped (24 names) beside ☆; v0.63 (item 180: ☆ gone) gives the title
        # column that room, so every name fits on one line at both widths with nothing chosen. With a row chosen, Whole neck shares
        # the title line (item 181): measure_titles.py counts those.
        ok(f'D. Over title line on one line at {w} px ({n} names, nothing chosen)', not wrap, sorted(set(wrap))[:6])
        ctx.close()
    # B20. The Over menu: None, Scale's chord, 19 chords, 19 scales.
    ctx, pg, errs = page('?key=C', 390, 844)
    m = pg.evaluate("() => { const s = document.querySelector('[aria-label=\"Over: chord or scale\"]'); return [s.options.length, [...s.querySelectorAll('optgroup')].map(g => [g.label, g.children.length])] }")
    ok('B20. Over menu: None, Scale\'s chord, Chords 19, Scales 19', m == [40, [['Chords', 19], ['Scales', 19]]], m); ctx.close()

    # C. Contrast of Over's marks, four themes (computed colors): the dashed outline and its label on the board; the relation
    # line's text and swatches on the readout's panel; shared and scale-only labels on their fills.
    def lum(c):
        r, g, b_ = [x / 255 for x in c[:3]]
        f = lambda v: v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4
        return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b_)
    cr = lambda a, b_: (max(lum(a), lum(b_)) + 0.05) / (min(lum(a), lum(b_)) + 0.05)
    rgb = lambda s: [float(x) for x in s[s.index('(') + 1:-1].split(',')][:3]
    for th in ('light', 'dark', 'stage', 'contrast'):
        ctx, pg, errs = page('?key=E&over=pmaj&oroot=A&range=0-21', 1280, 800, store=f"localStorage.setItem('ft:theme','{th}')")
        v = pg.evaluate(r"""() => { const o = document.querySelector('[data-overonly]'), cs = getComputedStyle(o), board = getComputedStyle(document.querySelector('.neck')).backgroundColor;
          const sh = [...document.querySelectorAll('.neck .fdot')].find(t => t.style.background.includes('--n-ct')), so = [...document.querySelectorAll('.neck .fdot')].find(t => t.style.background.includes('--n-other'));
          const rd = getComputedStyle(document.querySelector('.readout')).backgroundColor, rl = document.querySelector('[data-relline]');
          const sw = (k) => getComputedStyle(document.querySelector('.relsw-' + k));
          const so2 = getComputedStyle(document.querySelector('.relsw-so')).boxShadow;
          return { soedge: (so2.match(/rgba?\([^)]*\)/) || ['rgba(0, 0, 0, 0)'])[0], board, dash: cs.borderTopColor, olab: cs.color, sh: [getComputedStyle(sh).backgroundColor, getComputedStyle(sh).color], so: [getComputedStyle(so).backgroundColor, getComputedStyle(so).color],
                   rd, rel: getComputedStyle(rl).color, deg: getComputedStyle(rl.querySelector('.reldeg')).color, swb: sw('both').backgroundColor, sws: sw('so').backgroundColor, swo: sw('oo').borderTopColor } }""")
        # the scale-only swatch, as the tile on the neck, is told from the panel by its fill or its 1 px edge (dot-edge, composited)
        al = lambda s: float(s[s.index('(') + 1:-1].split(',')[3]) if s.startswith('rgba') else 1.0
        P = {k: (rgb(x) if isinstance(x, str) else [rgb(y) for y in x]) for k, x in v.items()}
        a = al(v['soedge']); P['soedge'] = [a * e + (1 - a) * r for e, r in zip(P['soedge'], P['rd'])]
        r = {'dash/board': cr(P['dash'], P['board']), 'Over-only label/board': cr(P['olab'], P['board']), 'shared label': cr(P['sh'][1], P['sh'][0]),
             'scale-only label': cr(P['so'][1], P['so'][0]), 'relation text/readout': cr(P['rel'], P['rd']), 'degrees/readout': cr(P['deg'], P['rd']),
             'shared swatch/readout': cr(P['swb'], P['rd']), 'scale-only swatch/readout': max(cr(P['sws'], P['rd']), cr(P['soedge'], P['rd'])), 'dashed swatch/readout': cr(P['swo'], P['rd'])}
        need = {'dash/board': 3, 'Over-only label/board': 4.5, 'shared label': 4.5, 'scale-only label': 4.5, 'relation text/readout': 4.5, 'degrees/readout': 4.5,
                'shared swatch/readout': 3, 'scale-only swatch/readout': 3, 'dashed swatch/readout': 3}
        low = {k: round(x, 2) for k, x in r.items() if x < need[k]}
        ok(f'C. contrast, {th}: ' + ', '.join(f'{k} {x:.2f}' for k, x in r.items()), not low, low)
        ctx.close()
    b.close()
finally:
    for s in srv: s.terminate()
n = sum(1 for _, g, _ in res if g)
print(f'{n} / {len(res)}')
if OUT: json.dump([{'check': a, 'pass': g, 'info': str(i)[:400]} for a, g, i in res], open(OUT, 'w'), ensure_ascii=False, indent=1)
sys.exit(0 if n == len(res) else 1)
