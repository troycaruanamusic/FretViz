// Shared core · note markers (Build A, E9 model, TC 25 Nov). A note marker is a rounded square: the corner is 20 % of the side
// (the .tile class; family spec 3.3, design build 13 Dec; was 27 %). The root is the same tile with a 2 px frame inside its
// edge in the label's color (the .froot class), so the frame takes any fill: solid, a two-window split or the hatch. Inlays
// stay round.
export const TILE = "tile";
export const ROOT = "tile froot";
// A tile's label color for its fill (design build: a label color per tile fill). The neutral chord tone is an ink tile, so its
// label is the bench color in Light (n-ct-lab); the neutral other note has its own; every CAGED fill, split or hatch takes the
// dark tile label (ink).
// A tinted window color (--t-*, v0.64) has its own label color per theme.
export const labOn = (fill) => (fill.startsWith("var(--t-") ? "var(--t-lab)" : fill === "var(--n-ct)" ? "var(--n-ct-lab)" : fill === "var(--n-other)" ? "var(--n-other-lab)" : "var(--ink)");
// A flat tile (v0.64, FretViz item 202): the second cue of a tinted note, beside its shade: the tile keeps its width and takes 70 %
// of its height, so it reads without color. The corner stays 20 % of the shorter side.
export const FLAT = 0.7;
export const flat = (side) => { const h = Math.round(side * FLAT); return { width: side, height: h, borderRadius: Math.round(h * 0.2) }; };
// An outline of width w in the element's fill (outlined shapes on the Chord tab's In key ladder): the fill shows only in the
// padding ring, so a split fill outlines in both colours.
export function outlineMask(w) {
  const m = "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)";
  return { padding: w, WebkitMask: m, WebkitMaskComposite: "xor", mask: m, maskComposite: "exclude" };
}
