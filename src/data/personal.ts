import type { RegionKey } from "@/data/cascades";

/**
 * The home page's second mode, Personal: the same map, with the places I go outside work
 * pinned on it instead of the portfolio. Each spot is a place with a note, and a photo
 * when there is one; clicking it opens the map's panel. See "The map" in docs/spec.md.
 *
 * A spot is pinned to a mountain by its label in the rendered views (`place`), so it can
 * only go where scripts/render-cascades.py already projects a peak: on the overview if
 * the overview places it, and on its region's view. A new place means adding it to that
 * script's PEAK table and the views' `peaks`, then re-rendering.
 *
 * Only what is true goes here. Photos go in public/personal/; there are none yet.
 */

export type PersonalPhoto = { src: string; alt: string };

export type PersonalSpot = {
  /** For the URL: ?open=personal:<id>. */
  id: string;
  /** The peak label in the views it is pinned to. */
  place: string;
  region: RegionKey;
  title: string;
  /** What the pin says under the title. */
  detail: string;
  note: string;
  photo?: PersonalPhoto;
};

export const PERSONAL: readonly PersonalSpot[] = [
  {
    id: "three-fingers",
    place: "Three Fingers",
    region: "loop",
    title: "Three Fingers lookout",
    detail: "Favourite hike",
    note:
      "My favourite hike. The trail ends at the fire lookout on the south summit, 6,850 feet up, in the Mountain Loop. It is also the mountain the featured projects hang from on this map.",
  },
];

export function personalSpot(id: string): PersonalSpot | undefined {
  return PERSONAL.find((s) => s.id === id);
}
