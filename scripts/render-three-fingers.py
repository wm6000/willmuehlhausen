"""Render the home page's still of Three Fingers, in light and dark, plus where its pins go.

Run: python -I scripts/render-three-fingers.py <datadir>

Downloads its inputs into <datadir> on first run (kept out of git) and writes
public/three-fingers/view-light.webp, view-dark.webp and src/data/threeFingersView.ts.

Inputs, all public:
  Elevation  USGS 3DEP (1 m lidar where flown), exportImage from
             elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer
  Imagery    USDA NAIP aerial photography, ~0.3-0.6 m, exportImage from
             imagery.nationalmap.gov/arcgis/rest/services/USGSNAIPImagery/ImageServer
  Trail      OpenStreetMap: <datadir>/osm.xml, from
             https://api.openstreetmap.org/api/0.6/map?bbox=-121.80,48.12,-121.62,48.20
Each comes in three nested levels around the summits, sharp near and coarse far.

How it draws: a heightfield ray-caster, one ray per image column ("voxel space"). Each
column samples the terrain outward from the camera at geometrically growing steps,
projects each sample to a screen row, and a pixel shows the nearest sample reaching up
to it, blended with the one before so steep faces don't step. The camera looks level and
the horizon is placed so the summits sit where wanted, which is how the still looks down
onto the mountain without tilting its verticals. Rendered at 2x and downsampled.

The summits are 100 to 300 m apart, so at any natural framing they sit close together.
The page spreads the pins' heads evenly across the frame and runs a leader line from each
head down to its summit, the way a printed map labels a crowded ridge; this script only
says where the summits are.
"""
import json, math, os, sys, urllib.request
import xml.etree.ElementTree as ET
import numpy as np
from PIL import Image, ImageDraw

DATA = sys.argv[1]
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FT = 3.28084

LAT0, LON0 = 48.1713, -121.6875  # between the three summits
KM_LON = 111.32 * math.cos(math.radians(LAT0))
KM_LAT = 110.57

def to_m(lat, lon):
    return (np.asarray(lon) - LON0) * KM_LON * 1000, (np.asarray(lat) - LAT0) * KM_LAT * 1000

def to_ll(x, y):
    return LAT0 + np.asarray(y) / (KM_LAT * 1000), LON0 + np.asarray(x) / (KM_LON * 1000)

# The three summits, south to north, as local maxima of the 2 m 3DEP lidar on the summit
# ridge (6,851, 6,804 and 6,724 ft). The south one carries the fire lookout: its 6,851 ft
# matches the lookout's published 6,854, and it is within ~10 m of OpenStreetMap's node.
SUMMITS = [("South Peak", 48.16995, -121.68784), ("Middle Peak", 48.17135, -121.68738), ("North Peak", 48.17412, -121.69005)]

# ── Inputs ───────────────────────────────────────────────────────────────────────
ELEV_URL = "https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer/exportImage"
NAIP_URL = "https://imagery.nationalmap.gov/arcgis/rest/services/USGSNAIPImagery/ImageServer/exportImage"
# name: (x0, x1, y0, y1 in metres from the summits, elevation m/px, imagery m/px)
LEVELS = {
    "summit": (-2400, 1400, -1500, 2300, 2.0, 1.1),
    "near": (-9000, 9000, -9000, 9000, 9.0, 5.0),
    "far": (-22000, 72000, -48000, 40000, 47.0, 31.5),
}

def fetch(url, path):
    if os.path.exists(path): return
    req = urllib.request.Request(url, headers={"User-Agent": "map-render-script/1.0"})
    with urllib.request.urlopen(req, timeout=300) as r, open(path, "wb") as f:
        f.write(r.read())

def fetch_tiled(url, x0, x1, y0, y1, w, h, fmt, path, part=1500):
    """Big exports time out at the server, so ask for pieces no wider than `part` and stitch."""
    if os.path.exists(path): return
    nx, ny = math.ceil(w / part), math.ceil(h / part)
    out = Image.new("RGB", (w, h))
    for i in range(nx):
        for j in range(ny):
            px0, px1 = i * w // nx, (i + 1) * w // nx
            py0, py1 = j * h // ny, (j + 1) * h // ny        # rows from the north
            mx0 = x0 + (x1 - x0) * px0 / w; mx1 = x0 + (x1 - x0) * px1 / w
            my1 = y1 - (y1 - y0) * py0 / h; my0 = y1 - (y1 - y0) * py1 / h
            (s, wl), (n, e) = to_ll(mx0, my0), to_ll(mx1, my1)
            piece = f"{path}.{i}-{j}"
            fetch(f"{url}?bbox={float(wl)},{float(s)},{float(e)},{float(n)}&bboxSR=4326&imageSR=4326&f=image"
                  f"&size={px1 - px0},{py1 - py0}&{fmt}", piece)
            out.paste(Image.open(piece).convert("RGB"), (px0, py0))
    out.save(path, quality=95)

class Raster:
    """A lat/lon-aligned raster over a metric box, sampled bilinearly by metres."""
    def __init__(self, a, x0, x1, y0, y1):
        self.a = a; self.x0, self.x1, self.y0, self.y1 = x0, x1, y0, y1
        self.h, self.w = a.shape[:2]

    def coords(self, x, y):
        cx = (x - self.x0) / (self.x1 - self.x0) * self.w - 0.5
        cy = (self.y1 - y) / (self.y1 - self.y0) * self.h - 0.5  # row 0 is north
        inside = (cx >= 0) & (cy >= 0) & (cx < self.w - 1) & (cy < self.h - 1)
        return np.clip(cx, 0, self.w - 1.001), np.clip(cy, 0, self.h - 1.001), inside

    def sample(self, cx, cy, arr=None):
        a = self.a if arr is None else arr
        c0 = np.floor(cx).astype(int); r0 = np.floor(cy).astype(int)
        fx = cx - c0; fy = cy - r0
        if a.ndim == 3: fx, fy = fx[..., None], fy[..., None]
        return (a[r0, c0] * (1 - fx) * (1 - fy) + a[r0, c0 + 1] * fx * (1 - fy)
                + a[r0 + 1, c0] * (1 - fx) * fy + a[r0 + 1, c0 + 1] * fx * fy)

def load_level(name):
    x0, x1, y0, y1, em, im = LEVELS[name]
    (s, w), (n, e) = to_ll(x0, y0), to_ll(x1, y1)
    bbox = f"{float(w)},{float(s)},{float(e)},{float(n)}"
    # In lat/lon the server makes each pixel square *in degrees* and widens the box to fit
    # if the size disagrees, so heights follow the box's degree proportions. Pixels are
    # then taller than wide on the ground (by 1/cos(latitude)); Raster maps by fraction of
    # the box, and the gradients below use each axis's own spacing.
    deg_ratio = float(n - s) / float(e - w)
    ew = int((x1 - x0) / em); eh = int(round(ew * deg_ratio))
    iw = int((x1 - x0) / im); ih = int(round(iw * deg_ratio))
    common = f"bbox={bbox}&bboxSR=4326&imageSR=4326&f=image"
    epath, ipath = f"{DATA}/elev-{name}.tif", f"{DATA}/naip-{name}.jpg"
    fetch(f"{ELEV_URL}?{common}&size={ew},{eh}&format=tiff&pixelType=F32&interpolation=RSP_BilinearInterpolation", epath)
    fetch_tiled(NAIP_URL, x0, x1, y0, y1, iw, ih, "format=jpg&compressionQuality=92", ipath)
    elev = np.array(Image.open(epath), dtype=np.float32)
    # No-data cells come back as huge values; fill them so they can't become spikes.
    bad = ~np.isfinite(elev) | (elev > 9000) | (elev < -500)
    if bad.any(): elev[bad] = float(np.median(elev[~bad]))
    img = np.asarray(Image.open(ipath).convert("RGB"), dtype=np.float32)
    return Raster(elev, x0, x1, y0, y1), Raster(img, x0, x1, y0, y1)

levels = [load_level(n) for n in ("summit", "near", "far")]

for elev, _ in levels:
    # Hillshade and slope per elevation cell, for the faces an aerial photo can't show.
    gy, gx = np.gradient(elev.a, (elev.y1 - elev.y0) / elev.h, (elev.x1 - elev.x0) / elev.w)
    gy = -gy                                   # rows run north to south
    # Lit from the west-south-west, roughly behind the camera, as the photo is (an
    # afternoon flight): faces toward the viewer read lit rather than as dark smudges.
    light = np.array([-0.62, -0.22, 0.75]); light /= np.linalg.norm(light)
    elev.shade = np.clip((-gx * light[0] - gy * light[1] + light[2]) / np.sqrt(gx * gx + gy * gy + 1), 0, 1).astype(np.float32)
    elev.slope = np.degrees(np.arctan(np.hypot(gx, gy))).astype(np.float32)

def smooth(e0, e1, v):
    t = np.clip((v - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)

ROCK = np.array([118, 114, 106], np.float32)

def terrain(x, y):
    """Height (m) and colour at metric points, from the finest level holding them.

    The colour is the aerial photo, lifted by a hillshade so the form reads, and on faces
    steeper than ~45 degrees blended toward shaded rock: a vertical photo has almost no
    pixels for a cliff, and stretching the few it has streaks."""
    h = np.zeros(x.shape, np.float32); c = np.zeros(x.shape + (3,), np.float32)
    done = np.zeros(x.shape, bool)
    for elev, img in levels:
        ex, ey, ein = elev.coords(x, y); ix, iy, iin = img.coords(x, y)
        take = ein & iin & ~done
        if not take.any(): continue
        h[take] = elev.sample(ex[take], ey[take])
        photo = img.sample(ix[take], iy[take])
        shade = elev.sample(ex[take], ey[take], elev.shade)[:, None]
        steep = smooth(40, 60, elev.sample(ex[take], ey[take], elev.slope))[:, None]
        photo = photo * (0.78 + 0.34 * shade)
        c[take] = photo * (1 - steep) + ROCK * (0.62 + 0.55 * shade) * steep
        done |= take
    last_e, last_i = levels[-1]
    rest = ~done
    if rest.any():
        ex, ey, _ = last_e.coords(x[rest], y[rest]); ix, iy, _ = last_i.coords(x[rest], y[rest])
        h[rest] = last_e.sample(ex, ey); c[rest] = last_i.sample(ix, iy)
    return h, c

def height(x, y):
    return float(terrain(np.array([x], np.float64), np.array([y], np.float64))[0][0])

# ── The trail, painted onto the summit and near levels ───────────────────────────
root = ET.parse(f"{DATA}/osm.xml").getroot()
nodes = {n.get("id"): (float(n.get("lat")), float(n.get("lon"))) for n in root.iter("node")}
ways = {w.get("id"): [nd.get("ref") for nd in w.iter("nd")] for w in root.iter("way")}
def way_ll(wid): return [nodes[i] for i in ways[wid]]
trail_ll = way_ll("372658378")
for wid in ("572506088", "572504179"):
    p = way_ll(wid)
    if math.dist(trail_ll[-1], p[-1]) < math.dist(trail_ll[-1], p[0]): p = p[::-1]
    trail_ll += p[1:]
TRAILS = []
for elev, img in levels[:2]:
    mask = Image.new("L", (img.w, img.h), 0)
    pts = []
    for lat, lon in trail_ll:
        x, y = to_m(lat, lon)
        pts.append(((float(x) - img.x0) / (img.x1 - img.x0) * img.w, (img.y1 - float(y)) / (img.y1 - img.y0) * img.h))
    width_px = max(2, int(round(3.0 / ((img.x1 - img.x0) / img.w))))   # about 3 m wide, east-west
    ImageDraw.Draw(mask).line(pts, fill=255, width=width_px, joint="curve")
    TRAILS.append((img, np.asarray(mask, np.float32) / 255))

def trail_at(x, y):
    out = np.zeros(x.shape, np.float32)
    for img, m in TRAILS:
        ix, iy, inside = img.coords(x, y)
        v = np.zeros(x.shape, np.float32)
        v[inside] = img.sample(ix[inside], iy[inside], m)
        out = np.maximum(out, v)
    return out

# ── Camera ─────────────────────────────────────────────────────────────────────
# One 2:1 framing, from the west toward Glacier Peak. The page fits it to the window's
# height, so a phone sees the middle square (40 degrees across, the summits in it) and a
# wider window more of the ridges either side. `fov` is across the whole picture.
SHOTS = {
    "": dict(size=(6400, 3200), fov=2 * math.degrees(math.atan(2 * math.tan(math.radians(20)))), dist=2500.0, above=260.0, row=0.53),
}
BEARING = math.radians(80)  # looking east, past the summits toward Glacier Peak

summits_m = [(float(a), float(b)) for a, b in (to_m(lat, lon) for _, lat, lon in SUMMITS)]
summit_h = [height(x, y) for x, y in summits_m]
mx, my = summits_m[1]
N = 6400
DISTS = 150.0 * (90000 / 150.0) ** (np.arange(N) / (N - 1))

def aim(shot):
    global W, H, FOV, DIST, CAM, CAM_H, F, HORIZON
    W, H = shot["size"]
    FOV, DIST = math.radians(shot["fov"]), shot["dist"]
    CAM = (mx - DIST * math.sin(BEARING), my - DIST * math.cos(BEARING))
    CAM_H = max(summit_h) + shot["above"]
    F = (W / 2) / math.tan(FOV / 2)
    HORIZON = shot["row"] * H + F * (summit_h[1] - CAM_H) / DIST

def render():
    """Per pixel: imagery colour, distance (inf for sky), and trail coverage."""
    rgb = np.zeros((H, W, 3), np.float32); dist = np.full((H, W), np.inf, np.float32)
    trail = np.zeros((H, W), np.float32)
    r = np.arange(H) + 0.5
    for c0 in range(0, W, 200):
        cols = np.arange(c0, min(c0 + 200, W))
        theta = np.arctan((cols + 0.5 - W / 2) / F)
        az = BEARING + theta
        x = CAM[0] + DISTS[:, None] * np.sin(az)[None, :]
        y = CAM[1] + DISTS[:, None] * np.cos(az)[None, :]
        h, c = terrain(x, y)
        tr = trail_at(x, y)
        sy = HORIZON - F * (h - CAM_H) / (DISTS[:, None] * np.cos(theta)[None, :])
        Y = np.minimum.accumulate(sy, axis=0)
        for j in range(len(cols)):
            k = np.searchsorted(-Y[:, j], -r, side="left")
            hit = k < N
            kk = k[hit]; prev = np.maximum(kk - 1, 0)
            t = np.clip((r[hit] - sy[kk, j]) / np.maximum(Y[prev, j] - sy[kk, j], 1e-3), 0, 1)
            rgb[hit, cols[j]] = c[kk, j] * (1 - t[:, None]) + c[prev, j] * t[:, None]
            dist[hit, cols[j]] = DISTS[kk]
            trail[hit, cols[j]] = tr[kk, j] * (1 - t) + tr[prev, j] * t
    return rgb, dist, trail

def grade(rgb, dist, trail, mode):
    ground = np.isfinite(dist)
    d = np.where(ground, dist, 0)
    rows = np.clip(np.arange(H, dtype=np.float32) / (H * 0.45), 0, 1)[:, None]
    if mode == "light":
        top, low = np.array([150, 190, 214], np.float32), np.array([226, 236, 238], np.float32)
        img = rgb * 1.04
        haze_c, haze_k = np.array([205, 222, 230], np.float32), 30000
        trail_c = np.array([196, 82, 52], np.float32)
    else:
        top, low = np.array([8, 15, 20], np.float32), np.array([24, 38, 46], np.float32)
        lum = rgb.mean(axis=2, keepdims=True)
        img = (rgb * 0.25 + lum * 0.15) * np.array([0.8, 0.95, 1.15], np.float32)   # moonlight
        haze_c, haze_k = np.array([22, 35, 42], np.float32), 26000
        trail_c = np.array([232, 140, 108], np.float32)
    sky = (top * (1 - rows) + low * rows)[:, None, :]
    img = img + (trail_c - img) * np.clip(trail * 1.3, 0, 1)[..., None]
    img = img + (haze_c - img) * (1 - np.exp(-d / haze_k))[..., None]
    img = np.where(ground[..., None], img, np.broadcast_to(sky, (H, W, 3)))
    return np.clip(img, 0, 255).astype(np.uint8)

def project(x, y, h):
    dx, dy = x - CAM[0], y - CAM[1]
    az = math.atan2(dx, dy) - BEARING
    d = math.hypot(dx, dy)
    return W / 2 + F * math.tan(az), HORIZON - F * (h - CAM_H) / (d * math.cos(az)), d, az

def visible(sy, d, az):
    ds = DISTS[DISTS < d - max(60.0, 0.06 * d)]   # stop short of its own flanks
    a = BEARING + az
    hh, _ = terrain(CAM[0] + ds * np.sin(a), CAM[1] + ds * np.cos(a))
    s = HORIZON - F * (hh - CAM_H) / (ds * math.cos(az))
    return bool(np.all(s > sy + 1))

def peak_near(x, y, radius):
    """The highest point within `radius` metres: snaps a named summit to the terrain."""
    step = max(radius / 60, 2.0)
    X, Y = np.meshgrid(np.arange(x - radius, x + radius + 1, step), np.arange(y - radius, y + radius + 1, step))
    hh, _ = terrain(X, Y)
    i = np.unravel_index(np.argmax(hh), hh.shape)
    return float(hh[i]), float(X[i]), float(Y[i])

out_dir = os.path.join(ROOT, "public", "three-fingers")
os.makedirs(out_dir, exist_ok=True)
views = {}
for suffix, shot in SHOTS.items():
    aim(shot)
    print(f"view{suffix or '-wide'}: {W}x{H}, fov {math.degrees(FOV):.0f}, camera {CAM[0]:.0f},{CAM[1]:.0f} at {CAM_H:.0f} m")
    rgb, dist, trail = render()
    for mode in ("light", "dark"):
        im = Image.fromarray(grade(rgb, dist, trail, mode)).resize((W // 2, H // 2), Image.LANCZOS)
        path = os.path.join(out_dir, f"view-{mode}{suffix}.webp")
        im.save(path, quality=84, method=6)
        print(mode, os.path.getsize(path))
    pins = []
    for (name, lat, lon), (x, y) in zip(SUMMITS, summits_m):
        h, px, py = peak_near(x, y, 25)
        sx, sy, _, _ = project(px, py, h)
        pins.append({"name": name, "feet": int(round(h * FT / 10) * 10), "x": round(sx / W * 100, 2), "y": round(sy / H * 100, 2)})
    views[suffix] = dict(width=W // 2, height=H // 2, light=f"/three-fingers/view-light{suffix}.webp",
                         dark=f"/three-fingers/view-dark{suffix}.webp", pins=pins)
    print("pins", pins)

def view_ts(v):
    return f"""{{
  width: {v["width"]},
  height: {v["height"]},
  light: "{v["light"]}",
  dark: "{v["dark"]}",
  /** The three summits, south to north; the south one carries the fire lookout. */
  pins: {json.dumps(v["pins"])},
}}"""

ts = f'''/**
 * The home page's still of Three Fingers: generated, not written, by
 * scripts/render-three-fingers.py, which also writes the images it describes.
 * Elevation: USGS 3DEP. Imagery: USDA NAIP. Trail: (c) OpenStreetMap contributors, ODbL.
 *
 * Positions are percentages of the image, top-left origin, projected with the same
 * camera that drew it: each pin's point is the top of its summit. Heights are read off
 * the same elevation data, in feet, to the nearest 10. The image is 2:1; the page fits
 * it to the window's height.
 */

export const VIEW = {view_ts(views[""])} as const;
'''
open(os.path.join(ROOT, "src", "data", "threeFingersView.ts"), "w", encoding="utf-8").write(ts)
