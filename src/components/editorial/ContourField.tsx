import type { ReactNode } from "react";

import { Box, Stack, TopoMap } from "@/ui";
import type { Gap, TopoContour } from "@/ui";
import { cx } from "@/ui";
import { contours, peaksFromSeed } from "@/lib/topo";

/**
 * A patch of map paper with contours behind whatever sits on it: the home page's field
 * map, carried through the rest of the site. Page mastheads, post headers, the statement
 * and the type-set plates all stand on one, each with its own landscape from its seed.
 *
 * The map is texture here, hidden from assistive tech, and the content on it gets the same
 * paper-coloured halo the hero's place names do.
 */

export type ContourFieldProps = {
  /** Picks the landscape. The same seed is the same hills, on every load. */
  seed: string;
  /** `band` for a wide header, `plate` for a card's 4:3 cover. */
  shape?: "band" | "plate";
  gap?: Gap;
  justify?: "start" | "end";
  className?: string;
  children: ReactNode;
};

const SIZES = { band: { width: 1200, height: 420 }, plate: { width: 400, height: 300 } } as const;

const cache = new Map<string, TopoContour[]>();
function terrain(seed: string, shape: "band" | "plate"): TopoContour[] {
  const key = `${shape}:${seed}`;
  const hit = cache.get(key);
  if (hit !== undefined) return hit;
  const { width, height } = SIZES[shape];
  const made = contours(peaksFromSeed(seed, width, height), width, height, {
    cell: shape === "plate" ? 6 : 10,
    interval: 0.07,
  });
  cache.set(key, made);
  return made;
}

export function ContourField({ seed, shape = "band", gap = 4, justify = "start", className, children }: ContourFieldProps) {
  const { width, height } = SIZES[shape];
  return (
    <Box className={cx("contour-field", `contour-field--${shape}`, className)}>
      <TopoMap width={width} height={height} contours={terrain(seed, shape)} fit="slice" className="contour-field__map" />
      <Stack gap={gap} justify={justify} className="contour-field__content">
        {children}
      </Stack>
    </Box>
  );
}
