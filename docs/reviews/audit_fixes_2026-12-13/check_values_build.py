# The values the build ships, read back from the page and tested (design build, 13 Dec 2026; after the 12 Dec mock-up's
# check_values.py):
#  1. the family chrome tokens as computed in all four themes against the ChordCharts repo's tools/family_tokens.json;
#  2. family_tests.py run on a tokens file whose four themes are the values read back, its report compared with the spec's;
#  3. the CAGED colors, Standard and Color-safe, before (v0.57) and after, lowest ΔE00 pair per vision (family_color.cvd_pairs);
#  4. this app's own non-text pairs from the computed values (3 : 1 for a shape that carries meaning, spec 3.9.2): control
#     edges, the lit fill, the board, fret wires, inlays, strings, every marker fill against the board, the root frame against
#     its fill, a tile's label against its fill (4.5 : 1), the focus ring and the warning color.
# Audit fixes round (13 Dec 2026): re-run unchanged on v0.60 (after) and v0.59 (before). Structural pass: re-run on v0.59 and
# v0.58; the "v0.58" / "v0.57" below read
# "this build" / "main".
# Usage: python3 check_values_build.py <v0.60 dist> <v0.59 dist> <ChordCharts docs/family/tools> <out dir>
import json, os, subprocess, sys, time
from playwright.sync_api import sync_playwright
NEW, BASE, TOOLS, OUT = [os.path.abspath(x) for x in sys.argv[1:5]]
sys.path.insert(0, TOOLS)
from family_color import cvd_pairs, KINDS
os.makedirs(OUT, exist_ok=True)
THEMES = ('light', 'dark', 'stage', 'contrast')
VARS = {'bg': '--bg', 'panel': '--panel', 'band': '--band', 'rule': '--line', 'edge': '--edge', 'gray': '--gray', 'ink': '--text', 'mute': '--muted', 'warn': '--warn', 'focus': '--focus'}
APP = ['--panel2', '--sel', '--on-sel', '--ink', '--nut', '--fret', '--inlay', '--n-ct', '--n-other', '--n-ct-lab', '--n-other-lab', '--c-C', '--c-A', '--c-G', '--c-E', '--c-D', '--dot-edge', '--h-C', '--h-A', '--h-G', '--h-E', '--h-D']
CAGED = ['C', 'A', 'G', 'E', 'D']
TOHEX = """(v) => { const d = document.createElement('div'); d.style.color = 'var(' + v + ')'; document.body.appendChild(d); const c = getComputedStyle(d).color; d.remove();
  const m = c.match(/[\\d.]+/g).map(Number); const h = '#' + m.slice(0, 3).map(x => Math.round(x).toString(16).padStart(2, '0')).join('').toUpperCase(); return m.length > 3 && m[3] < 1 ? h + '@' + m[3] : h }"""
srv = [subprocess.Popen(['python3', '-m', 'http.server', p, '-d', d], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL) for p, d in (('8811', NEW), ('8812', BASE))]
time.sleep(1); res = {'tokens': {}, 'app': {}, 'caged': {}}
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
        for theme in THEMES:
            for ver, port in (('after', 8811), ('before', 8812)):
                for pal in ('standard', 'cb'):
                    c = b.new_context(viewport={'width': 390, 'height': 844})
                    c.add_init_script(f"localStorage.setItem('ft:theme','{theme}');" + ("localStorage.setItem('ft:dots','cb');" if pal == 'cb' else ''))
                    pg = c.new_page(); pg.goto(f'http://localhost:{port}/'); pg.wait_for_timeout(500)
                    get = lambda v: pg.evaluate(TOHEX, v)
                    res['caged'][f'{theme}/{pal}/{ver}'] = {k: get('--c-' + k) for k in CAGED}
                    if ver == 'after':
                        if pal == 'standard': res['tokens'][theme] = {k: get(v) for k, v in VARS.items()}
                        res['app'][f'{theme}/{pal}'] = {v: get(v) for v in APP + list(VARS.values())}
                    c.close()
        b.close()
finally:
    for s in srv: s.terminate()
spec = json.load(open(os.path.join(TOOLS, 'family_tokens.json')))
res['token_diffs'] = [(th, k, v, spec['themes'][th][k]) for th in THEMES for k, v in res['tokens'][th].items() if v.upper() != spec['themes'][th][k].upper()]
for k, cols in res['caged'].items():
    pr = cvd_pairs(dict(cols))
    res.setdefault('caged_low', {})[k] = {kind: pr[kind][0][0] for kind in KINDS}
# 2. family_tests.py on the read-back values (all four themes).
tok = json.load(open(os.path.join(TOOLS, 'family_tokens.json')))
for th in THEMES:
    for k, v in res['tokens'][th].items(): tok['themes'][th][k] = v
tp = os.path.join(OUT, 'tokens_read_back.json'); json.dump(tok, open(tp, 'w'), indent=1)
run = os.path.join(OUT, 'family_tests_run'); os.makedirs(run, exist_ok=True)
r = subprocess.run(['python3', os.path.join(TOOLS, 'family_tests.py'), tp, run], capture_output=True, text=True, cwd=TOOLS)
res['family_tests_rc'] = r.returncode; res['family_tests_stdout'] = r.stdout[-400:]
ref = open(os.path.join(TOOLS, '..', 'tests', 'Family_Tests.md')).read().splitlines(); got = open(os.path.join(run, 'Family_Tests.md')).read().splitlines()
res['family_tests_same_length'] = len(ref) == len(got)
res['family_tests_lines_differing'] = [(i, x, y) for i, (x, y) in enumerate(zip(ref, got)) if x != y][:10]
# 4. Non-text and label pairs from the computed values.
def rgb(h): h = h.split('@')[0].lstrip('#'); return [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
def L(h):
    f = lambda c: c / 12.92 if c <= 0.04045 else ((c + .055) / 1.055) ** 2.4
    r_, g_, b_ = (f(c) for c in rgb(h)); return .2126 * r_ + .7152 * g_ + .0722 * b_
def cr(a, b): x, y = sorted((L(a), L(b)), reverse=True); return round((x + .05) / (y + .05), 2)
rows = []
for key, v in res['app'].items():
    th, pal = key.split('/')
    board = v['--panel2']
    pairs = [('segmented frame (ink) vs bench', v['--text'], v['--bg'], 3), ('lit fill (ink) vs bench', v['--sel'], v['--bg'], 3), ('lit label vs lit fill', v['--on-sel'], v['--sel'], 4.5),
             ('quiet edge vs bench', v['--edge'], v['--bg'], 3), ('quiet edge vs panel (readout)', v['--edge'], v['--panel'], 3), ('board (panel) vs bench', board, v['--bg'], 1),
             ('fret wire vs board', v['--fret'], board, 3), ('inlay vs board', v['--inlay'], board, 3), ('string (edge) vs board', v['--edge'], board, 3), ('nut vs board', v['--nut'], board, 3),
             ('focus ring vs bench', v['--focus'], v['--bg'], 3), ('warn (Delete) vs bench', v['--warn'], v['--bg'], 4.5), ('muted text vs bench', v['--muted'], v['--bg'], 4.5), ('muted text vs panel', v['--muted'], v['--panel'], 4.5),
             ('neutral chord tone vs board', v['--n-ct'], board, 3), ('neutral other note vs board', v['--n-other'], board, 3),
             ('label on neutral chord tone', v['--n-ct-lab'], v['--n-ct'], 4.5), ('label on neutral other note', v['--n-other-lab'], v['--n-other'], 4.5)]
    for k in CAGED:
        pairs += [(f'CAGED {k} vs board', v['--c-' + k], board, 3), (f'label (ink) on CAGED {k}', v['--ink'], v['--c-' + k], 4.5)]
    for name, a, b2, need in pairs:
        rows.append({'theme': th, 'pal': pal, 'pair': name, 'a': a, 'b': b2, 'ratio': cr(a, b2), 'need': need, 'pass': cr(a, b2) >= need})
res['nontext'] = rows
res['nontext_misses'] = [r for r in rows if not r['pass'] and r['need'] > 1]
json.dump(res, open(os.path.join(OUT, 'values_check.json'), 'w'), indent=1, ensure_ascii=False)
print(json.dumps({k: res[k] for k in ('token_diffs', 'family_tests_rc', 'family_tests_same_length', 'family_tests_lines_differing')}, indent=1, ensure_ascii=False))
print('CAGED lowest ΔE00 (typical, deutan, protan, tritan):'); [print(' ', k, v) for k, v in sorted(res['caged_low'].items())]
print('non-text misses:'); [print(' ', r['theme'], r['pal'], r['pair'], r['ratio'], '<', r['need']) for r in res['nontext_misses']]
