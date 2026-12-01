import { Box, Figure, ViewPin } from "@/ui";
import { VIEW } from "@/data/threeFingersView";
import { useWindowSize, windowXToPicture } from "@/components/cascades/spread";

/**
 * Level 3 of the home page's map: Three Fingers, my favourite hike, as a still. A rendered view
 * from the west, close on the three rock summits with the trail climbing to the fire
 * lookout, and the North Cascades behind out to Glacier Peak. The three featured projects
 * are pinned to the three summits, each by its logo and name; the mountain is the setting,
 * and its summits go unnamed.
 *
 * The picture is real terrain, rendered ahead of time by scripts/render-three-fingers.py
 * from USGS lidar and USDA aerial photography (one image per theme; CSS shows the one
 * that matches), so the page ships two small images and no 3D library. The same script
 * projects the summits, so each leader line ends on the summit the picture shows. See
 * Design direction in docs/spec.md.
 */

export type SummitStop = { slug: string; to: string; label: string; logo: string; external?: boolean | undefined };

export type ThreeFingersProps = {
  /** Up to three, pinned to the south, middle and north summits in that order. */
  stops: readonly SummitStop[];
};

/**
 * Where the pins' heads go: in the sky above the summits, spread evenly across the
 * window, left to right in the order the summits stand in the
 * picture. The summits themselves are 100 to 300 m apart, so heads on them would stack.
 */
const HEAD_SLOTS = [20, 50, 80];   // % of the window's width (see spread.ts)
const HEAD_ROW = 35;

export function ThreeFingers({ stops }: ThreeFingersProps) {
  const win = useWindowSize();
  const placed = stops.flatMap((stop, i) => {
    const pin = VIEW.pins[i];
    return pin === undefined ? [] : [{ stop, pin }];
  });
  const byPosition = [...placed].sort((a, b) => a.pin.x - b.pin.x);
  const aspect = VIEW.height / VIEW.width;

  return (
    <Box className="view">
      <Figure
        eager
        src={VIEW.light}
        alt="Three Fingers from the west: its three rock summits and snowfields, the trail climbing to the lookout, and the North Cascades behind out to Glacier Peak"
        className="view__image view__image--light"
      />
      <Figure
        src={VIEW.dark}
        alt="Three Fingers by night, from the west, with Glacier Peak on the horizon"
        className="view__image view__image--dark"
      />
      {byPosition.map(({ stop, pin }, slot) => (
        <ViewPin
          key={stop.to}
          at={{ x: pin.x, y: pin.y }}
          head={{ x: windowXToPicture(HEAD_SLOTS[slot] ?? 50, win, VIEW.width / VIEW.height), y: HEAD_ROW }}
          aspect={aspect}
          logo={stop.logo}
          label={stop.label}
          to={stop.to}
          external={stop.external}
        />
      ))}
    </Box>
  );
}
