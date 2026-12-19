# Streamline round (17 Dec 2026): the five core tasks (Review_Process §3) at 390 × 844, v0.64 beside v0.65: taps done on the page (a
# menu = 2: open it, choose), what the screen then says, and the controls per tab.
# Controls: a switch, a menu, a row of tiles, a toggle, a stepper, a fold or a button under the neck counts as one, the hidden pane of
# v0.64 included. The head, the neck and its readout, and what sits inside a list (its Filter, its cards) are not counted, as in
# TheoryViz's Build 11 and SteelViz's round; a list's switches and its Filter are given beside it.
# Usage: python3 core_tasks.py <dist v0.64> <dist v0.65> [out.json]
import json, subprocess, sys, time
from playwright.sync_api import sync_playwright
COUNT = """() => { const v = document.querySelector('.view'), q = '.track, .sel, .tog, .postiles, .picks, .stepper, .ptabs, .btn, .fold > summary';
  const els = [...v.querySelectorAll(q.split(',').map(s => '.cw ' + s.trim()).join(','))];
  const top = els.filter(e => !els.some(o => o !== e && o.contains(e)) && !(e.closest('.fold') && !e.matches('summary')));
  const inList = e => !!e.closest('.plist, .card, [data-ishapes], .acards, .lfoot');
  const nm = e => e.matches('summary') ? 'fold: ' + e.textContent : e.getAttribute('aria-label') || (e.matches('.picks') ? 'Highlight' : e.textContent.trim());
  return { page: top.filter(e => !inList(e)).map(nm), list: top.filter(e => inList(e) && e.closest('.plist-h')).map(nm) } }"""
out = {}
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for ver, d, port in (('v0.64', sys.argv[1], 8894), ('v0.65', sys.argv[2], 8895)):
        srv = subprocess.Popen(['python3', '-m', 'http.server', str(port), '-d', d], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
        new = ver == 'v0.65'
        def page(q=''):
            ctx = b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True); ctx.add_init_script("localStorage.setItem('ft:welcome','1')")
            pg = ctx.new_page(); pg.goto(f'http://localhost:{port}/{q}'); pg.wait_for_timeout(700); pg.taps = 0; return ctx, pg
        def tap(pg, s): pg.click(s); pg.taps += 1; pg.wait_for_timeout(350)
        def menu(pg, s, label): pg.select_option(s, label=label); pg.taps += 2; pg.wait_for_timeout(350)
        say = lambda pg: ' | '.join(pg.inner_text(s).strip() for s in ('[data-summary]', '[data-named]') if pg.locator(s).count())
        t = {}
        # 1 a major scale: G major, one shape on the neck.
        ctx, pg = page(); menu(pg, 'select.key', 'G'); menu(pg, 'select[aria-label=Scale]', 'Major' if new else 'Modes'); t['a major scale (G)'] = [pg.taps, say(pg)]; ctx.close()
        # 2 a familiar chord: the open G, 3 2 0 0 0 3.
        ctx, pg = page(); tap(pg, '[data-tab=chord]'); menu(pg, 'select[aria-label=Root]', 'G'); first = pg.inner_text('[data-vsub]'); note = 'opens on it'
        if '3 2 0 0 0 3' not in first:
            c = pg.evaluate("() => { const cs = [...document.querySelectorAll('[data-card]')], i = cs.findIndex(e => e.querySelector('[data-frets]').textContent === '3 2 0 0 0 3'); return [i, i < 0 ? 0 : Math.round(cs[i].getBoundingClientRect().top)] }")
            pg.evaluate("i => document.querySelectorAll('[data-card]')[i].scrollIntoView({ block: 'center' })", c[0]); pg.evaluate("i => document.querySelectorAll('[data-card]')[i].querySelector('.acard-hit').click()", c[0]); pg.taps += 1; pg.wait_for_timeout(600)
            note = f'opens on {first.split(" · ")[-2]}; the open G is card {c[0] + 1}, {c[1]} px down'
        assert '3 2 0 0 0 3' in pg.inner_text('[data-vsub]'); t['a familiar chord (open G)'] = [pg.taps, note]; ctx.close()
        # 3 note names.
        ctx, pg = page()
        if new: tap(pg, '[aria-label=Labels] >> text=Letters')
        else: tap(pg, '[data-ptab="2"]'); tap(pg, '[aria-label=Labels] >> text=Notes')
        t['switch to note names'] = [pg.taps, 'root reads ' + pg.evaluate("() => document.querySelector('.neck [data-root]').textContent")]; ctx.close()
        # 4 name a shape: x 3 2 2 1 0, and C9, x 3 2 3 3 x.
        ctx, pg = page(); tap(pg, '[data-tab=identify]')
        for c in ('4-3', '3-2', '2-2', '1-1', '0-0'): tap(pg, f'[data-tap="{c}"]')
        n = pg.taps; a = pg.inner_text('[data-iname]').strip(); pg.goto(f'http://localhost:{port}/?p=identify&ishape=x.3.2.3.3.x'); pg.wait_for_timeout(500)
        t['name a shape (x32210)'] = [n, f'{a}; x3233x: ' + pg.inner_text('[data-iname]').strip()]; ctx.close()
        # 5 start over, after 1 and 3.
        ctx, pg = page(); menu(pg, 'select.key', 'G'); menu(pg, 'select[aria-label=Scale]', 'Major' if new else 'Modes'); pg.taps = 0
        if new: tap(pg, '[data-home]'); t['start over'] = [pg.taps, say(pg)]
        else: menu(pg, 'select.key', 'C'); menu(pg, 'select[aria-label=Scale]', 'Pentatonic'); t['start over'] = [None, f'no control; undoing each change by hand took {pg.taps} taps']
        ctx.close()
        cs = {}
        for name, q in (('Scale · Positions', '?list=pos&pos=1'), ('Scale · Runs', '?list=runs'), ('Chord · Voicing', '?p=chord'), ('Chord · Arpeggio', '?p=chord&cv=all'), ('Chord finder', '?p=identify&ishape=x.3.2.2.1.0'), ('Harmony', '?p=harmony')):
            ctx, pg = page(q); cs[name] = pg.evaluate(COUNT); cs[name]['height'] = pg.evaluate('document.documentElement.scrollHeight'); ctx.close()
        out[ver] = {'tasks': t, 'controls': cs}; srv.kill()
    b.close()
for k in out['v0.65']['tasks']: print(f"{k:28} {str(out['v0.64']['tasks'][k][0]):>5} -> {out['v0.65']['tasks'][k][0]}   [{out['v0.64']['tasks'][k][1]}] -> [{out['v0.65']['tasks'][k][1]}]")
for k in out['v0.65']['controls']:
    o, n = out['v0.64']['controls'][k], out['v0.65']['controls'][k]
    print(f"{k:18} {len(o['page'])}+{len(o['list'])} -> {len(n['page'])}+{len(n['list'])}  page {o['height']} -> {n['height']} px\n     {o['page']} + {o['list']}\n     {n['page']} + {n['list']}")
if len(sys.argv) > 3: json.dump(out, open(sys.argv[3], 'w'), indent=1, ensure_ascii=False)
