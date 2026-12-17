# Streamline round (v0.65, item 211): the Chord finder's names against an independent reading of them. Each name is read back here from
# its text alone (root, type, notes left out, bass, added notes) with formulas typed in semitones in this file, nothing read from the
# app, and must give exactly the notes it was made from. Also: the order of names (rule 2), the spelling of every note, and no name
# with "No chord", "No name" or "No match".
# Usage: python3 check_names.py <names.json from names_dump.mjs>
import json, re, sys
d = json.load(open(sys.argv[1])); bad = []
PC = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11); ACC = {'♭': -1, '♯': 1, '𝄫': -2, '𝄪': 2}
pc = lambda n: (PC[n[0]] + sum(ACC[c] for c in n[1:])) % 12
DEG = {'1': 0, '2': 2, '3': 4, '4': 5, '5': 7, '6': 9, '7': 11, '9': 2, '11': 5, '13': 9}
deg = lambda t: (DEG[t.lstrip('♭♯𝄫𝄪')] + sum(ACC[c] for c in t if c in ACC)) % 12
# Semitones from the root. A 9 in brackets: the 9th (or, in the plain 11, the 3rd) that custom leaves out unmarked.
F = {'': [0, 4, 7], 'm': [0, 3, 7], '7': [0, 4, 7, 10], 'm7': [0, 3, 7, 10], '9': [0, 2, 4, 7, 10], 'm9': [0, 2, 3, 7, 10], '11': [0, (2,), (4,), 5, 7, 10], 'm11': [0, (2,), 3, 5, 7, 10],
     '13': [0, (2,), 4, 7, 9, 10], 'm13': [0, (2,), 3, 7, 9, 10], '7add11': [0, 4, 5, 7, 10], 'm7add11': [0, 3, 5, 7, 10], 'maj7': [0, 4, 7, 11], 'm(maj7)': [0, 3, 7, 11], 'maj9': [0, 2, 4, 7, 11],
     'm(maj9)': [0, 2, 3, 7, 11], 'maj13': [0, (2,), 4, 7, 9, 11], 'maj7♯5': [0, 4, 8, 11], 'maj7♭5': [0, 4, 6, 11], 'maj7♯11': [0, 4, 6, 7, 11], 'maj9♯11': [0, 2, 4, 6, 7, 11], 'maj9♯5': [0, 2, 4, 8, 11],
     'maj13♯11': [0, (2,), 4, 6, 7, 9, 11], 'sus2': [0, 2, 7], 'sus4': [0, 5, 7], '7sus4': [0, 5, 7, 10], '7sus2': [0, 2, 7, 10], 'maj7sus2': [0, 2, 7, 11], 'maj7sus4': [0, 5, 7, 11], '9sus4': [0, 2, 5, 7, 10],
     '13sus4': [0, (2,), 5, 7, 9, 10], '7sus4♭9': [0, 1, 5, 7, 10], '7sus4♭9♭13': [0, 1, 5, 7, 8, 10], '7sus4♭13': [0, 5, 7, 8, 10], '6': [0, 4, 7, 9], 'm6': [0, 3, 7, 9], '6/9': [0, 2, 4, 7, 9],
     'm6/9': [0, 2, 3, 7, 9], 'add9': [0, 2, 4, 7], 'm(add9)': [0, 2, 3, 7], 'add11': [0, 4, 5, 7], 'm(add11)': [0, 3, 5, 7], 'dim': [0, 3, 6], 'dim7': [0, 3, 6, 9], 'dim(maj7)': [0, 3, 6, 11],
     'm7♭5': [0, 3, 6, 10], 'm9♭5': [0, 2, 3, 6, 10], 'aug': [0, 4, 8], 'aug7': [0, 4, 8, 10], 'm♯5': [0, 3, 8], 'm♭6': [0, 3, 7, 8], 'm7♯5': [0, 3, 8, 10], '7♭5': [0, 4, 6, 10], '7♭9': [0, 1, 4, 7, 10],
     '7♯9': [0, 3, 4, 7, 10], '7♯11': [0, 4, 6, 7, 10], '7♭13': [0, 4, 7, 8, 10], '7♭9♭13': [0, 1, 4, 7, 8, 10], '7♭9♯11': [0, 1, 4, 6, 7, 10], '7♯9♯11': [0, 3, 4, 6, 7, 10], '9♭5': [0, 2, 4, 6, 10],
     '9♯5': [0, 2, 4, 8, 10], '9♯11': [0, 2, 4, 6, 7, 10], '13♭9': [0, 1, 4, 7, 9, 10], '13♯11': [0, (2,), 4, 6, 7, 9, 10], '13♯9': [0, 3, 4, 7, 9, 10], '7♭9♯9': [0, 1, 3, 4, 7, 10], '7♭9♯5': [0, 1, 4, 8, 10],
     '7♭9♭5': [0, 1, 4, 6, 10], '7♯9♯5': [0, 3, 4, 8, 10], '7♯9♭5': [0, 3, 4, 6, 10], '7♯9♭13': [0, 3, 4, 7, 8, 10], '5': [0, 7]}
NOTE = r'[A-G][♭♯𝄫𝄪]?'
def read(name):
    """(root, must, may, missing, bass) as pitch classes from the name's text."""
    base, _, add = name.partition(' add ')
    m = re.match(rf'^({NOTE})(.*?)((?: \(no [35]\))*)(?:/({NOTE}))?$', base)
    root, sfx, tags, bass = m.groups()
    if sfx not in F and bass is None and '/' in base: raise ValueError(name)
    r = pc(root); must, may = set(), set()
    if sfx == '7alt': must, may = {r, (r + 4) % 12, (r + 10) % 12}, {(r + x) % 12 for x in (1, 3, 6, 8)}
    else:
        for x in F[sfx]: (may if isinstance(x, tuple) else must).add((r + (x[0] if isinstance(x, tuple) else x)) % 12)
    if '(no 3)' in tags: x = (r + 4) % 12; must.discard(x); may.discard(x)
    if '(no 5)' in tags: must.discard((r + 7) % 12)
    for t in filter(None, add.split(', ')): must.add((r + deg(t)) % 12)
    return r, must, may, tags.strip(), pc(bass) if bass else r, sfx
n = k = 0
for s in d['sets']:
    S = set(s['pcs']); names = [s['first']] + s['also']
    if re.search(r'No (chord|name|match)', ' '.join(names)) or not all(names): bad.append(('words', s)); continue
    # Every note the neck draws is spelled as the pitch it is, and numbered by its interval.
    if any(pc(x) != p for x, p in zip(s['notes'], s['pcs'])): bad.append(('spelling', s['first'], s['notes'], s['pcs']))
    if s['kind'] != 'note' and (sorted(iv for iv, _ in s['degs']) != sorted((p - s['root']) % 12 for p in S) or any(deg(l) != iv for iv, l in s['degs'])): bad.append(('numbers', s['first'], s['degs']))
    if s['kind'] in ('note', 'interval', 'numbers'):
        if s['kind'] == 'numbers' and {(s['b'] + deg(t)) % 12 for t in s['first'].split()} != S: bad.append(('cluster', s))
        if s['kind'] == 'interval' and {pc(x) for x in s['first'].split('–')} != S: bad.append(('interval', s))
        continue
    for i, nm in enumerate(names):
        r, must, may, tags, bass, sfx = read(nm); n += 1
        need = must | ({bass} if bass not in must else set())
        if not (need <= S and S <= need | may) or bass != s['b']: bad.append(('notes', nm, sorted(S), sorted(need), sorted(may), bass, s['b']))
    for b, ns in s['bassed']:
        for nm in ns:
            r, must, may, tags, bass, sfx = read(nm); k += 1
            if pc(b) != r or not (must <= S | {r} and S <= must | may): bad.append(('bassed', nm, sorted(S)))
# Rule 2's order: a complete name never stands after one with a note left out (a triad over the bass, rule 3, may close the list).
for s in d['sets']:
    if s['kind'] != 'chord' or s['first'].find(' add ') >= 0: continue
    t = [2 if '(no' in x else 0 for x in [s['first']] + s['also']]
    if t != sorted(t) and t[:-1] != sorted(t[:-1]): bad.append(('order', s['first'], s['also']))
p = d['parity']
print(f"shapes of 3+ strings, frets 0-7, four-fret span: {d['shapes']:,}; without a name: {d['unnamed']}; by kind {d['kinds']}")
print(f"note sets over every bass: {len(d['sets']):,}; names read back: {n:,}; names over a bass note read back: {k:,}; problems: {len(bad)}")
if p: print(f"against SteelViz's identify: {p['sets']:,} sets, {p['differences']} differences")
for b in bad[:10]: print('  ', b)
sys.exit(1 if bad or d['unnamed'] or (p and p['differences']) else 0)
