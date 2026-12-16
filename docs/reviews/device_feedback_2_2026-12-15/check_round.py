# Device-feedback round 2 (15 Dec 2026, v0.64), re-run: one rule moved (item 191 a): a link's Position or run outside the Frets it
# names is kept, not dropped, and Frets stay as written. Nothing else.
# Every page opens with the welcome card marked seen (item 200; check_feedback2.py covers the card).
# Device-feedback round (14 Dec 2026, v0.63): four expectations moved with the round, nothing else. Ruler: dots=neutral now opens as
# CAGED (item 177), so its spans are colored. Saved views (item 180): the two saved-view checks become "stored views left unread,
# no ☆, no Saved in ⋯". Step chips (item 179): the window is the tile's own underline, split for two, no letters. Help: an
# Install and offline section (item 13 a). Favicon: the home-screen icons and manifest colors are checked too (item 13 a).
# Help cut (14 Dec 2026, v0.62): the Help block moved to the cut Help (sections, no jump links, one phone screen); nothing else.
# The audit-fixes round's check_round.py, re-run on v0.61 (Over round, 13 Dec 2026) with one expectation moved: the step chips
# name their window by letter with a color bar under it (TC 13 Dec), not on a block of the color. Nothing else changed.
# Audit-fixes round (13 Dec 2026, v0.60): a behavior pass on the items built (HANDOFF §4 item 150 a): 95 b (1,600 px first run),
# 96 a (Position 1 C first), 97 a (ruler colors with no position), 100 a (links with no Frets fit the screen; landscape links
# scroll to the neck; a link leaves Frets out while it equals the writer's screen fit and keeps any other, item 152 c), 103 a (string number and letter), 104 a (nut substitute
# ring in place of the hatch; step chips name their window; Help in sections), and the favicon (item 151).
# Usage: python3 check_round.py <dist/fretboard v0.60>
import json, subprocess, sys, time
from urllib.parse import urlparse, parse_qs
from playwright.sync_api import sync_playwright
D = sys.argv[1]
srv = subprocess.Popen(['python3', '-m', 'http.server', '8831', '-d', D], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
res = []
def ok(name, cond, info=''): res.append((name, bool(cond), info))
qp = lambda url: {k: v[0] for k, v in parse_qs(urlparse(url).query).items()}
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
        def page(q, w=390, h=844, store=None):
            mob = w < 700 or h < 500
            ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1, is_mobile=mob, has_touch=mob); ctx.add_init_script("localStorage.setItem('ft:welcome','1')")
            if store: ctx.add_init_script(store)
            pg = ctx.new_page(); errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'accounts.google' not in m.text else None)
            pg.goto(f'http://localhost:8831/{q}'); pg.wait_for_timeout(700); pg.evaluate('document.fonts.ready')
            return ctx, pg, errs
        ruler = lambda pg: pg.evaluate("() => [...document.querySelectorAll('.neck [data-ruler]')].map(e => [e.dataset.ruler, !!e.dataset.on])")
        tilew = lambda pg: pg.evaluate("() => Math.max(...[...document.querySelectorAll('.neck:not(.mneck) .tile')].map(t => Math.round(t.getBoundingClientRect().width)))")
        # The Frets on the neck, read from its fret numbers (the link leaves the screen's fit out, item 152 c).
        def eff(pg):
            f = pg.evaluate("() => [...document.querySelectorAll('.neck:not(.mneck) .fnum')].map(e => +e.textContent)")
            if not f: return None
            lo, hi = min(f), max(f)
            return '0-21' if (lo, hi) == (0, 21) else '0-15' if (lo, hi) == (0, 15) else f'w{hi - lo + 1}-{lo}'
        FIT = {390: 'w7-0', 834: '0-15', 1280: '0-21', 1600: '0-15', 1920: '0-15'}
        # v0.63 (item 174 a): the readout is its title line (.readout) and the lines under it (.rdx-p).
        summ = lambda pg: pg.evaluate("() => [...document.querySelectorAll('.readout, .rdx-p')].slice(0, 2).map(e => e.textContent.trim()).join(' ')")

        # 96 a + first-run sizes: a bare address on Position 1 C, the window named and lit on the ruler.
        for w, h, rng, size_px in ((390, 844, 'w7-0', 26), (834, 1194, '0-15', 26), (1280, 800, '0-21', 30), (1600, 900, '0-15', 34), (1920, 1080, '0-15', 34)):
            ctx, pg, errs = page('', w, h)
            q = qp(pg.url); r = ruler(pg)
            ok(f'bare {w}: Position 1 C, Frets {rng}, tile {size_px} px', q.get('pos') == '1' and eff(pg) == rng and 'range' not in q and tilew(pg) == size_px and 'Position 1 C' in summ(pg), (pg.url, tilew(pg), summ(pg)[:60]))
            ok(f'bare {w}: ruler lights 1 C only', [n for n, on in r if on] and all(n.startswith('1 ') for n, on in r if on), r)
            ok(f'bare {w}: no errors', not errs, errs[:2]); ctx.close()
        # 95 b: a 1,600 px window with a mouse (the 17 px scroll-bar reserve must not move it under the rule).
        ctx = b.new_context(viewport={'width': 1600, 'height': 900}); ctx.add_init_script("localStorage.setItem('ft:welcome','1')"); pg = ctx.new_page(); pg.goto('http://localhost:8831/'); pg.wait_for_timeout(700)
        ok('1,600 px, fine pointer: 0–15 at XL', eff(pg) == '0-15' and 'range' not in qp(pg.url) and tilew(pg) == 34, (pg.url, tilew(pg))); ctx.close()
        ctx = b.new_context(viewport={'width': 1599, 'height': 900}); ctx.add_init_script("localStorage.setItem('ft:welcome','1')"); pg = ctx.new_page(); pg.goto('http://localhost:8831/'); pg.wait_for_timeout(700)
        ok('1,599 px: Full neck at L (unchanged)', eff(pg) == '0-21' and 'range' not in qp(pg.url) and tilew(pg) == 30, (pg.url, tilew(pg))); ctx.close()

        # 97 a: no position chosen, CAGED dots: every span colored; Neutral: gray; All and a chosen position as before.
        for q, want, label in (('?key=G', 'all', 'CAGED, no position'), ('?key=G&dots=neutral', 'all', 'an old Neutral link opens as CAGED (item 177)'),
                               ('?key=G&pos=all&dots=neutral', 'all', 'Neutral, All'), ('?key=G&pos=3', 'one', 'Position 3')):
            ctx, pg, errs = page(q, 1280, 800); r = ruler(pg); on = [n for n, o in r if o]
            good = (want == 'all' and len(on) == len(r) and r) or (want == 'none' and not on) or (want == 'one' and on and all(n.startswith('3 ') for n in on))
            ok('ruler: ' + label, good, r); ctx.close()

        # 100 a: a link with no Frets fits the screen; one with Frets keeps them; the link leaves Frets out while it is the fit.
        for q, w, h, rng in (('?key=G', 390, 844, 'w7-0'), ('?key=G', 1280, 800, '0-21'), ('?key=G', 1600, 900, '0-15'), ('?key=G&range=0-21', 390, 844, '0-21'),
                             ('?key=G&range=w5-3', 1280, 800, 'w5-3'), ('?p=chord&cv=all', 390, 844, 'w7-0'), ('?p=harmony&hv=chords', 390, 844, 'w7-0')):
            ctx, pg, errs = page(q, w, h)
            u = qp(pg.url); want = None if rng == FIT[w] else rng
            ok(f'link {q} at {w}: Frets {rng}', u.get('range') == want and (q.startswith('?p=harmony') or eff(pg) == rng) and 'pos' not in u, (pg.url, eff(pg))); ctx.close()
        # 152 c: a link made on a laptop at Full neck (its fit) carries no Frets value, so it fits a phone.
        ctx, pg, errs = page('?key=G&show=scale', 1280, 800); made = pg.url.split('/', 3)[3]; ctx.close()
        ctx, pg, errs = page(made, 390, 844)
        ok('a laptop link at Full neck fits a phone', 'range' not in made and eff(pg) == 'w7-0', (made, eff(pg))); ctx.close()
        # A fitted window slides to hold a link's Position or run (lowest place); an explicit Frets value keeps the v0.59 rule
        # (the Position or run outside it is dropped).
        for q, rng, keep in (('?key=A&show=scale&pos=1', 'w7-6', 'pos'), ('?key=G&path=4-10-123', 'w7-6', 'path'),
                             ('?key=A&show=scale&pos=1&range=w7-0', 'w7-0', 'pos'), ('?key=G&path=4-10-123&range=w7-0', 'w7-0', 'path')):
            ctx, pg, errs = page(q, 390, 844); u = qp(pg.url)
            ok(f'link {q} at 390: Frets {rng}, ' + (f'{keep} kept' if keep else 'dropped as before'), u.get('range') == (None if rng == FIT[390] else rng) and eff(pg) == rng and ((keep in u) if keep else ('pos' not in u and 'path' not in u)) and not errs, (pg.url, errs[:1])); ctx.close()
        # Full neck chosen on a phone survives a reload (not the phone's fit, so the app writes range=0-21).
        ctx, pg, errs = page('?key=G', 390, 844)
        pg.evaluate("() => { const u = new URL(location.href); u.searchParams.set('range', '0-21'); location.href = u }"); pg.wait_for_timeout(700)
        pg.reload(); pg.wait_for_timeout(700)
        ok('Full neck on a phone survives a reload', qp(pg.url).get('range') == '0-21', pg.url); ctx.close()
        # Landscape phone: a link scrolls the neck's block to the top, as a bare address does.
        for q in ('', '?key=G&show=scale', '?p=chord&cv=all'):
            ctx, pg, errs = page(q, 844, 390)
            top = pg.evaluate("() => { const b = document.querySelector('.boardwrap'); return b ? Math.round(b.getBoundingClientRect().top) : null }")
            ok(f'landscape {q or "(bare)"}: neck at the top', top is not None and abs(top) <= 2 and pg.evaluate('scrollY') > 0, (top, pg.evaluate('scrollY'))); ctx.close()
        # Saved views are gone (v0.63, item 180): views a browser stored are left in ft:saved, unread and unchanged; no ☆ in any
        # readout; ⋯ holds Copy link and Help only.
        old = [{"id": "s1", "name": "G scale", "note": "", "q": "?key=G&show=scale", "date": "2026-12-01"}]
        raw = json.dumps({"v": 1, "views": old})
        ctx, pg, errs = page('', 390, 844, "localStorage.setItem('ft:saved', %s)" % json.dumps(raw))
        ok('saved: stored views left unread and unchanged', pg.evaluate("() => localStorage.getItem('ft:saved')") == raw)
        pg.click('[data-more]'); pg.wait_for_timeout(150)
        ok('saved: ⋯ holds Copy link and Help only', pg.evaluate("() => [...document.querySelectorAll('[data-menu] [role=menuitem]')].map(e => e.textContent)") == ['Copy link', 'Help'])
        ok('saved: no ☆ in the readout', pg.locator('[data-star]').count() == 0 and not errs, errs[:1]); ctx.close()

        # 103 a: every full neck        # 103 a: every full neck labels strings by number and open note on one line (item 155 c).
        for q, sel in (('?key=G', '.neck:not(.mneck) .slab'), ('?p=harmony&hv=chords', '.slab'), ('?p=chord&cv=voicing', '.slab'), ('?p=identify', '.itb-str')):
            ctx, pg, errs = page(q, 390, 844)
            labs = pg.evaluate(f"() => [...document.querySelectorAll('{sel}')].filter(e => e.querySelector('.sl')).slice(0, 6).map(e => e.querySelector('.sln').textContent + e.querySelector('.sll').textContent)")
            one = pg.evaluate(f"() => [...document.querySelectorAll('{sel} .sl')].every(e => {{ const r = e.getBoundingClientRect(), p = e.parentElement.getBoundingClientRect(); return r.height <= 16 && r.left >= p.left - 0.5 && r.right <= p.right + 0.5 }})")
            ok(f'string labels {q}', labs == ['1e', '2B', '3G', '4D', '5A', '6E'] and one, (labs, one)); ctx.close()

        # 104 a: a nut substitute has its window fill and a dashed ring, no stripes.
        found = None
        for key in ['C', 'D', 'E', 'F', 'G', 'A', 'B', 'Eb', 'Ab', 'Bb', 'Db', 'Gb']:
            for pos in range(1, 6):
                ctx, pg, errs = page(f'?key={key}&show=scale&pos={pos}', 1280, 800)
                s = pg.evaluate("() => { const e = document.querySelector('.neck [data-sub]'); if (!e) return null; const c = getComputedStyle(e); return { bg: c.backgroundImage, outline: c.outlineStyle, ow: c.outlineWidth } }")
                ctx.close()
                if s: found = (key, pos, s); break
            if found: break
        ok('nut substitute: dashed ring, no hatch', found and found[2]['outline'] == 'dashed' and 'repeating' not in found[2]['bg'], found)
        # Step chips: each names its window.
        ctx, pg, errs = page('?key=G', 390, 844)
        pg.click('button[aria-label="Next row"]'); pg.wait_for_timeout(400)
        # v0.63 (item 179): no letters on the tile; its underline carries the window color, split half and half for two windows;
        # the label names the window(s) for a screen reader.
        chips = pg.evaluate(r"""() => { const col = (n) => getComputedStyle(document.documentElement).getPropertyValue('--c-' + n).trim();
          return [...document.querySelectorAll('.pchip')].map(c => { const w = c.dataset.win || '', bg = getComputedStyle(c, '::after').backgroundImage, bc = getComputedStyle(c, '::after').backgroundColor;
            const hex = (s) => { const m = s.match(/\d+/g).slice(0, 3).map(Number); return '#' + m.map(x => x.toString(16).padStart(2, '0')).join('').toUpperCase(); };
            const cols = bg && bg !== 'none' ? (bg.match(/rgba?\([^)]*\)/g) || []).map(hex) : [hex(bc)];
            return { w, letters: !!c.querySelector('.pwl,.pwin'), named: /window [CAGED]/.test(c.getAttribute('aria-label') || ''), ok: w.length >= 1 && [...new Set(cols)].join() === [...w].map(col).join() }; }); }""")
        ok('step chips: window as a colored underline, split for two, no letters', chips and all(c['ok'] and not c['letters'] and c['named'] for c in chips) and any(len(c['w']) == 2 for c in chips), chips)
        ok('step chips: no wrap or cut', pg.evaluate("() => [...document.querySelectorAll('.pchip')].every(c => c.scrollWidth <= c.clientWidth + 1 && c.getBoundingClientRect().height <= 44.5)"))
        ctx.close()
        # Help in sections, v0.62 (the Help cut, item 169 a): Legend, Rules, Examples, Links, Feedback, Privacy, Changes; only
        # Examples open (157 a); the jump links are cut; a tap opens a section; one screen on a phone with the sections closed.
        ctx, pg, errs = page('', 390, 844)
        pg.click('[data-more]'); pg.wait_for_timeout(150); pg.click('[data-mi="help"]'); pg.wait_for_timeout(300)
        secs = pg.evaluate("() => [...document.querySelectorAll('details.hsec')].map(d => [d.id, d.open])")
        hh = pg.evaluate("() => document.querySelector('[data-help]').getBoundingClientRect().height")
        ok('Help: sections, only Examples open', [i for i, o in secs] == ['help-legend', 'help-rules', 'help-examples', 'help-links', 'help-install', 'help-feedback', 'help-privacy', 'help-changes'] and [i for i, o in secs if o] == ['help-examples'], secs)
        ok('Help: no jump links', pg.locator('[data-jump]').count() == 0)
        pg.click('#help-legend summary'); pg.wait_for_timeout(200)
        ok('Help: a tap opens a section', pg.evaluate("() => document.getElementById('help-legend').open"))
        ok('Help: height on a phone, sections closed (px)', hh <= 844, round(hh)); print('Help height at 390, sections closed:', round(hh))
        ok('no errors (Help)', not errs, errs[:2]); ctx.close()
        # Favicon (item 151): the page names favicon.svg and the 32 px PNG; both are served.
        ctx, pg, errs = page('', 1280, 800)
        icons = pg.evaluate("() => [...document.querySelectorAll('link[rel=icon]')].map(l => l.getAttribute('href'))")
        st1 = pg.request.get('http://localhost:8831/icons/favicon.svg').status; st2 = pg.request.get('http://localhost:8831/icons/favicon-32.png').status
        ok('favicon linked and served', icons == ['icons/favicon.svg', 'icons/favicon-32.png'] and st1 == 200 and st2 == 200, (icons, st1, st2))
        # Item 13 a: the Apple touch icon and every manifest icon are served at their stated size; the manifest and page colors are
        # the v0.58 Dark bench.
        man = pg.request.get('http://localhost:8831/manifest.webmanifest').json()
        apple = pg.evaluate("() => document.querySelector('link[rel=apple-touch-icon]').getAttribute('href')")
        st3 = pg.request.get('http://localhost:8831/' + apple).status
        good = all(pg.request.get('http://localhost:8831/' + i['src']).status == 200 for i in man['icons'])
        ok('home-screen icons served; manifest colors #12181E', good and st3 == 200 and man['background_color'] == man['theme_color'] == '#12181E' and pg.evaluate("() => document.querySelector('meta[name=theme-color]').content") == '#12181E', (man, apple, st3)); ctx.close()
        b.close()
finally:
    srv.terminate()
for n, c, i in res: print(('PASS ' if c else 'FAIL ') + n + ('' if c else '  ' + str(i)[:300]))
print(sum(c for _, c, _ in res), '/', len(res))
