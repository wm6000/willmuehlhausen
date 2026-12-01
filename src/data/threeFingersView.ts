/**
 * The home page's still of Three Fingers: generated, not written, by
 * scripts/render-three-fingers.py, which also writes the images it describes.
 * Elevation: USGS 3DEP. Imagery: USDA NAIP. Trail: (c) OpenStreetMap contributors, ODbL.
 *
 * Positions are percentages of the image, top-left origin, projected with the same
 * camera that drew it: each pin's point is the top of its summit. Heights are read off
 * the same elevation data, in feet, to the nearest 10. The image is 2:1; the page fits
 * it to the window's height.
 */

export const VIEW = {
  width: 3200,
  height: 1600,
  light: "/three-fingers/view-light.webp",
  dark: "/three-fingers/view-dark.webp",
  /** The three summits, south to north; the south one carries the fire lookout. */
  pins: [{"name": "South Peak", "feet": 6850, "x": 54.16, "y": 52.55}, {"name": "Middle Peak", "feet": 6800, "x": 50.02, "y": 53.03}, {"name": "North Peak", "feet": 6720, "x": 40.17, "y": 55.36}],
} as const;
