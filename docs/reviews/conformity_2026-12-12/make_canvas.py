# Builds the conformity canvas (Design type): project/canvas.json and one .dc.html artboard per screen group and width.
# Each artboard: Light and Dark rows; columns before (v0.57, or the 3 Dec harness for Over and Harmony) · after · Chord Paths.
import json, os, html
OUT = '/home/claude/work/canvas'
B = json.load(open('/home/claude/work/blobmap.json'))
M = json.load(open('/home/claude/work/shots/conf/measures.json'))['frames']
CPM = json.load(open('/home/claude/work/shots/cp/cp_measures.json'))
os.makedirs(OUT + '/project', exist_ok=True)
VH = {360: 780, 390: 844, 834: 1194, 1280: 800, 1440: 900}
INK, MUTE, BG, PANEL, RULE = '#17212B', '#55616B', '#F6F7F4', '#ECEEE9', '#B4BDC3'
F = "'Fira Sans Condensed','Fira Sans',system-ui,sans-serif"
FS = "'Fira Sans',system-ui,sans-serif"

def meas(fid, w, theme, ver):
    return M.get(f'{fid}__{w}__{theme}__{ver}')
def cap_for(fid, w, ver, m):
    if not m: return ''
    bits = []
    if m.get('neckTop') is not None:
        bits.append(f"Neck top {m['neckTop']} px ({m['pct']} %)")
        bits.append(f"{m['above']} controls above it")
    if w <= 834 and m.get('under44') is not None:
        bits.append(f"{m['under44']} touch targets under 44 px" + (f" (+{m['under44list_rows']} list rows)" if m.get('under44list_rows') else ''))
    if w >= 1280 and m.get('frets'):
        bits.append(f"neck {m['neckW']} px wide{', scrolls' if m['neckScroll'] else ''} · fret 1–12 mean {m['frets']['mean']} px · markers {'/'.join(map(str, m['tiles']))} px")
    if m.get('sheet') and fid.startswith('sheet') and ver != 'before':
        bits.append(f"sheet {m['sheet'][3]} px tall ({round(m['sheet'][3] / VH[w] * 100)} %)")
    if m.get('pinned') and fid not in ('chord_finder',) and not fid.startswith('sheet') and fid != 'menu_more':
        bits.append('pinned')
    return ' · '.join(bits)
NAMES = {'before': 'Before · v0.57', 'before3': 'Before · v0.57 look, 3 Dec harness', 'after': 'After', 'afterA': 'After · lay A (340 px column)',
         'afterB': 'After · lay B (full-width neck)', 'afterX': 'After · lay A, Neck size XS (fits the column)', 'pane2': 'After · View pane', 'cp': 'Chord Paths + Moves'}

def col(label, img, w, h_css, caption, fold):
    fl = f'<div style="position: absolute; left: 0; right: 0; top: {fold}px; border-top: 2px dashed #C04A00"></div><div style="position: absolute; right: 6px; top: {fold + 4}px; font: 600 12px/1 {F}; color: #C04A00; background: {BG}; padding: 2px 4px">first screen ends</div>' if fold and fold < h_css - 4 else ''
    return (f'<div style="width: {w}px; display: flex; flex-direction: column; gap: 8px; flex: none">'
            f'<div style="font: 600 20px/1.2 {F}; color: {INK}">{html.escape(label)}</div>'
            f'<div style="font: 500 14px/1.35 {F}; color: {MUTE}; min-height: 38px">{html.escape(caption)}</div>'
            f'<div style="position: relative; width: {w}px; height: {h_css}px; border: 1px solid {RULE}; background: #fff; overflow: hidden">'
            f'<img src="{img}" alt="{html.escape(label)}" style="display: block; width: {w}px; height: {h_css}px">{fl}</div></div>')

def board(path, title, sub, rows, notes=''):
    # rows: [(row label, [col html...], row height)]
    gap = 40
    widths = []
    body = ''
    for rl, cols, rh in rows:
        body += f'<div style="display: flex; flex-direction: column; gap: 12px"><div style="font: 600 14px/1.4 {FS}; color: {MUTE}; text-transform: none">{html.escape(rl)}</div><div style="display: flex; gap: {gap}px; align-items: flex-start">{"".join(cols)}</div></div>'
    return body

def write_board(path, title, sub, rows, W, H, notes=''):
    rows_html = ''.join(f'<section style="display: flex; flex-direction: column; gap: 12px" aria-label="{html.escape(rl)}"><h2 style="margin: 0; font: 600 16px/1.3 {F}; color: {MUTE}">{html.escape(rl)}</h2><div style="display: flex; gap: 40px; align-items: flex-start">{"".join(cols)}</div></section>' for rl, cols in rows)
    nt = f'<p style="margin: 0; max-width: 1100px; font: 400 16px/1.45 {FS}; color: {INK}">{notes}</p>' if notes else ''
    src = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>{html.escape(title)}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Fira+Sans+Condensed:wght@500;600&amp;family=Fira+Sans:wght@400;600&amp;display=swap" rel="stylesheet">
<style>
body{{margin:0}}
</style>
</helmet>
<div style="width: {W}px; min-height: {H}px; box-sizing: border-box; padding: 48px; background: {BG}; color: {INK}; display: flex; flex-direction: column; gap: 32px; font-family: {FS}">
<header style="display: flex; flex-direction: column; gap: 8px">
<h1 style="margin: 0; font: 600 40px/1.1 {F}; color: {INK}">{html.escape(title)}</h1>
<p style="margin: 0; font: 500 18px/1.35 {F}; color: {MUTE}">{html.escape(sub)}</p>
</header>
{nt}
{rows_html}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":{W},"height":{H}}}}}'>
class Component extends DCLogic {{
  renderVals() {{ return {{}}; }}
}}
</script>
</body>
</html>
'''
    open(f'{OUT}/project/{path}', 'w').write(src)

def shot(name):
    return B[name + '.webp']

boards = {}; order = []; pages = []
def add(page, path, title, sub, spec, notes='', x=0, y=0):
    """spec: list of columns: (kind, fid, w, ver) kind in before/after/cp; builds Light and Dark rows."""
    rows = []; W = 96; H = 0
    for theme in ('light', 'dark'):
        cols = []; rowh = 0; roww = 0
        for c in spec:
            kind = c[0]
            if kind == 'cp':
                _, state, w = c
                img = shot(f'cp_{state}_{w}_{theme}'); cm = CPM[f'cp_{state}_{w}_{theme}']
                hcss = VH[w]; cap = {'ch': 'Chords: the wheel first, the readout line, pane tabs (Chords · View)', 'sc': 'Scales: the picture first; controls under it', 'sheet': 'The chord editor: a bottom sheet with Done (phone); in place in the column (laptop)'}[state]
                if state == 'sheet' and w >= 861: cap = 'The chord editor in place at the top of the 340 px column'
                cols.append(col(NAMES['cp'], img, w, hcss, cap, None))
            else:
                _, fid, w, ver = c
                m = meas(fid, w, theme, ver if ver != 'pane2' else 'after')
                fname = f'{fid if ver != "pane2" else "scale_view_pane"}_{w}_{theme}_{ver if ver != "pane2" else "after"}'
                if ver == 'pane2': m = meas('scale_view_pane', w, theme, 'after')
                hcss = m['shotH']; label = NAMES['before3' if (ver == 'before' and fid in ('scale_over', 'intervals')) else ver]
                cols.append(col(label, shot(fname), w, hcss, cap_for(fid, w, ver, m), VH[w] if hcss > VH[w] else None))
            rowh = max(rowh, hcss + 120); roww += w + 40
        rows.append(('Light' if theme == 'light' else 'Dark', cols))
        W = max(W, roww - 40 + 96); H += rowh + 52
    H += 200 + (60 if notes else 0)
    write_board(path, title, sub, rows, W, H, notes)
    boards[path] = {'x': x, 'y': y, 'w': W, 'h': H, 'title': title, 'page': page}
    order.append(path)
    return W, H

def page(pid, name, items, title):
    pages.append({'id': pid, 'name': name})
    y = 0
    for it in items:
        w, h = add(pid, *it, y=y); y += h + 120

# 1 Scale, first run
page('scale', 'Scale · first run', [
    ('scale_390.dc.html', 'Scale · first run · 390 × 844', 'v0.57 · after (Scale pane, View pane) · Chord Paths Scales. First-run view kept as v0.57 (item 96 open): all five windows, split markers, gray ruler (97 open), string letters (103 open).',
     [('b', 'scale_first', 390, 'before'), ('a', 'scale_first', 390, 'after'), ('a', 'scale_first', 390, 'pane2'), ('cp', 'sc', 390)]),
    ('scale_360.dc.html', 'Scale · first run · 360 × 780', 'The narrowest phone: the head and the four Explore tabs on one row each.',
     [('b', 'scale_first', 360, 'before'), ('a', 'scale_first', 360, 'after')]),
    ('scale_834.dc.html', 'Scale · first run · 834 × 1194 (iPad upright)', 'Under 861 px: the phone layout, wider (spec 3.8.3).',
     [('b', 'scale_first', 834, 'before'), ('a', 'scale_first', 834, 'after'), ('cp', 'sc', 834)]),
    ('scale_1280.dc.html', 'Scale · first run · 1280 × 800', 'Lay B (recommended) · lay A · lay A at Neck size XS, the size at which the full neck fits the column.',
     [('b', 'scale_first', 1280, 'before'), ('a', 'scale_first', 1280, 'afterB'), ('a', 'scale_first', 1280, 'afterA'), ('a', 'scale_first', 1280, 'afterX'), ('cp', 'sc', 1280)]),
    ('scale_1440.dc.html', 'Scale · first run · 1440 × 900', 'The page caps at 1240 px (Chord Paths), so the neck is no wider than at 1280.',
     [('b', 'scale_first', 1440, 'before'), ('a', 'scale_first', 1440, 'afterB'), ('a', 'scale_first', 1440, 'afterA'), ('cp', 'sc', 1440)]),
], 'Scale')
page('over', 'Scale · Over on', [
    ('over_390.dc.html', 'Scale · Over on · 390 × 844', 'E major pentatonic over A major pentatonic. Before: the 3 Dec harness (v0.57 look). After: Over in the Scale pane; Degree in key pinned under the readout.',
     [('b', 'scale_over', 390, 'before'), ('a', 'scale_over', 390, 'after'), ('cp', 'sc', 390)]),
    ('over_834.dc.html', 'Scale · Over on · 834 × 1194', 'The same state, iPad upright.', [('b', 'scale_over', 834, 'before'), ('a', 'scale_over', 834, 'after'), ('cp', 'sc', 834)]),
    ('over_1280.dc.html', 'Scale · Over on · 1280 × 800', 'Lay B · lay A.', [('b', 'scale_over', 1280, 'before'), ('a', 'scale_over', 1280, 'afterB'), ('a', 'scale_over', 1280, 'afterA'), ('cp', 'sc', 1280)]),
], 'Over')
page('chord', 'Chord · Voicing', [
    ('chord_390.dc.html', 'Chord · Voicing · 390 × 844', 'Voicing · Arpeggio is the first control of the Chord pane; the readout carries ‹ ›, Arpeggio and ☆.',
     [('b', 'chord_voicing', 390, 'before'), ('a', 'chord_voicing', 390, 'after'), ('cp', 'ch', 390)]),
    ('chord_834.dc.html', 'Chord · Voicing · 834 × 1194', 'iPad upright.', [('b', 'chord_voicing', 834, 'before'), ('a', 'chord_voicing', 834, 'after'), ('cp', 'ch', 834)]),
    ('chord_1280.dc.html', 'Chord · Voicing · 1280 × 800', 'Lay B · lay A.', [('b', 'chord_voicing', 1280, 'before'), ('a', 'chord_voicing', 1280, 'afterB'), ('a', 'chord_voicing', 1280, 'afterA'), ('cp', 'ch', 1280)]),
    ('chord_1440.dc.html', 'Chord · Voicing · 1440 × 900', 'Lay B · lay A.', [('b', 'chord_voicing', 1440, 'before'), ('a', 'chord_voicing', 1440, 'afterB'), ('a', 'chord_voicing', 1440, 'afterA'), ('cp', 'ch', 1440)]),
], 'Chord')
page('finder', 'Chord finder', [
    ('finder_390.dc.html', 'Chord finder · 390 × 844', 'Open C tapped. The tap board first; the name at the display size (24 px) in its readout.',
     [('b', 'chord_finder', 390, 'before'), ('a', 'chord_finder', 390, 'after'), ('cp', 'ch', 390)]),
    ('finder_1280.dc.html', 'Chord finder · 1280 × 800', 'Lay B · lay A.', [('b', 'chord_finder', 1280, 'before'), ('a', 'chord_finder', 1280, 'afterB'), ('a', 'chord_finder', 1280, 'afterA'), ('cp', 'ch', 1280)]),
], 'Chord finder')
page('harmony', 'Harmony · Intervals', [
    ('intervals_390.dc.html', 'Harmony · Intervals · 390 × 844', 'C major, 3rds on strings 1–2, I. Before: the 3 Dec harness. After: Intervals · Chords · Modes is the first control of the Harmony pane.',
     [('b', 'intervals', 390, 'before'), ('a', 'intervals', 390, 'after'), ('cp', 'ch', 390)]),
    ('intervals_1280.dc.html', 'Harmony · Intervals · 1280 × 800', 'Lay B · lay A.', [('b', 'intervals', 1280, 'before'), ('a', 'intervals', 1280, 'afterB'), ('a', 'intervals', 1280, 'afterA'), ('cp', 'ch', 1280)]),
], 'Harmony')
page('learn', 'Learn · one step', [
    ('learn_390.dc.html', 'Learn · lesson 1.1, step 3 · 390 × 844', 'Before: no Learn in v0.57; shown is the step\'s own view as a link opens it (key C, scale, 0–15, Neutral, Notes). After: Learn lit in the head; the view locked; the step under the neck.',
     [('b', 'learn_step', 390, 'before'), ('a', 'learn_step', 390, 'after'), ('cp', 'ch', 390)]),
    ('learn_1280.dc.html', 'Learn · lesson 1.1, step 3 · 1280 × 800', 'Lay B: the text under the neck · lay A: the text in the column.',
     [('b', 'learn_step', 1280, 'before'), ('a', 'learn_step', 1280, 'afterB'), ('a', 'learn_step', 1280, 'afterA'), ('cp', 'ch', 1280)]),
], 'Learn')
page('sheets', 'Sheets and the ⋯ menu', [
    ('filter_390.dc.html', 'Filter sheet · 390 × 844', 'Before: the Filter panel opens inline above the neck. After: a sheet from the foot, 72 % at most, head with Done.',
     [('b', 'sheet_filter', 390, 'before'), ('a', 'sheet_filter', 390, 'after'), ('cp', 'sheet', 390)]),
    ('filter_1280.dc.html', 'Filter sheet · 1280 × 800', 'Lay B: centered, 600 px · lay A: over the control column.',
     [('b', 'sheet_filter', 1280, 'before'), ('a', 'sheet_filter', 1280, 'afterB'), ('a', 'sheet_filter', 1280, 'afterA'), ('cp', 'sheet', 1280)]),
    ('settings_390.dc.html', 'Settings sheet · 390 × 844', 'Before: a panel under the gear. After: a sheet; Theme a dropdown, Hand, Neck size and CAGED colors segmented.',
     [('b', 'sheet_settings', 390, 'before'), ('a', 'sheet_settings', 390, 'after'), ('cp', 'sheet', 390)]),
    ('settings_1280.dc.html', 'Settings sheet · 1280 × 800', 'Lay B · lay A.', [('b', 'sheet_settings', 1280, 'before'), ('a', 'sheet_settings', 1280, 'afterB'), ('a', 'sheet_settings', 1280, 'afterA'), ('cp', 'sheet', 1280)]),
    ('saved_390.dc.html', 'Saved sheet · 390 × 844', 'Before: Saved replaces the tab. After: a sheet over the view; rows on the bench with rules.',
     [('b', 'sheet_saved', 390, 'before'), ('a', 'sheet_saved', 390, 'after'), ('cp', 'sheet', 390)]),
    ('saved_1280.dc.html', 'Saved sheet · 1280 × 800', 'Lay B · lay A.', [('b', 'sheet_saved', 1280, 'before'), ('a', 'sheet_saved', 1280, 'afterB'), ('a', 'sheet_saved', 1280, 'afterA'), ('cp', 'sheet', 1280)]),
    ('menu_390.dc.html', 'The ⋯ menu · 390 × 844', 'Saved, Copy link and Help, in place of three head buttons; ⚙ beside it.', [('a', 'menu_more', 390, 'after'), ('cp', 'ch', 390)]),
], 'Sheets')

# Head and tabs page: one artboard with the tab-fit crops
def tabs_board():
    pid = 'head'; pages.insert(0, {'id': pid, 'name': 'Head and tabs'})
    cells = []
    for w in (390, 360):
        for v, lab in (('equal', 'Equal widths (spec 3.7): "Chord finder" cut' + (', "Harmony" cut' if w == 360 else '')), ('auto', 'Widths to the labels (drawn): every label whole'), ('finder', '"Finder" at equal widths' + (': "Harmony" still cut' if w == 360 else ': fits'))):
            cells.append(f'<div style="display: flex; flex-direction: column; gap: 6px"><div style="font: 600 16px/1.3 {F}; color: {INK}">{w} px · {html.escape(lab)}</div><img src="{B[f"tabs_{w}_{v}.webp"]}" alt="{w} px, {v}" style="display: block; width: {w}px; height: 112px; border: 1px solid {RULE}"></div>')
    grid = f'<div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 32px 40px">{"".join(cells)}</div>'
    W, H = 3 * 392 + 80 + 96, 900
    notes = ('Head, 56 px: the name; Learn · Explore, the one switch; ⋯ (Saved, Copy link, Help) and ⚙. The four Explore tabs: one segmented control under it. '
             'Measured with Fira Sans Condensed 600 at 16 px: "Chord finder" is 82.1 px of text; at 390 px each equal option is 90 px wide with 24 px of padding, so it needs 106. '
             'At widths to the labels the four take 312 px of the 350 px inside the frame (296 px at 360). Recommended: widths to the labels under 600 px; equal widths above.')
    src = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Head and Explore tabs</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link href="https://fonts.googleapis.com/css2?family=Fira+Sans+Condensed:wght@500;600&amp;family=Fira+Sans:wght@400;600&amp;display=swap" rel="stylesheet">
<style>
body{{margin:0}}
</style>
</helmet>
<div style="width: {W}px; min-height: {H}px; box-sizing: border-box; padding: 48px; background: {BG}; color: {INK}; display: flex; flex-direction: column; gap: 28px; font-family: {FS}">
<h1 style="margin: 0; font: 600 40px/1.1 {F}">Head and Explore tabs: does "Chord finder" fit?</h1>
<p style="margin: 0; max-width: 1100px; font: 400 16px/1.45 {FS}">{html.escape(notes)}</p>
{grid}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":{W},"height":{H}}}}}'>
class Component extends DCLogic {{
  renderVals() {{ return {{}}; }}
}}
</script>
</body>
</html>
'''
    open(f'{OUT}/project/Main.dc.html', 'w').write(src)
    boards['Main.dc.html'] = {'x': 0, 'y': 0, 'w': W, 'h': H, 'title': 'Head and Explore tabs', 'page': pid}
    order.insert(0, 'Main.dc.html')
tabs_board()
canvas = {'v': 3, 'createdOnFiles': {'v': 1, 'at': '2026-12-13T05:00:00Z'}, 'title': 'Fretboard Trainer · Chord Paths conformity mock-up (12 Dec)',
          'launch': {'view': 'canvas', 'page': 'head'}, 'pages': pages, 'boards': boards, 'order': order, 'notes': {}, 'designSystems': []}
json.dump(canvas, open(f'{OUT}/project/canvas.json', 'w'), indent=1, ensure_ascii=False)
print(len(boards), 'boards', [p['name'] for p in pages])
for k, v in boards.items(): print(k, v['w'], v['h'])
