// Builds each app into one self-contained HTML file: the app's template with the shared and app CSS inlined, and its
// modules and React (from npm) compiled and bundled into one minified script (v0.53; until v0.52 the page loaded React and
// Babel from a CDN and compiled the JSX in the browser). Beside it, what makes the app installable and offline: the web app
// manifest, the icons and a service worker (core/sw.js) that caches them all.
//   npm run build              all apps
//   npm run build -- fretboard one app
// Output: dist/<app>/ (index.html, manifest.webmanifest, sw.js, icons/, fonts/). The build fails if a core module imports app code, if
// the page would load anything from another site, or if an app's data check reports a problem (Fretboard Trainer: the
// open-position list, apps/fretboard/data/open-voicings.csv, TC's scale patterns, apps/fretboard/data/scale-patterns.csv, and
// Help's change list, apps/fretboard/about.js).
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import * as esbuild from "esbuild";

const ROOT = path.dirname(new URL(import.meta.url).pathname);
const APPS = {
  fretboard: {
    template: "apps/fretboard/index.html",
    entry: "apps/fretboard/main.jsx",
    css: ["core/design.css", "apps/fretboard/app.css"],
    // Copied beside the page and cached by the service worker with it.
    manifest: "apps/fretboard/manifest.webmanifest",
    icons: "apps/fretboard/icons",
    // The family faces (design build, 13 Dec 2026): core/fonts/*.woff2 and their licenses, copied to fonts/ beside the page.
    fonts: "core/fonts",
    version: "apps/fretboard/version.js",
    // Its default export: a list of problems, empty when the data is good.
    // Since v0.56 also Help's change list and feedback address (about.js); its named export warnings prints without failing.
    // Since v0.59 also the link-redirect check (linkcheck.js): links from v0.41 to v0.58 open where their view now lives.
    check: (version) => `import { openProblems } from "./apps/fretboard/identify.js"; import { patternProblems } from "./apps/fretboard/paths.js"; import { STANDARD } from "./apps/fretboard/tunings.js"; import { aboutProblems, aboutWarnings } from "./apps/fretboard/about.js"; import { linkProblems } from "./apps/fretboard/linkcheck.js"; export default [...openProblems(STANDARD), ...patternProblems(STANDARD), ...aboutProblems(${JSON.stringify(version)}), ...linkProblems()]; export const warnings = aboutWarnings();`,
  },
};

const fail = (msg) => { console.error("build: " + msg); process.exit(1); };
// Data files: CSV is read as text (Fretboard Trainer's open-position list).
const LOADER = { ".js": "jsx", ".csv": "text" };
// Browsers the compiled script is written for: the newest syntax it may use (iOS and iPadOS Safari 15 is the oldest).
const TARGET = ["chrome100", "edge100", "firefox100", "safari15"];

// An app's data check: its code bundled for Node and run here; any problem fails the build.
async function check(name, code) {
  const res = await esbuild.build({
    absWorkingDir: ROOT, stdin: { contents: code, resolveDir: ROOT, loader: "js" }, bundle: true, format: "esm", platform: "node",
    loader: LOADER, charset: "utf8", write: false, logLevel: "warning",
  });
  const mod = await import("data:text/javascript;base64," + Buffer.from(res.outputFiles[0].text).toString("base64"));
  const problems = mod.default;
  for (const w of mod.warnings || []) console.warn(`build: ${name}: warning: ${w}`);
  if (problems.length) fail(`${name}: the data check found ${problems.length} problem${problems.length === 1 ? "" : "s"}:\n  ${problems.join("\n  ")}`);
}

async function build(name) {
  const app = APPS[name];
  if (!app) fail(`no app "${name}" (apps: ${Object.keys(APPS).join(", ")})`);
  const version = (fs.readFileSync(path.join(ROOT, app.version), "utf8").match(/VERSION\s*=\s*"([^"]+)"/) || [])[1];
  if (!version) fail(`no VERSION in ${app.version}`);
  if (app.check) await check(name, app.check(version));
  const res = await esbuild.build({
    absWorkingDir: ROOT,
    entryPoints: [app.entry],
    bundle: true,
    format: "iife",
    jsx: "automatic",
    define: { "process.env.NODE_ENV": '"production"' },
    minify: true,
    loader: LOADER,
    charset: "utf8",
    target: TARGET,
    // React's MIT licence notices are kept, at the end of the script.
    legalComments: "eof",
    write: false,
    metafile: true,
    logLevel: "warning",
  });

  // The shared core stands alone: no core module may import from an app (npm packages, such as React, are allowed).
  for (const [file, info] of Object.entries(res.metafile.inputs)) {
    if (!file.startsWith("core/")) continue;
    for (const imp of info.imports) if (!imp.path.startsWith("core/") && !imp.path.startsWith("node_modules/")) fail(`${file} imports ${imp.path}; the core must not depend on an app`);
  }

  const js = res.outputFiles[0].text.replace(/\n+$/, "");
  if (/^\s*(import|export)\b/m.test(js)) fail("bundle still has an import or export statement");
  if (/<\/script/i.test(js)) fail("bundle contains </script");
  const css = app.css.map((f) => fs.readFileSync(path.join(ROOT, f), "utf8").replace(/\n+$/, "")).join("\n");

  const tpl = fs.readFileSync(path.join(ROOT, app.template), "utf8");
  for (const m of ["<!-- build:css -->", "<!-- build:js -->"]) if (tpl.split(m).length !== 2) fail(`${app.template} needs one ${m}`);
  const html = tpl.split("<!-- build:css -->").join(css).split("<!-- build:js -->").join(js);

  // Nothing from another site (no CDN): no script, style sheet, image or font is fetched from an address with a host.
  const ext = html.match(/\b(?:src|href)\s*=\s*["']?(?:https?:)?\/\/[^"'\s>]*/gi) || [];
  if (ext.length) fail(`${app.template} loads from another site: ${ext.join(", ")}`);
  if (/@import|url\(\s*["']?(?:https?:)?\/\//i.test(css)) fail("the CSS loads from another site");

  const dir = path.join(ROOT, "dist", name);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const files = { "index.html": html };
  // The manifest and every icon it or the page names.
  const manifest = fs.readFileSync(path.join(ROOT, app.manifest), "utf8");
  files["manifest.webmanifest"] = manifest;
  for (const f of fs.readdirSync(path.join(ROOT, app.icons)).sort()) files["icons/" + f] = fs.readFileSync(path.join(ROOT, app.icons, f));
  if (app.fonts) for (const f of fs.readdirSync(path.join(ROOT, app.fonts)).sort()) if (/\.woff2$|^LICENSES\.txt$/.test(f)) files["fonts/" + f] = fs.readFileSync(path.join(ROOT, app.fonts, f));
  // Every face the CSS names is a file beside the page.
  for (const m of css.matchAll(/url\(\s*["']?(fonts\/[^"')\s]+)/g)) if (!(m[1] in files)) fail(`the CSS names ${m[1]}, which is not in ${app.fonts}`);
  const named = [...JSON.parse(manifest).icons.map((i) => i.src), ...[...html.matchAll(/<link [^>]*href="([^"]+)"/g)].map((m) => m[1])];
  for (const f of named) if (!(f in files)) fail(`${f} is named by the manifest or the page but is not in ${app.icons}`);
  for (const [f, data] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true });
    fs.writeFileSync(path.join(dir, f), data);
  }

  // The service worker: core/sw.js with the cache name for this build and the files it caches ("./" is the page).
  const hash = crypto.createHash("sha256");
  for (const f of Object.keys(files).sort()) hash.update(f).update(files[f]);
  const cache = `ft-${name}-${version}-${hash.digest("hex").slice(0, 10)}`;
  const list = Object.keys(files).map((f) => (f === "index.html" ? "./" : f));
  const sw = `const PREFIX = "ft-${name}-";\nconst CACHE = ${JSON.stringify(cache)};\nconst FILES = ${JSON.stringify(list)};\n` + fs.readFileSync(path.join(ROOT, "core/sw.js"), "utf8");
  fs.writeFileSync(path.join(dir, "sw.js"), sw);

  const kb = (n) => (n / 1024).toFixed(1) + " KB";
  const total = Object.values(files).reduce((n, d) => n + Buffer.byteLength(d), 0) + Buffer.byteLength(sw);
  console.log(`build: ${path.relative(ROOT, dir)}/index.html (${kb(Buffer.byteLength(html))}, ${Object.keys(res.metafile.inputs).length} modules); ${Object.keys(files).length + 1} files, ${kb(total)}; cache ${cache}`);
}

const names = process.argv.slice(2);
for (const n of names.length ? names : Object.keys(APPS)) await build(n);
