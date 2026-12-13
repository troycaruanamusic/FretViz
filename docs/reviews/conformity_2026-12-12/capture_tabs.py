# The Explore tabs at 390 and 360 px: equal widths (spec 3.7, Chord finder cut), content widths (drawn), and "Finder".
import subprocess, time, sys
from playwright.sync_api import sync_playwright
MOCK, OUT = sys.argv[1], sys.argv[2]
srv = subprocess.Popen(['python3', '-m', 'http.server', '8821', '-d', MOCK], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
res = {}
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
        for w, h in ((390, 844), (360, 780)):
            for v in ('equal', 'auto', 'finder'):
                c = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2, is_mobile=True, has_touch=True)
                c.add_init_script("localStorage.setItem('ft:theme','light');window.__CONF={lay:'B',tabfit:'%s'};" % ('auto' if v == 'auto' else 'equal'))
                pg = c.new_page(); pg.goto('http://localhost:8821/'); pg.wait_for_timeout(700); pg.evaluate('document.fonts.ready')
                if v == 'finder': pg.evaluate("[...document.querySelectorAll('.ctabs .fopt')].forEach(e=>{if(e.textContent==='Chord finder')e.textContent='Finder'})")
                pg.wait_for_timeout(150)
                res[f'{w}_{v}'] = pg.evaluate("[...document.querySelectorAll('.ctabs .fopt')].map(e=>[e.textContent,Math.round(e.getBoundingClientRect().width),e.scrollWidth>e.clientWidth+0.5])")
                pg.screenshot(path=f'{OUT}/tabs_{w}_{v}.png', clip={'x': 0, 'y': 0, 'width': w, 'height': 112}); c.close()
        b.close()
finally: srv.terminate()
for k, v in res.items(): print(k, v)
