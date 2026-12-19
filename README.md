# Fretboard-Visualization-Tool
Guitar Fretboard Visualization Tool: FretViz (named Fretboard Trainer to v0.61), and the shared core the planned trainer apps will build on.

## Layout
- `core/`: shared by every app. Note names and keys, spelling, scales and modes (with the NNS modal reference data), chord formulas, the chord list and naming rule (`naming.js`, v0.65, shared with SteelViz), the link-format readers, the design system (`design.css`, tokens and controls, the control bar and the rounded-square note markers), the card grid, the tuning object (`tuning.js`: strings, open pitches, labels, gauges and fret count) handedness (`hand.js`, v0.52: Left-handed mirrors every element with the `.neck` class), the dot palette (`dots.js`, v0.55: the color-safe set swaps the CAGED colors on `<html data-dots>`, per browser; shown as Settings → CAGED colors: Color-safe since v0.57), React (`react.js`, from npm since v0.53), and offline (`offline.js` registers the service worker, `sw.js` is its source; v0.53). A core module never imports app code; the build fails if one does.
- `apps/fretboard/`: FretViz (guitar; the folder, build target `fretboard` and `ft:` storage keys keep the old name so settings carry over). Standard tuning, frets 0–21. Every view draws the neck first, its readout under it, then one sentence, at most a few controls, and the list.
  - Shell: `main.jsx` (state, tabs, Start over, the pinned neck), `head.jsx` (⋯: Start over, Copy link, Help; ⚙ Settings), `intro.jsx` (the welcome card), `settings.js` (Show all notes), `help.jsx`, `examples.js`, `about.js` (Feedback address and the change list; the build checks both), `desc.jsx` (one sentence a view), `version.js`.
  - Scale: `scale.jsx` (Key, the one Scale menu, Labels), `pathlist.jsx` (Positions as cards, Runs as rows with a Filter), `paths.js` (the path engine; TC's 15 patterns in `data/scale-patterns.csv`, each checked by the build).
  - Chord: `chord.jsx` (Voicing · Arpeggio), `atlaschords.jsx` (the voicing on the neck, the cards, `familiar`), `chordshapes.js` (every generated shape), `openvoicings.js` with `data/open-voicings.csv` (checked by the build).
  - Chord finder: `atlasidentify.jsx`, `identify.js`; the names are `core/naming.js`.
  - Harmony: `harmony.jsx`, `chords.jsx`.
  - The neck: `neck.jsx` (the board, positions, the tint, the ruler, `centerFrets`), `guitar.js` (Neck sizes, the size a screen starts on), `caged.js` (windows, colors, shape names), `listfilter.jsx`, `listfoot.jsx`.
  - Links: `url.js` (every parameter; old ones are read and opened where their view now lives, or read past), `linkcheck.js` (old links and where each must open; the build fails if one does not).
  - Kept out of the build: `modes.jsx` (since v0.63), `over.js` and `over.jsx` (since v0.65); BACKLOG §4 says how to bring them back.
- `apps/fretboard/manifest.webmanifest` and `apps/fretboard/icons/` (v0.53; home-screen icons from favicon A since v0.63): the web app manifest and the icons (`icon.svg`, `icon-maskable.svg` and `apple-touch.svg` are the sources; the PNGs were made from them with `rsvg-convert` and are committed, as Netlify's build has no SVG renderer).
- `build.mjs`: builds each app into `dist/<app>/`: one self-contained HTML file (`index.html`; React, the app and the CSS inlined), the manifest, the icons and `sw.js`.
- `docs/`: `Review_Process.md` (how the three apps' rounds work; read first), `HANDOFF.md` (state between chats), `User_Test_Script.md`, `CHANGELOG.md`, `BACKLOG.md`, `DEVICE_CHECKLIST.md`, and `reviews/` (docs-only reviews; no app code).

## Build
```sh
npm install
npm run build            # every app
npm run build -- fretboard
```
`dist/` is build output and is not committed. Edit `core/` and `apps/`, never the built file. Netlify runs the build (`netlify.toml`) for Deploy Previews and for production, which publishes from the `production` branch.

Since v0.53 the JSX is compiled at build time (esbuild, automatic runtime) and React 18.2.0 is bundled from npm into the page: nothing is loaded from a CDN, and the build fails if the page names another site. The page also runs opened as a file. Served over HTTPS it is installable, and its service worker caches the page, manifest and icons, so after one visit the app runs offline; each build has its own cache name (version + content hash), so a new deploy reaches the next open.

To remake the icons after editing a source: `rsvg-convert -w 192 -h 192 icon.svg -o icon-192.png`, `-w 512 -h 512 icon.svg -o icon-512.png`, `-w 512 -h 512 icon-maskable.svg -o icon-maskable-512.png`, `-w 180 -h 180 apple-touch.svg -o apple-touch-icon.png` (in `apps/fretboard/icons/`). The tab icon: `rsvg-convert -w 32 -h 32 favicon.svg -o favicon-32.png`.
