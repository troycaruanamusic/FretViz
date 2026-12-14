# Help cut (14 Dec 2026, v0.62): Help before (v0.61) and after (v0.62). For each build: Help's height at 390 × 844 and
# 1,280 × 800 with the sections as they open and with every section open; words before Changes with every section open
# (Feedback and Privacy included, Changes left out); text contrast of the muted Help lines in the four themes.
# Usage: python3 measure_help.py <dist v0.62> <dist v0.61> [out.json]
import json, subprocess, sys, time
from playwright.sync_api import sync_playwright
NEW, OLD = sys.argv[1], sys.argv[2]
OUT = sys.argv[3] if len(sys.argv) > 3 else None
srvs = [subprocess.Popen(['python3', '-m', 'http.server', str(port), '-d', d], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        for port, d in ((8841, NEW), (8842, OLD))]
time.sleep(1)
LUM = """(c) => { const m = c.match(/[\\d.]+/g).map(Number); const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 };
  return 0.2126 * f(m[0]) + 0.7152 * f(m[1]) + 0.0722 * f(m[2]) }"""
out = {}
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
        for tag, port in (('v0.62', 8841), ('v0.61', 8842)):
            r = out[tag] = {}
            for w, h in ((390, 844), (1280, 800)):
                ctx = b.new_context(viewport={'width': w, 'height': h}, is_mobile=w < 700, has_touch=w < 700)
                pg = ctx.new_page(); pg.goto(f'http://localhost:{port}/'); pg.wait_for_timeout(600)
                pg.click('[data-more]'); pg.wait_for_timeout(150); pg.click('[data-mi="help"]'); pg.wait_for_timeout(300)
                hgt = lambda: round(pg.evaluate("() => document.querySelector('[data-help]').getBoundingClientRect().height"))
                first = hgt()
                pg.evaluate("() => document.querySelectorAll('details.hsec').forEach(d => d.open = true)"); pg.wait_for_timeout(200)
                r[f'{w}'] = {'height_as_opened': first, 'height_all_open': hgt(),
                             'sections': pg.evaluate("() => document.querySelectorAll('details.hsec').length")}
                if w == 390:
                    txt = pg.evaluate("() => { const c = document.getElementById('help-changes'); const n = document.querySelector('[data-help]').cloneNode(true); n.querySelector('#help-changes')?.remove(); return n.innerText }")
                    r['words_without_changes'] = len(txt.split())
                    if tag == 'v0.62':
                        cr = {}
                        for th in ('light', 'dark', 'stage', 'contrast'):
                            pg.evaluate(f"() => document.documentElement.dataset.theme = '{th}'"); pg.wait_for_timeout(100)
                            cr[th] = pg.evaluate(f"""() => {{ const L = {LUM}; const bg = getComputedStyle(document.body).backgroundColor;
                              return Math.min(...[...document.querySelectorAll('.hlede, .hl li')].map(e => {{ const a = L(getComputedStyle(e).color), b = L(bg);
                              return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) }})).toFixed(2) }}""")
                        r['min_contrast_muted_lines'] = cr
                ctx.close()
        b.close()
finally:
    for s in srvs: s.terminate()
print(json.dumps(out, indent=1))
if OUT: json.dump(out, open(OUT, 'w'), indent=1)
