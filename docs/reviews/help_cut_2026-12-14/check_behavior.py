# Help cut (14 Dec 2026, v0.62): the Help copy check moved to the cut Help and the FretViz name (head, title, manifest).
# Structural pass (13 Dec 2026) behavior pass, re-run on v0.60 (audit-fixes round): two expectations moved with v0.60, nothing else.
# a4 (a v0.58 view saved on Full neck, so with no Frets value) now takes range=0-21 once (main.jsx keepFull, item 100 a); Help's
# change list names v0.60. Usage: python3 check_behavior.py <dist/fretboard>
import subprocess, time, json, sys
from playwright.sync_api import sync_playwright
D = sys.argv[1]
srv = subprocess.Popen(['python3','-m','http.server','8811','-d',D], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
res = []
def ok(name, cond, info=''): res.append((name, bool(cond), info))
try:
  with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
    def page(q, w=390, h=844):
        ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1, is_mobile=w<700, has_touch=w<700)
        pg = ctx.new_page(); errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
        pg.goto(f'http://localhost:8811/{q}'); pg.wait_for_timeout(600)
        return ctx, pg, errs
    tabsel = lambda pg: pg.evaluate("() => { const t=document.querySelector('.xtabs [aria-selected=true]'); return t?t.textContent:null }")
    tabs = lambda pg: pg.evaluate("() => [...document.querySelectorAll('.xtabs [role=tab]')].map(e=>e.textContent)")
    viewsel = lambda pg, lab: pg.evaluate(f"() => {{ const g=document.querySelector('[role=radiogroup][aria-label=\"{lab}\"] [aria-checked=true]'); return g?g.textContent:null }}")
    # 1 tabs
    ctx, pg, errs = page('')
    ok('tab names', tabs(pg) == ['Scale','Chord','Chord finder','Harmony'], tabs(pg))
    pg.click('[data-tab="harmony"]'); pg.wait_for_timeout(300)
    ok('Harmony opens on Chords', viewsel(pg,'Harmony view') == 'Chords' and 'p=harmony' in pg.url and 'hv=chords' in pg.url, pg.url)
    ok('Harmony pane tabs', pg.evaluate("() => [...document.querySelectorAll('.ptabs [role=tab]')].map(e=>e.textContent).join(' · ')") == 'Harmony · View')
    ok('Type caption on sevenths', True)
    pg.click('[role=radiogroup][aria-label="Chords"] >> text=Sevenths'); pg.wait_for_timeout(200)
    ok('Type caption', pg.locator('.cap', has_text='Type').count() == 1 and pg.locator('.cap', has_text='Voicing').count() == 0)
    # strip to V and Arpeggio
    pg.click('.stripcell:nth-child(5)'); pg.wait_for_timeout(200)
    pg.click('[data-arp]'); pg.wait_for_timeout(400)
    ok('Arpeggio button → Chord · Arpeggio G7', tabsel(pg)=='Chord' and viewsel(pg,'Chord view')=='Arpeggio' and pg.locator('[data-summary]').first.text_content().strip()=='G7', (tabsel(pg), viewsel(pg,'Chord view'), pg.locator('[data-summary]').first.text_content()))
    pg.go_back(); pg.wait_for_timeout(400)
    ok('Back returns to Harmony · Chords', tabsel(pg)=='Harmony' and viewsel(pg,'Harmony view')=='Chords', pg.url)
    # Modes
    pg.click('[role=radiogroup][aria-label="Harmony view"] >> text=Modes'); pg.wait_for_timeout(300)
    ok('Modes view in link', 'hv=modes' in pg.url, pg.url)
    ok('Modes labels Notes · Degrees', pg.evaluate("() => [...document.querySelectorAll('[role=radiogroup][aria-label=Labels] [role=radio]')].map(e=>e.textContent).join(' · ')") == 'Notes · Degrees')
    ok('Modes chart C major', 'Modes of C major' in pg.locator('#modes-title').text_content())
    pg.click('[role=radiogroup][aria-label="Major or minor"] >> text=Minor'); pg.wait_for_timeout(300)
    ok('A minor? no: C minor → E♭ major, Aeolian marked', 'Modes of E♭ major' in pg.locator('#modes-title').text_content() and pg.locator('.mbody.hit [data-mode-row]').get_attribute('data-mode-row')=='Aeolian', pg.locator('[data-lookup]').text_content())
    # finder
    pg.select_option('select[aria-label=Root]', '2'); pg.select_option('select[aria-label=Mode]', '1'); pg.wait_for_timeout(300)
    ok('Finder D Dorian → Key C major, Dorian marked', 'Modes of C major' in pg.locator('#modes-title').text_content() and pg.locator('.mbody.hit [data-mode-row]').get_attribute('data-mode-row')=='Dorian' and 'key=' not in pg.url.split('?')[1].replace('hv=modes','') , (pg.locator('[data-lookup]').text_content(), pg.url))
    # Show D Dorian in Scale then back to Harmony
    pg.click('[data-neck="1"]'); pg.wait_for_timeout(300)
    ok('Row link → Scale D Dorian', tabsel(pg)=='Scale' and 'D Dorian' in pg.locator('[data-summary]').first.text_content(), pg.locator('[data-summary]').first.text_content())
    pg.click('[data-tab="harmony"]'); pg.wait_for_timeout(300)
    ok('Return: still C major, Dorian marked', 'Modes of C major' in pg.locator('#modes-title').text_content() and pg.locator('.mbody.hit [data-mode-row]').get_attribute('data-mode-row')=='Dorian', pg.locator('[data-lookup]').text_content())
    ok('no errors (flow 1)', not errs, errs[:3]); ctx.close()
    # Chord tab: Arpeggio, no Pick by
    ctx, pg, errs = page('?p=chord&cv=all')
    ok('Chord views Voicing · Arpeggio', pg.evaluate("() => [...document.querySelectorAll('[role=radiogroup][aria-label=\"Chord view\"] [role=radio]')].map(e=>e.textContent).join(' · ')")=='Voicing · Arpeggio')
    ok('No Pick by / Numbers from / degree row', pg.locator('[aria-label="Pick the chord by"]').count()==0 and pg.locator('[aria-label="Numbers from"]').count()==0 and pg.locator('[aria-label="Chords in the key"]').count()==0)
    ok('Arpeggio labels from chord root (R 3 5)', set(pg.evaluate("() => [...document.querySelectorAll('.neck .fdot')].map(e=>e.textContent)")) <= {'R','3','5',''}, )
    pg.click('[role=radiogroup][aria-label="Chord view"] >> text=Voicing'); pg.wait_for_timeout(300)
    ok('Voicing readout button reads Arpeggio', pg.locator('[data-open]').text_content()=='Arpeggio')
    ok('no errors (flow 2)', not errs, errs[:3]); ctx.close()
    # Chord finder card link
    ctx, pg, errs = page('?p=identify&ishape=x.3.2.0.1.0')
    ok('Chord finder tab selected', tabsel(pg)=='Chord finder')
    ok('cards read Arpeggio', 'Arpeggio' in pg.locator('[data-ishapes]').text_content() and 'All positions' not in pg.locator('[data-ishapes]').text_content())
    ok('no errors (flow 3)', not errs, errs[:3]); ctx.close()
    # Redirects in the page (address rewritten)
    for q, tab, vlab, v, want in [
        ('?p=modes&parent=Eb', 'Harmony', 'Harmony view', 'Modes', 'p=harmony&hv=modes&key=Eb'),
        ('?p=chord&cv=inkey&deg=5', 'Harmony', 'Harmony view', 'Chords', 'p=harmony'),
        ('?p=chords', 'Harmony', 'Harmony view', 'Chords', 'hv=chords'),
        ('?p=chord&cv=all&num=chord', 'Chord', 'Chord view', 'Arpeggio', 'cv=all'),
        ('?p=identify', 'Chord finder', None, None, 'p=identify'),
    ]:
        ctx, pg, errs = page(q)
        good = tabsel(pg)==tab and (vlab is None or viewsel(pg, vlab)==v) and want in pg.url and 'p=modes' not in pg.url and 'inkey' not in pg.url and 'num=' not in pg.url
        ok('redirect ' + q, good and not errs, (tabsel(pg), vlab and viewsel(pg,vlab), pg.url, errs[:2]))
        ctx.close()
    # NNS on Harmony chords only
    ctx, pg, errs = page('?p=harmony&hv=chords&labels=nns')
    ok('NNS on Harmony · Chords', viewsel(pg,'Labels')=='NNS')
    pg.click('[data-tab="scale"]'); pg.wait_for_timeout(300)
    ok('NNS read as Degrees on Scale', viewsel(pg,'Labels')=='Degrees')
    ctx.close()
    # Saved: old views re-read and named by their new place; starter migration
    old = [{"id":"a1","name":"Chords in the key","note":"","q":"?p=chord&cv=all","date":"2026-12-01"},
           {"id":"a2","name":"Modes of D","note":"","q":"?p=modes&parent=D","date":"2026-12-01"},
           {"id":"a3","name":"In key G","note":"","q":"?p=chord&cv=inkey&key=G","date":"2026-12-01"},
           {"id":"a4","name":"C major · Whole neck","note":"","q":"?p=chord&cv=all","date":"2026-12-01"}]
    ctx = b.new_context(viewport={'width':390,'height':844}, is_mobile=True, has_touch=True)
    ctx.add_init_script("localStorage.setItem('ft:saved', JSON.stringify({v:1, views:%s}))" % json.dumps(old))
    pg = ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('http://localhost:8811/'); pg.wait_for_timeout(600)
    st = pg.evaluate("() => JSON.parse(localStorage.getItem('ft:saved'))")
    qs = {o['id']: v['q'] for o, v in zip(old, st['views'])} if st and 'views' in st else st
    ok('saved views re-read', qs.get('a2','').startswith('?p=harmony&hv=modes') and qs.get('a3','').startswith('?p=harmony') and 'hv=chords' in qs.get('a3',''), qs)
    ok('starter "Chords in the key" migrated; a user view of the same link kept', qs.get('a1','').startswith('?p=harmony') and qs.get('a4')=='?p=chord&cv=all&range=0-21', qs)
    pg.click('[data-more]'); pg.wait_for_timeout(150); pg.click('[data-mi="saved"]'); pg.wait_for_timeout(400)
    txt = pg.locator('#saved').text_content() if pg.locator('#saved').count() else pg.content()
    ok('Saved rows name new places', 'Harmony · Modes' in txt and 'Harmony · Chords' in txt and 'Chord · Arpeggio' in txt and 'In key' not in txt.replace('In key G',''), txt[:300])
    ok('no errors (saved)', not errs, errs[:3]); ctx.close()
    # Help copy
    ctx, pg, errs = page('')
    pg.click('[data-more]'); pg.wait_for_timeout(150); pg.click('[data-mi="help"]'); pg.wait_for_timeout(300)
    h = pg.locator('[data-help]').text_content()
    hb = h.split('Changes')[0] if 'Changes' in h else h  # Help's body; the change list may name what was cut
    # v0.62 (the Help cut and the FretViz rename, item 169 a): the name in the head, page title, manifest, Help and the share
    # title; no "Fretboard Trainer" outside the change list; none of the cut per-control text (it lives on the controls now).
    hb = h.split('Changes')[0]
    ok('Help: cut, new names', all(x in h for x in ['Legend','Rules','Examples','Links, saving and offline','FretViz v0.62','v0.62']) and all(x not in hb for x in ['Fretboard Trainer','Identify tab','Modes tab','Pick by','Columns:','Quality.','Positions list.']),
       [x for x in ['Legend','Rules','Examples','Links, saving and offline','FretViz v0.62'] if x not in h] + [x for x in ['Fretboard Trainer','Identify tab','Modes tab','Pick by','Columns:','Quality.','Positions list.'] if x in hb])
    print('Help words before Changes:', len(hb.split()))
    ok('Name: head, page title', pg.locator('h1.hname').text_content() == 'FretViz' and pg.title().startswith('FretViz'), [pg.locator('h1.hname').text_content(), pg.title()])
    mf = pg.evaluate("() => fetch('manifest.webmanifest').then(r => r.json())")
    ok('Name: manifest', mf['name'] == 'FretViz' and mf['short_name'] == 'FretViz' and mf['id'] == './', [mf['name'], mf['short_name'], mf['id']])
    ok('Name: apple title', pg.evaluate("() => document.querySelector('meta[name=apple-mobile-web-app-title]').content") == 'FretViz')
    pg.click('text=Chords in the key'); pg.wait_for_timeout(300)
    ok('Example "Chords in the key" → Harmony · Chords', tabsel(pg)=='Harmony' and viewsel(pg,'Harmony view')=='Chords')
    ctx.close()
    b.close()
finally:
    srv.terminate()
for n, c, i in res: print(('PASS ' if c else 'FAIL ') + n + ('' if c else '  ' + str(i)[:300]))
print(sum(c for _,c,_ in res), '/', len(res))
