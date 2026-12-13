# Text contrast (WCAG 2.x 1.4.3) — Fretboard Trainer v0.57

Method: headless Google Chrome (Linux) via Playwright at 1366×768; every visible element with its own text node (plus select/input values) in 19 states (Scale default, pos=all, pos=2, Filter open, list=pos, dots=neutral (+pos=all), other=shown, labels=name, a chosen run, Chord voicing cards/rows/all/inkey, Identify with an open C shape, Modes with a row opened, Settings, Saved, Help) × 4 themes × 2 palettes (Standard, Color-safe `cb`). Colours are the browser’s computed values. Effective background = ancestors’ background colours and gradient stops composited in sRGB with cumulative opacity; for gradients (split markers, hatch) each stop is a candidate and the worst is reported. Thresholds: 4.5:1; 3:1 for large text (≥24 px, or ≥18.66 px and weight ≥700). De-duplicated by (role, selector, fg, bg, size, weight); “std+cb” = identical in both palettes.

Limits: fonts are the Linux system-ui fallback, not a phone’s; anti-aliasing not modelled; text over thin lines (strings under open-marker / ghost labels) is measured against the cell background only (see contrast_nontext.md for label-vs-string); hover/focus states not crawled; overlapping non-ancestor layers (e.g. a sticky board over content) are not modelled. Disabled controls are listed but marked exempt (WCAG 1.4.3 exempts inactive components).

## Summary

| Theme | distinct pairs | failing (non-exempt) | failing (disabled, exempt) |
|---|---|---|---|
| dark | 184 | 0 | 0 |
| stage | 184 | 0 | 0 |
| light | 184 | 0 | 0 |
| contrast | 184 | 0 | 0 |

## dark

### Failures

None.

### 12 lowest passing pairs (grouped by fg/bg/size/weight; roles joined)

| Role | fg | bg | ratio | need | size/wt | palette | states | sample |
|---|---|---|---|---|---|---|---|---|
| marker label on --n-other fill [neck] | #12181E --bg(=--on-sel,--ink) | #7D8992 --n-other | **4.99** | 4.5 | 15px/500 | std+cb | dots_neutral, dots_neutral_all | 6 |
| muted label on open (secondary/filtered) marker [neck]; chromatic / ghost note label on board (no marker) | #9AA6AE --muted | #24303A --track(=--ctl-hover) | **5.41** | 4.5 | 15px/600 | std+cb | chord_voicing, chord_voicing_rows, run_chosen, scale_pos2 | 3 |
| muted label on open (secondary/filtered) marker [neck] | #9AA6AE --muted | #24303A --track(=--ctl-hover) | **5.41** | 4.5 | 15px/500 | std+cb | run_chosen, scale_pos2 | 2 |
| chromatic / ghost note label on board (no marker); Identify string badge | #9AA6AE --muted | #24303A --track(=--ctl-hover) | **5.41** | 4.5 | 12px/600 | std+cb | identify_shape, other_shown | 7 |
| muted text (.text-muted) in .acard; muted text (.text-muted) in .iname; atag | #9AA6AE --muted | #24303A --track(=--ctl-hover) | **5.41** | 4.5 | 12px/500 | std+cb | chord_voicing, identify_shape | x x x 0 1 0 |
| marker label on --c-G fill [neck] | #12181E --bg(=--on-sel,--ink) | #9E9001 --c-G (worst of 2 stops: --c-A, --c-G) | **5.48** | 4.5 | 15px/500 | cb | filter_open, labels_name, list_pos, other_shown… | 6 |
| marker label on --c-G fill (root) [neck]; marker label on --c-G fill [neck] | #12181E --bg(=--on-sel,--ink) | #9E9001 --c-G (worst of 2 stops: --c-G, --c-E) | **5.48** | 4.5 | 15px/600 | cb | chord_all, filter_open, labels_name, list_pos… | R |
| marker label on --c-G fill [mini neck]; marker label on --c-G fill (root) [mini neck] | #12181E --bg(=--on-sel,--ink) | #9E9001 --c-G (worst of 2 stops: --c-A, --c-G) | **5.48** | 4.5 | 11px/600 | cb | chord_voicing, identify_shape | 3 |
| marker label on --c-C fill [neck]; marker label on --c-C fill (root) [neck] | #12181E --bg(=--on-sel,--ink) | #E5766B --c-C (worst of 2 stops: --c-D, --c-C) | **6.07** | 4.5 | 15px/600 | std | chord_all, chord_voicing, chord_voicing_rows, filter_open… | 3 |
| marker label on --c-C fill [neck] | #12181E --bg(=--on-sel,--ink) | #E5766B --c-C (worst of 2 stops: --c-C, --c-A) | **6.07** | 4.5 | 15px/500 | std | filter_open, labels_name, list_pos, other_shown… | 2 |
| marker label on --c-C fill [mini neck]; marker label on --c-C fill (root) [mini neck] | #12181E --bg(=--on-sel,--ink) | #E5766B --c-C (worst of 2 stops: --c-D, --c-C) | **6.07** | 4.5 | 11px/600 | std | chord_voicing, identify_shape | 3 |
| marker label on --c-C fill [neck]; marker label on --c-C fill (root) [neck] | #12181E --bg(=--on-sel,--ink) | #E57697 --c-C (worst of 2 stops: --c-D, --c-C) | **6.27** | 4.5 | 15px/600 | cb | chord_all, chord_voicing, chord_voicing_rows, filter_open… | 3 |

## stage

### Failures

None.

### 12 lowest passing pairs (grouped by fg/bg/size/weight; roles joined)

| Role | fg | bg | ratio | need | size/wt | palette | states | sample |
|---|---|---|---|---|---|---|---|---|
| marker label on --n-other fill [neck] | #12181E --ink | #A07A80 --n-other | **4.76** | 4.5 | 15px/500 | std+cb | dots_neutral, dots_neutral_all | 6 |
| marker label on --c-G fill [neck] | #12181E --ink | #9E9001 --c-G (worst of 2 stops: --c-A, --c-G) | **5.48** | 4.5 | 15px/500 | cb | filter_open, labels_name, list_pos, other_shown… | 6 |
| marker label on --c-G fill (root) [neck]; marker label on --c-G fill [neck] | #12181E --ink | #9E9001 --c-G (worst of 2 stops: --c-G, --c-E) | **5.48** | 4.5 | 15px/600 | cb | chord_all, filter_open, labels_name, list_pos… | R |
| marker label on --c-G fill [mini neck]; marker label on --c-G fill (root) [mini neck] | #12181E --ink | #9E9001 --c-G (worst of 2 stops: --c-A, --c-G) | **5.48** | 4.5 | 11px/600 | cb | chord_voicing, identify_shape | 3 |
| marker label on --c-C fill [neck]; marker label on --c-C fill (root) [neck] | #12181E --ink | #E5766B --c-C (worst of 2 stops: --c-D, --c-C) | **6.07** | 4.5 | 15px/600 | std | chord_all, chord_voicing, chord_voicing_rows, filter_open… | 3 |
| marker label on --c-C fill [neck] | #12181E --ink | #E5766B --c-C (worst of 2 stops: --c-C, --c-A) | **6.07** | 4.5 | 15px/500 | std | filter_open, labels_name, list_pos, other_shown… | 2 |
| marker label on --c-C fill [mini neck]; marker label on --c-C fill (root) [mini neck] | #12181E --ink | #E5766B --c-C (worst of 2 stops: --c-D, --c-C) | **6.07** | 4.5 | 11px/600 | std | chord_voicing, identify_shape | 3 |
| marker label on --c-C fill [neck]; marker label on --c-C fill (root) [neck] | #12181E --ink | #E57697 --c-C (worst of 2 stops: --c-D, --c-C) | **6.27** | 4.5 | 15px/600 | cb | chord_all, chord_voicing, chord_voicing_rows, filter_open… | 3 |
| marker label on --c-C fill [neck] | #12181E --ink | #E57697 --c-C (worst of 2 stops: --c-C, --c-A) | **6.27** | 4.5 | 15px/500 | cb | filter_open, labels_name, list_pos, other_shown… | 2 |
| marker label on --c-C fill [mini neck]; marker label on --c-C fill (root) [mini neck] | #12181E --ink | #E57697 --c-C (worst of 2 stops: --c-D, --c-C) | **6.27** | 4.5 | 11px/600 | cb | chord_voicing, identify_shape | 3 |
| marker label on --c-E fill [neck] | #12181E --ink | #6B9CF9 --c-E (worst of 2 stops: --c-E, --c-D) | **6.59** | 4.5 | 15px/500 | cb | filter_open, labels_name, list_pos, other_shown… | 2 |
| marker label on --c-E fill [neck]; marker label on --c-E fill (root) [neck] | #12181E --ink | #6B9CF9 --c-E (worst of 2 stops: --c-E, --c-D) | **6.59** | 4.5 | 15px/600 | cb | chord_all, filter_open, labels_name, list_pos… | 3 |

## light

### Failures

None.

### 12 lowest passing pairs (grouped by fg/bg/size/weight; roles joined)

| Role | fg | bg | ratio | need | size/wt | palette | states | sample |
|---|---|---|---|---|---|---|---|---|
| muted label on open (secondary/filtered) marker [neck]; chromatic / ghost note label on board (no marker) | #55616B --muted | #E2E7EA --track(=--ctl-hover) | **5.09** | 4.5 | 15px/600 | std+cb | chord_voicing, chord_voicing_rows, run_chosen, scale_pos2 | 3 |
| muted label on open (secondary/filtered) marker [neck] | #55616B --muted | #E2E7EA --track(=--ctl-hover) | **5.09** | 4.5 | 15px/500 | std+cb | run_chosen, scale_pos2 | 2 |
| chromatic / ghost note label on board (no marker); Identify string badge | #55616B --muted | #E2E7EA --track(=--ctl-hover) | **5.09** | 4.5 | 12px/600 | std+cb | identify_shape, other_shown | 7 |
| muted text (.text-muted) in .acard; muted text (.text-muted) in .iname; atag | #55616B --muted | #E2E7EA --track(=--ctl-hover) | **5.09** | 4.5 | 12px/500 | std+cb | chord_voicing, identify_shape | x x x 0 1 0 |
| marker label on --c-C fill [neck]; marker label on --c-C fill (root) [neck] | #12181E --ink | #DC6A5F --c-C (worst of 2 stops: --c-D, --c-C) | **5.34** | 4.5 | 15px/600 | std | chord_all, chord_voicing, chord_voicing_rows, filter_open… | 3 |
| marker label on --c-C fill [neck] | #12181E --ink | #DC6A5F --c-C (worst of 2 stops: --c-C, --c-A) | **5.34** | 4.5 | 15px/500 | std | filter_open, labels_name, list_pos, other_shown… | 2 |
| marker label on --c-C fill [mini neck]; marker label on --c-C fill (root) [mini neck] | #12181E --ink | #DC6A5F --c-C (worst of 2 stops: --c-D, --c-C) | **5.34** | 4.5 | 11px/600 | std | chord_voicing, identify_shape | 3 |
| div.slab in .neck; chromatic / ghost note label on board (no marker); div.ltr.numeral in .neck | #55616B --muted | #ECEEE9 --panel(=--panel2) | **5.43** | 4.5 | 12px/600 | std+cb | chord_all, chord_inkey, chord_voicing, chord_voicing_rows… | e |
| div.fnum in .neck; position ruler label (unlit); span.rd-s in .page; muted text (.text-muted) in .acard (+2 more) | #55616B --muted | #ECEEE9 --panel(=--panel2) | **5.43** | 4.5 | 12px/500 | std+cb | chord_all, chord_inkey, chord_voicing, chord_voicing_rows… | 0 |
| muted label on open (secondary/filtered) marker [neck]; chromatic / ghost note label on board (no marker) — EXEMPT (disabled) | #55616B --muted | #ECEEE9 --panel(=--panel2) | **5.43** | 4.5 | 15px/600 | std+cb | chord_inkey, dots_neutral_all, run_chosen, scale_all… | 5 |
| muted label on open (secondary/filtered) marker [neck]; chromatic / ghost note label on board (no marker) — EXEMPT (disabled) | #55616B --muted | #ECEEE9 --panel(=--panel2) | **5.43** | 4.5 | 15px/500 | std+cb | chord_inkey, chord_voicing, chord_voicing_rows, dots_neutral_all… | 6 |
| marker label on --c-G fill [neck] | #12181E --ink | #9E9001 --c-G (worst of 2 stops: --c-A, --c-G) | **5.48** | 4.5 | 15px/500 | cb | filter_open, labels_name, list_pos, other_shown… | 6 |

## contrast

### Failures

None.

### 12 lowest passing pairs (grouped by fg/bg/size/weight; roles joined)

| Role | fg | bg | ratio | need | size/wt | palette | states | sample |
|---|---|---|---|---|---|---|---|---|
| marker label on --c-C fill [neck]; marker label on --c-C fill (root) [neck] | #000000 --text(=--edge,--sel,--ink,--nut,--link,--fret,--inlay,--dot-edge,--hot,--n-ct) | #E5483A --c-C (worst of 2 stops: --c-D, --c-C) | **5.32** | 4.5 | 15px/600 | std | chord_all, chord_voicing, chord_voicing_rows, filter_open… | 3 |
| marker label on --c-C fill [neck] | #000000 --text(=--edge,--sel,--ink,--nut,--link,--fret,--inlay,--dot-edge,--hot,--n-ct) | #E5483A --c-C (worst of 2 stops: --c-C, --c-A) | **5.32** | 4.5 | 15px/500 | std | filter_open, labels_name, list_pos, other_shown… | 2 |
| marker label on --c-C fill [mini neck]; marker label on --c-C fill (root) [mini neck] | #000000 --text(=--edge,--sel,--ink,--nut,--link,--fret,--inlay,--dot-edge,--hot,--n-ct) | #E5483A --c-C (worst of 2 stops: --c-D, --c-C) | **5.32** | 4.5 | 11px/600 | std | chord_voicing, identify_shape | 3 |
| button | #B00018 #B00018 | #DCDCDC --bg | **5.35** | 4.5 | 16px/600 | std+cb | saved | Delete |
| marker label on --c-E fill (root) [neck]; marker label on --c-E fill [neck] | #000000 --text(=--edge,--sel,--ink,--nut,--link,--fret,--inlay,--dot-edge,--hot,--n-ct) | #4A86E8 --c-E (worst of 2 stops: --c-G, --c-E) | **5.87** | 4.5 | 15px/600 | std | chord_all, filter_open, labels_name, list_pos… | R |
| marker label on --c-E fill [neck] | #000000 --text(=--edge,--sel,--ink,--nut,--link,--fret,--inlay,--dot-edge,--hot,--n-ct) | #4A86E8 --c-E (worst of 2 stops: --c-E, --c-D) | **5.87** | 4.5 | 15px/500 | std | filter_open, labels_name, list_pos, other_shown… | 2 |
| marker label on --c-E fill (root) [mini neck]; marker label on --c-E fill [mini neck] | #000000 --text(=--edge,--sel,--ink,--nut,--link,--fret,--inlay,--dot-edge,--hot,--n-ct) | #4A86E8 --c-E | **5.87** | 4.5 | 11px/600 | std | chord_voicing, identify_shape | R |
| marker label on --c-G fill [neck] | #000000 --text(=--edge,--sel,--ink,--nut,--link,--fret,--inlay,--dot-edge,--hot,--n-ct) | #9E9001 --c-G (worst of 2 stops: --c-A, --c-G) | **6.44** | 4.5 | 15px/500 | cb | filter_open, labels_name, list_pos, other_shown… | 6 |
| marker label on --c-G fill (root) [neck]; marker label on --c-G fill [neck] | #000000 --text(=--edge,--sel,--ink,--nut,--link,--fret,--inlay,--dot-edge,--hot,--n-ct) | #9E9001 --c-G (worst of 2 stops: --c-G, --c-E) | **6.44** | 4.5 | 15px/600 | cb | chord_all, filter_open, labels_name, list_pos… | R |
| marker label on --c-G fill [mini neck]; marker label on --c-G fill (root) [mini neck] | #000000 --text(=--edge,--sel,--ink,--nut,--link,--fret,--inlay,--dot-edge,--hot,--n-ct) | #9E9001 --c-G (worst of 2 stops: --c-A, --c-G) | **6.44** | 4.5 | 11px/600 | cb | chord_voicing, identify_shape | 3 |
| marker label on --n-other fill [neck] | #FFFFFF --panel(=--panel2,--on-sel) | #5A5A5A --n-other | **6.9** | 4.5 | 15px/500 | std+cb | dots_neutral, dots_neutral_all | 6 |
| marker label on --c-D fill [neck]; marker label on --c-D fill (root) [neck] — EXEMPT (disabled) | #000000 --text(=--edge,--sel,--ink,--nut,--link,--fret,--inlay,--dot-edge,--hot,--n-ct) | #2FAE4E --c-D | **7.28** | 4.5 | 15px/600 | std | scale_all, scale_pos5_hatch | 3 |
