/**
 * Whether this browser can draw WebGL, which the home page's 3D map needs. Checked once:
 * creating a context is not free, and the answer doesn't change while the page is open.
 * Old devices, some locked-down browsers and hardware acceleration turned off say no;
 * the home page then shows its painted stills instead.
 */
let cached: boolean | undefined;

export function hasWebGL(): boolean {
  if (cached !== undefined) return cached;
  try {
    const canvas = document.createElement("canvas");
    cached = (canvas.getContext("webgl2") ?? canvas.getContext("webgl")) !== null;
  } catch {
    cached = false;
  }
  return cached;
}
