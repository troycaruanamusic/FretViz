# Chord Paths + Moves screens for the conformity canvas: a local copy of the artifact with its own fonts (make_cp_copy.py).
# Usage: python3 capture_cp.py <dir holding index.html> <out dir>
import sys, os, json, threading, http.server, socketserver, functools
from playwright.sync_api import sync_playwright
SRC, OUT = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2]); os.makedirs(OUT, exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = socketserver.ThreadingTCPServer(('127.0.0.1', 0), functools.partial(Q, directory=SRC)); threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{srv.server_address[1]}/index.html'
SIZES = {390: (844, 3, True), 834: (1194, 2, True), 1280: (800, 1.5, False), 1440: (900, 1.5, False)}
M = """()=>{const r=q=>{const e=document.querySelector(q);if(!e)return null;const b=e.getBoundingClientRect();return [Math.round(b.x),Math.round(b.y),Math.round(b.width),Math.round(b.height)]};
return {bar:r('.bar'),stage:r('.stage'),ctl:r('.ctl'),tabs:r('.ctl>.tabs'),pane:r('.pane.on'),mode:r('#mode'),ed:r('#editor'),edhead:r('#editor .edhead, #editor .shd'),vh:innerHeight}}"""
meas = {}
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for w, (h, dpr, touch) in SIZES.items():
        for theme in ('light', 'dark'):
            for state in ('ch', 'sc', 'sheet'):
                if w in (834, 1440) and state == 'sheet': continue
                ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=dpr, is_mobile=touch, has_touch=touch)
                ctx.add_init_script("try{localStorage.setItem('chordpaths-theme','%s')}catch(e){}" % theme)
                p = ctx.new_page(); p.goto(URL); p.wait_for_timeout(900); p.evaluate('document.fonts.ready')
                if state == 'sc': p.click('#mode button[data-v="sc"]'); p.wait_for_timeout(500)
                if state == 'sheet':
                    p.locator('svg rect.hit').nth(4).click(force=True); p.wait_for_timeout(1200)
                m = p.evaluate(M); meas[f'cp_{state}_{w}_{theme}'] = m
                p.screenshot(path=f'{OUT}/cp_{state}_{w}_{theme}.png'); ctx.close()
    b.close()
json.dump(meas, open(f'{OUT}/cp_measures.json', 'w'), indent=1)
print(len(meas), 'shots')
