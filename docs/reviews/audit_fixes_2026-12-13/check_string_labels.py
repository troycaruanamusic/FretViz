# Ported from branch audit-fixes-2026-12-13-b (selector .sl for this build).
# Audit fixes round (13 Dec 2026): the string labels (number and note, item 103 a) at every Neck size on a 390 px phone, on the
# Scale neck, the Voicing neck (a muted string with its ×), Harmony · Chords and Chord finder: each label inside its column.
#   argument 1: dist/fretboard built from this branch
import subprocess, sys, time
from playwright.sync_api import sync_playwright
D = sys.argv[1]
srv = subprocess.Popen(['python3', '-m', 'http.server', '8874', '-d', D], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
M = """() => [...document.querySelectorAll('.neck .slab, [data-strbtn]')].map(e => { const s = e.querySelector('.sl'); const r = e.getBoundingClientRect(), q = s ? s.getBoundingClientRect() : r;
  return [e.textContent, Math.round(r.width), Math.round(q.width), q.left < r.left - 0.5 || q.right > r.right + 0.5] })"""
bad, n = [], 0
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
        for size in ['XS', 'S', 'M', 'L', 'XL']:
            for q in ['?key=A&pos=1&range=w7-0', '?p=chord&cv=voicing&q=dom7&croot=G&range=0-21', '?p=harmony&hv=chords', '?p=identify&ishape=x.3.2.0.1.0']:
                ctx = b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
                ctx.add_init_script(f"localStorage.setItem('ft:neck', '{size}')")
                pg = ctx.new_page(); pg.goto('http://localhost:8874/' + q); pg.wait_for_timeout(600)
                r = pg.evaluate(M); n += len(r)
                bad += [(size, q, x) for x in r if x[3]]
                print(size, q.ljust(48), r[0], r[-1])
                ctx.close()
        b.close()
finally:
    srv.terminate()
print(n, 'labels;', len(bad), 'outside their column', bad[:5])
