# Shared core · the family faces, vendored as subsets (design build, 13 Dec 2026; family spec 3.2, ChordCharts repo branch
# next, docs/family/Family_Design_System.md). The page loads them from fonts/ beside it (build.mjs copies this folder's
# .woff2 files and LICENSES.txt there; the service worker caches them): no font host at run time.
#   Fira Sans Condensed 500 and 600 (controls, numbers, names, labels, titles): the npm package @fontsource/fira-sans-condensed
#     5.x, its "latin" files as they are (already Google Fonts' latin subset).
#   Fira Sans 400, 500 and 600 (running text, hints, group headings): Google Fonts' Fira Sans TTFs, cut to the same latin set
#     plus the arrows ← ↑ → ↓ ↔ and ≤ ≥, which Help and the Modes chart print in running text.
#   Family Signs, by unicode-range: ♭ ♮ ♯ 𝄪 𝄫 from Noto Music (@fontsource/noto-music, its "music" file) and △ ▲ ◇ ○ ← → ↔
#     ≤ ≥ from DejaVu Sans. The spec names ♭ ♮ ♯ 𝄪 𝄫 △ ▲ ◇; ○ (Identify's open string) and the arrows are this app's additions,
#     for Condensed text, which has no arrow.
# Run: python3 core/fonts/make_fonts.py <@fontsource folder> <Fira Sans TTF folder> <DejaVuSans.ttf>   (needs fontTools, brotli)
import os, shutil, subprocess, sys

FS, FIRA, DEJAVU = sys.argv[1:4]
OUT = os.path.dirname(os.path.abspath(__file__))
LATIN = "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD"
ARROWS = "U+2190-2194,U+2264-2265"
MUSIC = "U+266D-266F,U+1D12A-1D12B"
SYM = "U+25B2-25B3,U+25C7,U+25CB,U+2190,U+2192,U+2194,U+2264-2265"
FEATURES = "kern,liga,calt,ccmp,locl,mark,mkmk,tnum,lnum,case"

def cut(src, dst, unicodes, features=FEATURES):
    subprocess.run(["pyftsubset", src, f"--unicodes={unicodes}", f"--layout-features={features}", "--flavor=woff2",
                    "--no-hinting", "--desubroutinize", f"--output-file={os.path.join(OUT, dst)}"], check=True)

for w in (500, 600):
    shutil.copy(os.path.join(FS, "fira-sans-condensed", "files", f"fira-sans-condensed-latin-{w}-normal.woff2"), os.path.join(OUT, f"fira-sans-condensed-{w}.woff2"))
for w, name in ((400, "Regular"), (500, "Medium"), (600, "SemiBold")):
    cut(os.path.join(FIRA, f"FiraSans-{name}.ttf"), f"fira-sans-{w}.woff2", LATIN + "," + ARROWS)
cut(os.path.join(FS, "noto-music", "files", "noto-music-music-400-normal.woff2"), "family-signs-music.woff2", MUSIC, "*")
cut(DEJAVU, "family-signs-sym.woff2", SYM, "*")
for f in sorted(os.listdir(OUT)):
    if f.endswith(".woff2"): print(f, os.path.getsize(os.path.join(OUT, f)))
