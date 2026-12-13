# The values the harness applies, read back from the page, then tested: (1) the family chrome tokens as computed in Light and
# Dark against tools/family_tokens.json, and family_tests.py run on a tokens file built from them; (2) the CAGED colors,
# Standard and Color-safe, before and after, with the shared check's color-vision pairs (ΔE00, lowest pair per simulation).
# Usage: python3 check_values.py <mock dist> <base dist> <ChordCharts docs/family/tools> <out dir>
import json, os, subprocess, sys, time, shutil
from playwright.sync_api import sync_playwright
MOCK, BASE, TOOLS, OUT = [os.path.abspath(x) for x in sys.argv[1:5]]
sys.path.insert(0, TOOLS)
from family_color import cvd_pairs, KINDS
os.makedirs(OUT, exist_ok=True)
VARS = {'bg': '--bg', 'panel': '--panel', 'band': '--band', 'rule': '--line', 'edge': '--edge', 'gray': '--gray', 'ink': '--text', 'mute': '--muted', 'focus': '--focus'}
CAGED = ['C', 'A', 'G', 'E', 'D']
srv = [subprocess.Popen(['python3', '-m', 'http.server', p, '-d', d], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL) for p, d in (('8811', MOCK), ('8812', BASE))]
time.sleep(1); res = {'tokens': {}, 'caged': {}}
def rgbhex(v):
    v = v.strip()
    if v.startswith('#'): return v.upper()
    return v
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
        for theme in ('light', 'dark'):
            for ver, port in (('after', 8811), ('before', 8812)):
                for pal in ('standard', 'cb'):
                    c = b.new_context(viewport={'width': 390, 'height': 844})
                    init = f"localStorage.setItem('ft:theme','{theme}');" + ("localStorage.setItem('ft:dots','cb');" if pal == 'cb' else '') + ("window.__CONF={lay:'A'};" if ver == 'after' else '')
                    c.add_init_script(init); pg = c.new_page(); pg.goto(f'http://localhost:{port}/'); pg.wait_for_timeout(500)
                    get = lambda v: pg.evaluate(f"getComputedStyle(document.documentElement).getPropertyValue('{v}')").strip()
                    res['caged'][f'{theme}/{pal}/{ver}'] = {k: rgbhex(get('--c-' + k)) for k in CAGED}
                    if pal == 'standard' and ver == 'after': res['tokens'][theme] = {k: rgbhex(get(v)) for k, v in VARS.items()}
                    c.close()
        b.close()
finally:
    for s in srv: s.terminate()
spec = json.load(open(os.path.join(TOOLS, 'family_tokens.json')))
diff = []
for th in ('light', 'dark'):
    for k, v in res['tokens'][th].items():
        if v.upper() != spec['themes'][th][k].upper(): diff.append((th, k, v, spec['themes'][th][k]))
res['token_diffs'] = diff
# CAGED pairs
for k, cols in res['caged'].items():
    pr = cvd_pairs({n: c for n, c in cols.items()})
    res.setdefault('caged_low', {})[k] = {kind: pr[kind][0][0] for kind in KINDS}
# family_tests.py on a tokens file whose Light and Dark chrome are the values read back from the page
tok = json.load(open(os.path.join(TOOLS, 'family_tokens.json')))
for th in ('light', 'dark'):
    for k, v in res['tokens'][th].items(): tok['themes'][th][k] = v
tp = os.path.join(OUT, 'tokens_read_back.json'); json.dump(tok, open(tp, 'w'), indent=1)
run = os.path.join(OUT, 'family_tests_run'); os.makedirs(run, exist_ok=True)
r = subprocess.run(['python3', os.path.join(TOOLS, 'family_tests.py'), tp, run], capture_output=True, text=True, cwd=TOOLS)
res['family_tests_stdout'] = r.stdout[-600:]; res['family_tests_rc'] = r.returncode
ref = os.path.join(TOOLS, '..', 'tests', 'Family_Tests.md')
a = open(ref).read().splitlines(); bb = open(os.path.join(run, 'Family_Tests.md')).read().splitlines()
res['family_tests_lines_differing'] = [(i, x, y) for i, (x, y) in enumerate(zip(a, bb)) if x != y][:10]
res['family_tests_same_length'] = len(a) == len(bb)
json.dump(res, open(os.path.join(OUT, 'values_check.json'), 'w'), indent=1, ensure_ascii=False)
print(json.dumps({k: res[k] for k in ('token_diffs', 'caged_low', 'family_tests_rc', 'family_tests_lines_differing', 'family_tests_same_length')}, indent=1, ensure_ascii=False))
print(res['family_tests_stdout'])
