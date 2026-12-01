/**
 * Made-up contour maps, for the texture behind headers and plates: a few gaussian hills
 * on a gentle ripple, contoured by marching squares. (The home page's mountain is real
 * and pre-rendered; see scripts/render-three-fingers.py.)
 *
 * Deterministic: the same map on every load and in every theme, so it reads as a place
 * rather than a screensaver.
 */

export type Point = { x: number; y: number };
export type Peak = Point & { height: number; spread: number };
export type Contour = { d: string; index: boolean };

function ripple(x: number, y: number): number {
  return (
    0.07 * Math.sin(x * 0.009 + 0.7) * Math.cos(y * 0.013 + 1.9) +
    0.045 * Math.sin((x + y) * 0.017 + 2.3) +
    0.03 * Math.cos(x * 0.031 - y * 0.024)
  );
}

export function heightAt(peaks: readonly Peak[], x: number, y: number): number {
  let h = ripple(x, y);
  for (const p of peaks) {
    const dx = x - p.x;
    const dy = y - p.y;
    h += p.height * Math.exp(-(dx * dx + dy * dy) / (2 * p.spread * p.spread));
  }
  return h;
}

const f = (n: number) => n.toFixed(1);

/**
 * Contour lines at a fixed interval, each level one path of short segments. Segments are
 * not joined into polylines: at an 8-unit cell they read as continuous lines, and joining
 * them would be most of the code for none of the picture.
 */
export function contours(
  peaks: readonly Peak[],
  width: number,
  height: number,
  { cell = 8, interval = 0.065, indexEvery = 5 } = {},
): Contour[] {
  const cols = Math.ceil(width / cell) + 1;
  const rows = Math.ceil(height / cell) + 1;
  const v = new Float64Array(cols * rows);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) v[r * cols + c] = heightAt(peaks, c * cell, r * cell);
  }
  return contoursFromGrid({ values: v, cols, rows, cell }, { interval, indexEvery });
}

/** Heights sampled on a regular grid, row-major from the top-left, `cell` units apart. */
export type HeightGrid = { values: ArrayLike<number>; cols: number; rows: number; cell: number };

/** Marching squares over a height grid: the same lines whether the grid is made up or real. */
export function contoursFromGrid(grid: HeightGrid, { interval, indexEvery = 5 }: { interval: number; indexEvery?: number }): Contour[] {
  const { values, cols, rows, cell } = grid;
  let min = Infinity;
  let max = -Infinity;
  for (let i = 0; i < cols * rows; i++) {
    const h = values[i] ?? 0;
    min = Math.min(min, h);
    max = Math.max(max, h);
  }
  const at = (r: number, c: number) => values[r * cols + c] ?? 0;

  const out: Contour[] = [];
  for (let k = Math.ceil(min / interval); k * interval <= max; k++) {
    const level = k * interval;
    const t = (a: number, b: number) => (level - a) / (b - a);
    const parts: string[] = [];

    for (let r = 0; r < rows - 1; r++) {
      for (let c = 0; c < cols - 1; c++) {
        const tl = at(r, c);
        const tr = at(r, c + 1);
        const br = at(r + 1, c + 1);
        const bl = at(r + 1, c);
        const idx = (tl > level ? 8 : 0) | (tr > level ? 4 : 0) | (br > level ? 2 : 0) | (bl > level ? 1 : 0);
        if (idx === 0 || idx === 15) continue;

        const x = c * cell;
        const y = r * cell;
        const top = `${f(x + cell * t(tl, tr))} ${f(y)}`;
        const right = `${f(x + cell)} ${f(y + cell * t(tr, br))}`;
        const bottom = `${f(x + cell * t(bl, br))} ${f(y + cell)}`;
        const left = `${f(x)} ${f(y + cell * t(tl, bl))}`;
        const seg = (a: string, b: string) => parts.push(`M${a}L${b}`);

        switch (idx) {
          case 1: case 14: seg(left, bottom); break;
          case 2: case 13: seg(bottom, right); break;
          case 3: case 12: seg(left, right); break;
          case 4: case 11: seg(top, right); break;
          case 6: case 9: seg(top, bottom); break;
          case 7: case 8: seg(top, left); break;
          // Saddles: either pairing is a valid contour; pick one and keep it.
          case 5: seg(top, right); seg(left, bottom); break;
          case 10: seg(top, left); seg(bottom, right); break;
        }
      }
    }
    if (parts.length > 0) out.push({ d: parts.join(""), index: k % indexEvery === 0 });
  }
  return out;
}

/**
 * A few hills placed by a seed, for the smaller maps behind headers and plates: each page
 * or project gets its own landscape, and gets the same one every time.
 */
export function peaksFromSeed(seed: string, width: number, height: number, count = 4): Peak[] {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  // mulberry32: small, fast, and good enough to scatter four hills.
  const next = () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const size = Math.min(width, height);
  return Array.from({ length: count }, () => ({
    x: next() * width,
    y: next() * height,
    height: 0.35 + next() * 0.6,
    spread: size * (0.18 + next() * 0.22),
  }));
}
