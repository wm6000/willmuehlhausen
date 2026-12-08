import type { RegionKey } from "@/data/cascades";

/**
 * The home page's 3D map: where its camera stops, and where the mountains are. A stop is a camera as Google Earth describes one, read straight off a
 * view's URL (@lat,lon,<alt>a,<range>d,<fov>y,<heading>h,<tilt>t): the point looked at,
 * the distance to it, the compass heading and the tilt from straight down. FlightMap turns
 * that into a map camera for the window it is in, so the same stop frames the same ground
 * at any size.
 *
 * The overview is Will's own framing. Each region's pinned mountains lie close to one
 * line on the ground (within 2 to 3 km), and its camera looks along that line from
 * behind the nearest, so the pins stack up the screen, near ones low and far ones high:
 * a column that suits a tall phone. The range is about 1.7 times the line's length,
 * which keeps both ends in frame at a 60 degree tilt. Three Fingers is the old still's
 * camera, close in from the west.
 *
 * A pinned mountain can have a view of its own (MOUNTAIN_VIEWS): clicking its pin flies
 * there and opens the work in the panel. Those aren't framed by hand. Every one centres the
 * summit at the same distance and tilt; only the side it is seen from differs.
 */

export type Camera = {
  /** [longitude, latitude] of the point looked at. */
  center: readonly [number, number];
  /** Metres from the camera to that point. */
  range: number;
  /** Compass direction looked toward, degrees. */
  heading: number;
  /** Degrees from straight down; 90 would be level. */
  tilt: number;
};

export type StopKey = "overview" | RegionKey | "three-fingers";

export const STOPS: Readonly<Record<StopKey, Camera>> = {
  // Will's Google Earth camera, aimed 0.25 degrees further west so a phone, which sees
  // only the middle, keeps the Mountain Loop and the featured logos in view.
  overview: { center: [-121.61, 46.99], range: 331326, heading: 13.7, tilt: 61.1 },
  // Will's Google Earth framing, looking east along the North Cascades Highway: Eldorado
  // and Ruby Mountain near, Slate Peak and Silver Star beyond.
  north: { center: [-120.9338695, 48.59736452], range: 114351, heading: 82.14, tilt: 56.64 },
  // East-southeast: Three Fingers, Mount Pugh, Glacier Peak.
  loop: { center: [-121.401, 48.141], range: 73000, heading: 98.5, tilt: 60 },
  // North-northwest: Dragontail (the Enchantments), Rock Mountain, Buck Mountain.
  leavenworth: { center: [-120.911, 47.721], range: 94000, heading: 347.7, tilt: 60 },
  // North-northeast: St. Helens, then Pinnacle Peak and Rainier.
  south: { center: [-121.978, 46.522], range: 137000, heading: 24.4, tilt: 60 },
  "three-fingers": { center: [-121.68738, 48.17135], range: 2900, heading: 80, tilt: 78 },
};

/** Peaks, by the labels the regions' mountains use: [longitude, latitude], from OpenStreetMap; the pinned
 * ones moved onto the highest point of the map's own terrain, so a view centres the top. */
export const PEAKS: Readonly<Record<string, readonly [number, number]>> = {
  "Mount Rainier": [-121.76049, 46.85288],
  "Mount Adams": [-121.49, 46.202],
  "Mount St. Helens": [-122.19573, 46.19139],
  "Mount Stuart": [-120.902, 47.4751],
  "Dragontail Peak": [-120.833, 47.47902],
  "Mount David": [-120.9898, 47.9629],
  "Glacier Peak": [-121.11307, 48.11199],
  "Mount Baker": [-121.813, 48.777],
  "Three Fingers": [-121.688, 48.17],
  "Mount Pilchuck": [-121.7977, 48.0579],
  "Eldorado Peak": [-121.13435, 48.53744],
  "Slate Peak": [-120.68022, 48.7415],
  "Silver Star Mountain": [-120.58521, 48.54789],
  "Lookout Mountain": [-120.1867, 48.3135],
  "Mount Pugh": [-121.37442, 48.14315],
  "Mount Howard": [-120.9545, 47.8145],
  "High Rock": [-121.9014, 46.6844],
  "Pinnacle Peak": [-121.73259, 46.75789],
  "Rock Mountain": [-120.97454, 47.79975],
  "Buck Mountain": [-120.91231, 48.09365],
  "Black Peak": [-120.8152, 48.5237],
  "Liberty Bell Mountain": [-120.6583, 48.5155],
  "Ruby Mountain": [-121.04286, 48.69439],
};

export type MountainView = {
  /** The URL segment under its region: /cascades/<region>/<slug>. */
  slug: string;
  camera: Camera;
};

/** Metres from the camera to the summit, and degrees from straight down, on every mountain's view. */
const PEAK_RANGE = 5000;
const PEAK_TILT = 65;

/** A mountain's own view: its summit dead centre, seen looking toward `heading`. */
function summitView(label: string, slug: string, heading: number): [string, MountainView] {
  const center = PEAKS[label];
  if (center === undefined) throw new Error(`No coordinates for ${label}`);
  return [label, { slug, camera: { center, range: PEAK_RANGE, heading, tilt: PEAK_TILT } }];
}

/**
 * Mountains with a view of their own, by the labels the regions' mountains use. The
 * heading is the one thing chosen per mountain: the side Will likes to see it from.
 */
export const MOUNTAIN_VIEWS: Readonly<Record<string, MountainView>> = Object.fromEntries([
  summitView("Mount Rainier", "mount-rainier", 76),
  summitView("Pinnacle Peak", "pinnacle-peak", 357),
  summitView("Mount St. Helens", "mount-st-helens", 37),
  summitView("Dragontail Peak", "dragontail-peak", 353),
  summitView("Buck Mountain", "buck-mountain", 292),
  summitView("Mount Pugh", "mount-pugh", 287),
  summitView("Glacier Peak", "glacier-peak", 78),
  summitView("Eldorado Peak", "eldorado-peak", 101),
  summitView("Slate Peak", "slate-peak", 15),
  summitView("Ruby Mountain", "ruby-mountain", 3),
  summitView("Silver Star Mountain", "silver-star-mountain", 242),
  summitView("Rock Mountain", "rock-mountain", 356),
]);

/** Three Fingers' three summits, south to north (from USGS lidar); the south one has the lookout. */
export const SUMMITS: readonly (readonly [number, number])[] = [
  [-121.68784, 48.16995],
  [-121.68738, 48.17135],
  [-121.69005, 48.17412],
];

/** Where each region's name sits on the overview, [longitude, latitude]. */
export const REGION_LABELS: Readonly<Record<RegionKey, readonly [number, number]>> = {
  north: [-120.62, 48.6],
  loop: [-121.5, 48.13],
  leavenworth: [-120.85, 47.72],
  south: [-121.8, 46.55],
};

/**
 * Each region's clickable outline: the hull of a circle round each of these points
 * ([longitude, latitude, km]), the same shapes the painted stills drew.
 */
const AREA_CENTRES: Readonly<Record<RegionKey, readonly (readonly [number, number, number])[]>> = {
  north: [[-121.1344, 48.5375, 16], [-120.6805, 48.7416, 16], [-120.5845, 48.5479, 16], [-120.1867, 48.3135, 16], [-120.45, 48.85, 16]],
  loop: [[-121.797, 48.057, 16], [-121.688, 48.17, 16], [-121.114, 48.112, 9], [-121.6, 48.255, 16]],
  leavenworth: [[-120.902, 47.4751, 13], [-120.8329, 47.479, 13], [-120.6611, 47.5969, 12], [-120.9745, 47.7998, 10], [-120.9122, 48.0936, 9], [-120.75, 47.8, 11]],
  south: [[-121.76, 46.853, 18], [-122.195, 46.191, 15], [-121.49, 46.202, 15]],
};

function hull(points: readonly (readonly [number, number])[]): [number, number][] {
  const pts = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o: readonly number[], a: readonly number[], b: readonly number[]) =>
    ((a[0] ?? 0) - (o[0] ?? 0)) * ((b[1] ?? 0) - (o[1] ?? 0)) - ((a[1] ?? 0) - (o[1] ?? 0)) * ((b[0] ?? 0) - (o[0] ?? 0));
  const half = (seq: readonly (readonly [number, number])[]) => {
    const out: [number, number][] = [];
    for (const p of seq) {
      while (out.length >= 2 && cross(out[out.length - 2] ?? p, out[out.length - 1] ?? p, p) <= 0) out.pop();
      out.push([p[0], p[1]]);
    }
    return out;
  };
  const lower = half(pts);
  const upper = half([...pts].reverse());
  return [...lower.slice(0, -1), ...upper.slice(0, -1)];
}

/** The outline round a region's points, in [longitude, latitude]. */
export function areaRing(region: RegionKey): [number, number][] {
  const lat0 = 47.5;
  const k = Math.cos((lat0 * Math.PI) / 180);
  // Work in a plane where a degree of longitude is as long as one of latitude, then back.
  const ring: [number, number][] = [];
  for (const [lon, lat, km] of AREA_CENTRES[region]) {
    const r = km / 111.2;
    for (let i = 0; i < 48; i++) {
      const a = (2 * Math.PI * i) / 48;
      ring.push([lon * k + r * Math.cos(a), lat + r * Math.sin(a)]);
    }
  }
  return hull(ring).map(([x, y]) => [x / k, y]);
}
