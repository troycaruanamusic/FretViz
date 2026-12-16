# Device-feedback round 2 (15 Dec 2026, v0.64, item 202): the tint tokens --t-C … --t-D of core/design.css, from the CAGED colors
# and the neck's ground. Dark and Stage: each color mixed toward the Dark neck until its luminance is 0.167, so every tint is at
# least 3 : 1 against the neck on its fill alone and carries a white label at 4.5 : 1 or more. Light and High contrast: a pale mix
# toward the neck (a paler fill cannot reach 3 : 1 on a light ground, so the tile's edge, --dot-edge, carries the 3 : 1).
# Usage: python3 tint_tokens.py        prints the tokens and the contrasts
import sys
H = lambda h: [int(h[i:i + 2], 16) for i in (1, 3, 5)]
X = lambda c: '#%02X%02X%02X' % tuple(round(v) for v in c)
def lum(c):
    f = lambda v: v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4
    r, g, b = [f(x / 255) for x in c]; return 0.2126 * r + 0.7152 * g + 0.0722 * b
cr = lambda a, b: (max(lum(a), lum(b)) + 0.05) / (min(lum(a), lum(b)) + 0.05)
mix = lambda a, b, k: [x * k + y * (1 - k) for x, y in zip(a, b)]
SETS = {
  'dark': dict(zip('CAGED', ['#E5766B', '#E9A15C', '#DDD05A', '#7FA8E6', '#7CC68D'])),
  'light': dict(zip('CAGED', ['#DC6A5F', '#D98A3A', '#BFA91E', '#6690D8', '#4FA864'])),
  'contrast': dict(zip('CAGED', ['#E5483A', '#F08A00', '#E2C400', '#4A86E8', '#2FAE4E'])),
  'cb': dict(zip('CAGED', ['#E57697', '#FFC08B', '#9E9001', '#6B9CF9', '#6FDDDC'])),
}
NECK = {'dark': '#1B232A', 'stage': '#150A0C', 'light': '#ECEEE9', 'contrast': '#FFFFFF'}
EDGE = {'light': ([23, 33, 43], 0.55), 'contrast': ([0, 0, 0], 1.0)}
LAB = {'dark': '#FFFFFF', 'stage': '#FFFFFF', 'light': '#12181E', 'contrast': '#000000'}
TARGET, PALE = 0.167, {'light': 0.45, 'contrast': 0.45}
def deep(c, neck):
    lo, hi = 0.0, 1.0
    for _ in range(40):
        k = (lo + hi) / 2
        if lum(mix(c, neck, k)) > TARGET: hi = k
        else: lo = k
    return H(X(mix(c, neck, k)))
OUT = {}
for th, src in (('dark', 'dark'), ('stage', 'dark'), ('light', 'light'), ('contrast', 'contrast')):
    for pal in ('standard', 'cb'):
        s = SETS['cb' if pal == 'cb' else src]
        OUT[th, pal] = {L: (deep(H(h), H(NECK['dark'])) if th in ('dark', 'stage') else H(X(mix(H(h), H(NECK[th]), PALE[th])))) for L, h in s.items()}
if __name__ == '__main__':
    for (th, pal), t in OUT.items():
        print(f'{th} / {pal}: ' + ''.join(f'--t-{L}:{X(c)};' for L, c in t.items()))
        s = SETS['cb' if pal == 'cb' else {'stage': 'dark'}.get(th, th)]; n = H(NECK[th])
        for L, c in t.items():
            e = cr(mix(EDGE[th][0], c, EDGE[th][1]), n) if th in EDGE else 0
            print(f'   {L}: fill/neck {cr(c, n):.2f}  edge/neck {e:.2f}  label {cr(H(LAB[th]), c):.2f}  full fill/neck {cr(H(s[L]), n):.2f}  full/tint {cr(H(s[L]), c):.2f}')
