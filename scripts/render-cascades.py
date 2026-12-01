"""Render the map's painted 3D views of the Washington Cascades: the overview (level 1) and
the three regions (level 2). Level 3, a single mountain, is render-three-fingers.py.

Run: python -I scripts/render-cascades.py <datadir> [--draft | --positions] [--fov=N] [view ...]

--positions skips the painting and rewrites only the view's JSON (where peaks and areas
land), keeping its picture: seconds, for a new pin or outline on an unchanged camera.
--draft renders at a quarter of the size, in about a minute, to <datadir>/draft-<view>.png
with the areas and peaks drawn on, and writes nothing into the site: for settling a
framing before the full render. --fov overrides the view's field of view (top to bottom, in degrees).

Views: overview, leavenworth, loop, north (all by default). For each it downloads USGS 3DEP
elevation for the view's box into <datadir> on first run (kept out of git), fills what
3DEP lacks (Canada, the sea floor) from the AWS open terrain tiles, paints it as a
shaded-relief map (a multi-directional hillshade over natural colours by elevation, sea
level as water), renders that map in perspective from the view's camera, and writes
public/cascades/<view>.webp and src/data/cascades/<view>.json: where its peaks
(and, for the overview, the clickable areas) land in the picture, in % of its width and
height. The home page imports the JSON.

Every picture is 2:1 and the page fits it to the window's height, so every window sees
the whole of it top to bottom: a phone the middle, a wider window more and more of the
sides, a window wider than 2:1 the full width with a little off the top and bottom. A
view's camera is framed for the middle square (`fov` is its angle top to bottom, and
`fit` frames into that square), which is what a phone shows; the rest is the same land
carried on to the sides. No sky, no paper. `focus` (% of the picture) moves the part a
narrow window centres on.

Rendering: every pixel casts a ray from the camera and marches it through the terrain to
the first hit, so ridges hide what is behind them; relief is exaggerated per view so it
reads at that scale, and distance fades to paper.

A trap: the USGS exportImage service, asked for lat/lon output, makes every pixel square
*in degrees* and silently widens the box to fit. Every request here is sized by the box's
degree proportions, so pixels come back taller than wide on the ground; the gradients use
each axis's own spacing.
"""
import json, math, os, sys, time, urllib.error, urllib.request
import numpy as np
from PIL import Image

DATA = sys.argv[1]
FLAGS = [a for a in sys.argv[2:] if a.startswith("--")]
DRAFT = "--draft" in FLAGS
POSITIONS = "--positions" in FLAGS
FOV = next((float(a.split("=")[1]) for a in FLAGS if a.startswith("--fov=")), None)
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUTDIR = os.path.join(ROOT, "public", "cascades")
JSONDIR = os.path.join(ROOT, "src", "data", "cascades")
TILE_URL = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"
ELEV_URL = "https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer/exportImage"
FT = 3.28084
SIZE = (6400, 3200)  # rendered; saved at half
ASPECT = SIZE[0] / SIZE[1]
# The middle of the picture's middle square that every screen shows (down to a 9:21
# phone), in % of that square: framing aims to keep the content in it.
SAFE = 43

# Peaks by their OpenStreetMap coordinates (Nominatim); each is snapped to the highest
# point nearby in the elevation data before it is projected, and the height reported is the
# data's, so a wrong coordinate shows up as a wrong height.
PEAK = {
    "Mount Rainier": (46.853, -121.760), "Mount Adams": (46.202, -121.490),
    "Mount St. Helens": (46.191, -122.195),
    "Mount Stuart": (47.4751, -120.9020), "Dragontail Peak": (47.4790, -120.8329),
    "Mount David": (47.9629, -120.9898), "Glacier Peak": (48.112, -121.114),
    "Mount Baker": (48.777, -121.813), "Three Fingers": (48.170, -121.688),
    "Mount Pilchuck": (48.0579, -121.7977), "Eldorado Peak": (48.5375, -121.1344),
    "Slate Peak": (48.7416, -120.6805), "Silver Star Mountain": (48.5479, -120.5845),
    "Lookout Mountain": (48.3135, -120.1867),
    "Mount Pugh": (48.1432, -121.3744), "Mount Howard": (47.8145, -120.9545),
    "High Rock": (46.6844, -121.9014), "Black Peak": (48.5237, -120.8152),
    "Liberty Bell Mountain": (48.5155, -120.6583),
    "Pinnacle Peak": (46.7579, -121.7326), "Rock Mountain": (47.7998, -120.9745),
    "Buck Mountain": (48.0936, -120.9122), "Ruby Mountain": (48.6945, -121.0429),
}

# Each view: the box of terrain it needs (wider than the frame so no edge shows), the grid
# width to fetch it at, the camera, the relief exaggeration, and what to place on it.
# Cameras: heading is the compass direction looked toward, pitch the angle below level,
# dist the distance to `target`, the point at the centre of the frame.
VIEWS = {
    # The range from the west, over the Sound: the north-south range lies across the frame,
    # North Cascades on the left, Leavenworth on the right, Mountain Loop nearest. Framed
    # on the regions' outlines, low in the middle square, so the featured projects' logos
    # fit above them.
    #
    # Its camera is Will's own, framed in Google Earth (`look`, read off the view's URL:
    # @lat,lon,<alt>a,<range>d,<fov>y,<heading>h,<tilt>t): the whole Washington Cascades
    # from the south, Mount Adams up to the border, a range that is the shape of a phone.
    "overview": dict(
        box=(-131.0, -110.5, 44.0, 54.6), grid=6400, pieces=5,
        look=(46.99026865, -121.36312772, 1704.8, 331326.2, 13.683, 61.067), fov=35, exag=3.0,
        # The regions run from the border to the volcanoes, nearly top to bottom: a wide
        # screen shows the band through their middle, and a phone the column a little left
        # of centre, so the Mountain Loop and St. Helens aren't cut.
        focus=(48, 47),
        peaks=["Mount Stuart", "Glacier Peak", "Mount Baker", "Three Fingers", "Mount Rainier", "Mount Adams", "Mount St. Helens"],
        areas=True,
    ),
    # The regions are seen from the south: from the west their mountains stack behind each
    # other; from the south they spread across the frame. `fit` aims and distances the
    # camera so the region's peaks fill the middle square (see the fit below).
    "loop": dict(
        box=(-126.6, -116.2, 46.6, 50.8), grid=4200, pieces=4,
        heading=8, pitch=50, fov=52, exag=1.6, fit=True, frame=["Mount Pilchuck", "Three Fingers", "Glacier Peak"],
        peaks=["Three Fingers", "Mount Pugh", "Glacier Peak"],
    ),
    "north": dict(
        box=(-125.6, -115.2, 47.0, 51.4), grid=4200, pieces=4,
        heading=8, pitch=52, fov=52, exag=1.6, fit=True, frame=["Eldorado Peak", "Slate Peak", "Silver Star Mountain", "Lookout Mountain"],
        peaks=["Eldorado Peak", "Ruby Mountain", "Slate Peak", "Silver Star Mountain"],
    ),
    "south": dict(
        box=(-127.0, -116.6, 44.2, 49.0), grid=4200, pieces=4,
        heading=8, pitch=50, fov=52, exag=1.5, fit=True, frame=["Mount St. Helens", "Mount Rainier", "Mount Adams"],
        peaks=["Mount St. Helens", "Pinnacle Peak", "Mount Rainier"],
    ),
    # Seen from the south, the Stuart Range is in front and Mount David, above Lake
    # Wenatchee east of Glacier Peak, stands behind it.
    "leavenworth": dict(
        box=(-125.4, -116.2, 46.2, 50.0), grid=4200, pieces=4,
        heading=5, pitch=50, fov=52, exag=1.6, fit=True, frame=["Mount Stuart", "Dragontail Peak", "Mount David"],
        peaks=["Dragontail Peak", "Rock Mountain", "Buck Mountain"],
    ),
}

# The overview's three clickable areas: each a rounded shape around its region's
# mountains (the hull of a circle of AREA_KM round each, or the km given), draped on the
# ground. Glacier Peak and Mount David are 19 km apart, so their circles are smaller.
AREA_KM = 16
AREAS = {
    "North Cascades": [(48.5375, -121.1344), (48.7416, -120.6805), (48.5479, -120.5845), (48.3135, -120.1867), (48.85, -120.45)],
    "Mountain Loop": [(48.057, -121.797), (48.170, -121.688), (48.112, -121.114, 9), (48.255, -121.60)],
    "South of I-90": [(46.853, -121.760, 18), (46.191, -122.195, 15), (46.202, -121.490, 15)],
    "Leavenworth": [(47.4751, -120.9020, 13), (47.4790, -120.8329, 13), (47.5969, -120.6611, 12), (47.7998, -120.9745, 10), (48.0936, -120.9122, 9), (47.80, -120.75, 11)],
}

C = lambda *rgb: np.array(rgb, np.float32)
PAPER = C(236, 240, 233)
AIR = C(214, 226, 230)   # far haze, and anything past the box

def fetch(url, path, tries=5):
    """Download once and cache. The USGS services return the odd 502/504; back off and retry."""
    if os.path.exists(path): return
    req = urllib.request.Request(url, headers={"User-Agent": "map-render-script/1.0"})
    for attempt in range(tries):
        try:
            with urllib.request.urlopen(req, timeout=300) as r:
                body = r.read()
            with open(path, "wb") as f:
                f.write(body)
            return
        except urllib.error.HTTPError as err:
            if err.code < 500 or attempt == tries - 1: raise
            time.sleep(5 * 2 ** attempt)

def fill_from_tiles(elev, gaps, box, GW, GH):
    """Fill the cells 3DEP has no data for from the AWS open terrain tiles (Terrarium
    PNGs, Web Mercator), at about the grid's own resolution."""
    if not gaps.any(): return
    WEST, EAST, SOUTH, NORTH = box
    z = max(6, min(11, int(round(math.log2(360 / ((EAST - WEST) / GW) / 256)))))
    n = 2 ** z
    tx = lambda lon: (lon + 180) / 360 * n
    ty = lambda lat: (1 - np.log(np.tan(np.radians(lat)) + 1 / np.cos(np.radians(lat))) / math.pi) / 2 * n
    rows, cols = np.nonzero(gaps)
    lat = NORTH - (NORTH - SOUTH) * (rows + 0.5) / GH
    lon = WEST + (EAST - WEST) * (cols + 0.5) / GW
    X, Y = tx(lon), ty(lat)
    x0, x1, y0, y1 = int(X.min()), int(X.max()), int(Y.min()), int(Y.max())
    mosaic = np.zeros(((y1 - y0 + 1) * 256, (x1 - x0 + 1) * 256), np.float32)
    for i in range(x0, x1 + 1):
        for j in range(y0, y1 + 1):
            path = f"{DATA}/terrarium-{z}-{i}-{j}.png"
            fetch(TILE_URL.format(z=z, x=i, y=j), path)
            a = np.asarray(Image.open(path).convert("RGB"), np.float32)
            mosaic[(j - y0) * 256:(j - y0 + 1) * 256, (i - x0) * 256:(i - x0 + 1) * 256] = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
    px = np.clip((X - x0) * 256 - 0.5, 0, mosaic.shape[1] - 1.001); py = np.clip((Y - y0) * 256 - 0.5, 0, mosaic.shape[0] - 1.001)
    c, r = px.astype(int), py.astype(int); fx, fy = px - c, py - r
    elev[rows, cols] = (mosaic[r, c] * (1 - fx) * (1 - fy) + mosaic[r, c + 1] * fx * (1 - fy)
                        + mosaic[r + 1, c] * (1 - fx) * fy + mosaic[r + 1, c + 1] * fx * fy)

def smooth(e0, e1, v):
    t = np.clip((v - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)

def hull(points):
    pts = sorted(set(points))
    def half(seq):
        out = []
        for p in seq:
            while len(out) >= 2 and (out[-1][0] - out[-2][0]) * (p[1] - out[-2][1]) - (out[-1][1] - out[-2][1]) * (p[0] - out[-2][0]) <= 0:
                out.pop()
            out.append(p)
        return out
    lower, upper = half(pts), half(list(reversed(pts)))
    return lower[:-1] + upper[:-1]

def render(name, v):
    if "look" in v:   # Google Earth: tilt is from straight down
        v = dict(v, heading=v["look"][4], pitch=90 - v["look"][5])
    if FOV is not None: v = dict(v, fov=FOV)
    WEST, EAST, SOUTH, NORTH = v["box"]
    lat_mid = (SOUTH + NORTH) / 2
    km_lon = 111.32 * math.cos(math.radians(lat_mid)); km_lat = 110.57
    WM, HM = (EAST - WEST) * km_lon * 1000, (NORTH - SOUTH) * km_lat * 1000

    # Elevation, in pieces (one big export times out), sized by degree proportions.
    GW = v["grid"]; GH = int(round(GW * (NORTH - SOUTH) / (EAST - WEST)))
    elev = np.zeros((GH, GW), np.float32)
    n_ = v["pieces"]
    for i in range(n_):
        for j in range(n_):
            x0, x1 = i * GW // n_, (i + 1) * GW // n_
            y0, y1 = j * GH // n_, (j + 1) * GH // n_
            w = WEST + (EAST - WEST) * x0 / GW; e = WEST + (EAST - WEST) * x1 / GW
            n = NORTH - (NORTH - SOUTH) * y0 / GH; s = NORTH - (NORTH - SOUTH) * y1 / GH
            path = f"{DATA}/{name}-{GW}-{WEST}_{EAST}_{SOUTH}_{NORTH}-{i}-{j}.tif"
            fetch(f"{ELEV_URL}?bbox={w},{s},{e},{n}&bboxSR=4326&imageSR=4326&size={x1 - x0},{y1 - y0}"
                  f"&format=tiff&pixelType=F32&interpolation=RSP_BilinearInterpolation&f=image", path)
            try:
                elev[y0:y1, x0:x1] = np.asarray(Image.open(path), dtype=np.float32)
            except OSError:
                # Far out at sea or over Canada the service can answer with a stub that
                # isn't a whole image: treat the piece as no data, which the terrain
                # tiles then fill.
                elev[y0:y1, x0:x1] = np.nan
    nodata = ~np.isfinite(elev) | (elev > 5000) | (elev < -500)   # Canada, open water
    elev[nodata] = 0.0
    fill_from_tiles(elev, nodata, v["box"], GW, GH)
    elev = np.maximum(elev, 0.0)   # the sea floor is sea
    nodata[:] = False

    # ── Paint: hillshade over natural colours ─────────────────────────────────────
    gy, gx = np.gradient(elev, HM / GH, WM / GW)
    gy = -gy  # rows run north to south
    def shade(azimuth_deg, altitude_deg):
        az, alt = math.radians(azimuth_deg), math.radians(altitude_deg)
        lx, ly, lz = math.sin(az) * math.cos(alt), math.cos(az) * math.cos(alt), math.sin(alt)
        return np.clip((-gx * lx - gy * ly + lz) / np.sqrt(gx * gx + gy * gy + 1), 0, 1)
    hs = 0.55 * shade(315, 45) + 0.2 * shade(270, 50) + 0.15 * shade(0, 55) + 0.1 * shade(225, 60)

    lowland, forest, upper, alpine, rock, snow = C(214, 228, 200), C(170, 204, 152), C(150, 190, 138), C(190, 202, 168), C(214, 208, 192), C(250, 251, 250)
    col = lowland + (forest - lowland) * smooth(120, 600, elev)[..., None]
    col = col + (upper - col) * smooth(800, 1300, elev)[..., None]
    col = col + (alpine - col) * smooth(1600, 1900, elev)[..., None]
    col = col + (rock - col) * smooth(1950, 2250, elev)[..., None]
    col = col + (snow - col) * smooth(2350, 2700, elev)[..., None]
    lon = WEST + (EAST - WEST) * (np.arange(GW) + 0.5) / GW
    dry = smooth(-120.9, -120.2, lon)[None, :] * (1 - smooth(900, 1500, elev))   # east of the crest
    col = col + (C(232, 229, 214) - col) * dry[..., None] * 0.8
    tex = col * (0.66 + 0.46 * hs[..., None])
    water = (elev <= 1.0) & ~nodata
    tex[water] = C(170, 210, 230)
    tex[nodata & ~water] = PAPER
    tex = np.clip(tex, 0, 255).astype(np.float32)

    def to_xy(lat, lon):
        return ((lon - WEST) / (EAST - WEST) * WM, (lat - SOUTH) / (NORTH - SOUTH) * HM)

    def sample(a, x, y):
        cx = np.clip(x / WM * GW - 0.5, 0, GW - 1.001); cy = np.clip((1 - y / HM) * GH - 0.5, 0, GH - 1.001)
        c0 = np.floor(cx).astype(int); r0 = np.floor(cy).astype(int); fx = cx - c0; fy = cy - r0
        if a.ndim == 3: fx, fy = fx[..., None], fy[..., None]
        return (a[r0, c0] * (1 - fx) * (1 - fy) + a[r0, c0 + 1] * fx * (1 - fy)
                + a[r0 + 1, c0] * (1 - fx) * fy + a[r0 + 1, c0 + 1] * fx * fy)

    # ── Camera and ray march ─────────────────────────────────────────────────────
    EXAG = v["exag"]
    h_, p_ = math.radians(v["heading"]), math.radians(v["pitch"])
    fwd = np.array([math.sin(h_) * math.cos(p_), math.cos(h_) * math.cos(p_), -math.sin(p_)])
    right = np.array([math.cos(h_), -math.sin(h_), 0.0])
    ground_fwd = np.array([math.sin(h_), math.cos(h_), 0.0])
    up = np.cross(right, fwd)
    RW, RH = v.get("size", SIZE)
    if DRAFT: RW, RH = RW // 4, RH // 4
    ty = math.tan(math.radians(v["fov"]) / 2); tx = ty * RW / RH
    ztop = float(elev.max()) * EXAG

    def snap(lat, lon, km=1.5):
        x, y = to_xy(lat, lon); r = km * 1000
        xs, ys = np.meshgrid(np.linspace(x - r, x + r, 61), np.linspace(y - r, y + r, 61))
        hh = sample(elev, xs, ys); i = np.unravel_index(np.argmax(hh), hh.shape)
        return float(xs[i]), float(ys[i]), float(hh[i])
    peaks = [(label, *snap(*PEAK[label])) for label in v["peaks"]]

    def screen(cam_, x, y, h):
        """Where a point lands in the picture's middle square, in % of the square."""
        q = np.array([x, y, h * EXAG]) - cam_
        xc, yc, zc = q @ right, q @ up, q @ fwd
        return (xc / zc / ty + 1) / 2 * 100, (1 - yc / zc / ty) / 2 * 100

    def area_ring(centres, step=1):
        ring = []
        for lat, lon, *km in centres:
            cx, cy = to_xy(lat, lon); r = (km[0] if km else AREA_KM) * 1000
            ring += [(cx + r * math.cos(2 * math.pi * k / 48), cy + r * math.sin(2 * math.pi * k / 48)) for k in range(0, 48, step)]
        return ring

    if v.get("fit"):
        # Aim and pull in until what is framed spans `span` (% of width, % of height) of
        # the middle square, centred on `centre`, a little low by default so labels above
        # the marks stay in it. The overview frames its areas' outlines.
        # `frame` names the peaks the camera was framed on, when they differ from those
        # placed: the pins can change without moving the camera, or the picture.
        framing = [(x, y, h) for _, x, y, h in ([(label, *snap(*PEAK[label])) for label in v["frame"]] if "frame" in v else peaks)]
        if v.get("areas"):
            framing += [(x, y, float(sample(elev, np.array([x]), np.array([y]))[0])) for c in AREAS.values() for x, y in area_ring(c, 4)]
        span_x, span_y = v.get("span", (SAFE - 8, SAFE - 12))
        cx_, cy_ = v.get("centre", (50, 53))
        target = np.array([np.mean([p[0] for p in framing]), np.mean([p[1] for p in framing]), 0.0])
        dist = 100_000.0
        for _ in range(80):
            cam = target - dist * fwd
            pts = [screen(cam, x, y, h) for x, y, h in framing]
            xs, ys = [a for a, _ in pts], [b for _, b in pts]
            width, height = 2 * dist * ty, 2 * dist * ty
            target = target + right * ((min(xs) + max(xs)) / 2 - cx_) / 100 * width * 0.6
            target = target - ground_fwd * ((min(ys) + max(ys)) / 2 - cy_) / 100 * height * 0.6
            scale = max((max(xs) - min(xs)) / span_x, (max(ys) - min(ys)) / span_y)
            dist *= 1 + (scale - 1) * 0.5
        cam = target - dist * fwd
        haze0, haze_len = 2.6 * dist, 1.6 * dist
    else:
        lat_, lon_, alt_, range_ = v["look"][:4]
        tx_, ty_ = to_xy(lat_, lon_)
        cam = np.array([tx_, ty_, alt_ * EXAG]) - range_ * fwd
        haze0, haze_len = 1.6 * range_, 2.4 * range_

    out = np.empty((RH, RW, 3), np.float32)
    paper_px = [0]   # rays that left the box: it should be big enough that none do
    for r0 in (range(0) if POSITIONS else range(0, RH, 100)):
        rows = np.arange(r0, min(r0 + 100, RH))
        V_ = 1 - (rows + 0.5) / RH * 2
        U_ = (np.arange(RW) + 0.5) / RW * 2 - 1
        U, Vv = np.meshgrid(U_, V_)
        d = fwd[None, None] + U[..., None] * tx * right + Vv[..., None] * ty * up
        d /= np.linalg.norm(d, axis=-1, keepdims=True)
        dz = d[..., 2]
        t0 = (cam[2] - ztop) / -dz
        t1 = cam[2] / -dz
        hit_lo = np.full(dz.shape, np.nan); hit_hi = np.full(dz.shape, np.nan)
        prev_t = t0
        STEPS = 110
        for k in range(1, STEPS + 1):
            t = t0 + (t1 - t0) * k / STEPS
            p = cam + d * t[..., None]
            below = p[..., 2] <= sample(elev, p[..., 0], p[..., 1]) * EXAG
            new = below & np.isnan(hit_lo)
            hit_lo[new] = prev_t[new]; hit_hi[new] = t[new]
            prev_t = t
        miss = np.isnan(hit_lo)
        hit_lo[miss] = t1[miss]; hit_hi[miss] = t1[miss]
        for _ in range(7):
            mid = (hit_lo + hit_hi) / 2
            p = cam + d * mid[..., None]
            below = p[..., 2] <= sample(elev, p[..., 0], p[..., 1]) * EXAG
            hit_hi = np.where(below, mid, hit_hi); hit_lo = np.where(below, hit_lo, mid)
        p = cam + d * hit_hi[..., None]
        c = sample(tex, p[..., 0], p[..., 1])
        outside = (p[..., 0] < 0) | (p[..., 0] > WM) | (p[..., 1] < 0) | (p[..., 1] > HM)
        c[outside] = AIR
        far = np.clip((hit_hi - haze0) / haze_len, 0, 1)
        fade = (far * far)[..., None]
        paper_px[0] += int(outside.sum())
        out[rows] = c + (AIR - c) * fade

    im = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))
    if not DRAFT and not POSITIONS:
        im = im.resize((RW // 2, RH // 2), Image.LANCZOS)
        im.save(f"{OUTDIR}/{name}.webp", quality=84, method=6)

    # ── Where things land ─────────────────────────────────────────────────────────
    def project_xyz(x, y, h):
        q = np.array([x, y, h * EXAG]) - cam
        xc, yc, zc = q @ right, q @ up, q @ fwd
        return round((xc / zc / tx + 1) / 2 * 100, 3), round((1 - yc / zc / ty) / 2 * 100, 3)

    result = {"peaks": []}
    for label, x, y, h in peaks:
        px, py = project_xyz(x, y, h)
        result["peaks"].append({"label": label, "x": px, "y": py, "feet": int(round(h * FT / 10) * 10)})
    if v.get("areas"):
        result["areas"] = []
        for label, centres in AREAS.items():
            outline = hull(area_ring(centres))
            dense = []
            for (x0, y0), (x1, y1) in zip(outline, outline[1:] + outline[:1]):
                n = max(1, int(math.hypot(x1 - x0, y1 - y0) / 1500))
                dense += [(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n) for i in range(n)]
            pts = [project_xyz(x, y, float(sample(elev, np.array([x]), np.array([y]))[0])) for x, y in dense]
            result["areas"].append({"label": label, "points": pts})
    if DRAFT:
        from PIL import ImageDraw
        d = ImageDraw.Draw(im)
        S = lambda p: (p[0] / 100 * RW, p[1] / 100 * RH)
        for a in result.get("areas", []):
            d.line([S(p) for p in a["points"]] + [S(a["points"][0])], fill=(34, 97, 125), width=2)
        for p in result["peaks"]:
            x, y = S((p["x"], p["y"])); d.ellipse((x - 4, y - 4, x + 4, y + 4), fill=(200, 60, 40)); d.text((x + 6, y - 6), p["label"], fill=(20, 20, 20))
        # what a 16:9 screen and a 9:19.5 phone see
        half = lambda ar: 50 * ar / ASPECT
        d.rectangle(S((50 - half(16 / 9), 0)) + S((50 + half(16 / 9), 100)), outline=(200, 160, 0), width=2)
        d.rectangle(S((50 - half(9 / 19.5), 0)) + S((50 + half(9 / 19.5), 100)), outline=(160, 0, 160), width=2)
        im.save(f"{DATA}/draft-{name}-{v['fov']:g}.png")
        print("draft", name, f"fov {v['fov']}", f"off-box px {paper_px[0]}", [(p["label"], p["x"], p["y"]) for p in result["peaks"]])
        return
    result["image"] = {"src": f"/cascades/{name}.webp", "width": RW // 2, "height": RH // 2}
    result["focus"] = list(v.get("focus", (50, 50)))
    json.dump(result, open(f"{JSONDIR}/{name}.json", "w"), indent=1)
    print(name, "positions only" if POSITIONS else os.path.getsize(f"{OUTDIR}/{name}.webp"), f"off-box px {paper_px[0]}", [(p["label"], p["feet"], p["x"], p["y"]) for p in result["peaks"]])

os.makedirs(OUTDIR, exist_ok=True); os.makedirs(JSONDIR, exist_ok=True)
for name in ([a for a in sys.argv[2:] if not a.startswith("--")] or list(VIEWS)):
    render(name, VIEWS[name])
