import type { RasterDEMSourceSpecification, StyleSpecification } from "maplibre-gl";

/**
 * The 3D prototype's map style: the painted stills' look, drawn live. Elevation comes from
 * the AWS open terrain tiles (Terrarium), which give both the 3D surface and the colours:
 * a relief ramp by height (the same lowland, forest, alpine, rock and snow as
 * scripts/render-cascades.py) under a hillshade. Close in, USGS aerial imagery (public
 * domain, no key) fades over it, so a single mountain looks like the old Three Fingers
 * still. A soft, pale sky and fog fill the horizon on tilted views.
 *
 * Two copies of the elevation source, as MapLibre advises: one for the 3D terrain, one for
 * the layers drawn on it.
 */

const TERRARIUM = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png";
const TERRARIUM_CREDIT =
  "Elevation: <a href=\"https://registry.opendata.aws/terrain-tiles/\">AWS Terrain Tiles</a> (USGS 3DEP, SRTM and others)";
const IMAGERY = "https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer/tile/{z}/{y}/{x}";
const IMAGERY_CREDIT = "Imagery: <a href=\"https://www.usgs.gov/programs/national-geospatial-program/national-map\">USGS The National Map</a>";

const dem: RasterDEMSourceSpecification = { type: "raster-dem", tiles: [TERRARIUM], tileSize: 256, encoding: "terrarium", maxzoom: 15 };

export const FLIGHT_STYLE: StyleSpecification = {
  version: 8,
  sources: {
    terrain: { ...dem, attribution: TERRARIUM_CREDIT },
    relief: dem,
    imagery: { type: "raster", tiles: [IMAGERY], tileSize: 256, maxzoom: 16, attribution: IMAGERY_CREDIT },
  },
  sky: {
    "sky-color": "#bcd6e2",
    "horizon-color": "#eef3f1",
    "fog-color": "#eef2ec",
    "sky-horizon-blend": 0.7,
    "horizon-fog-blend": 0.7,
    "fog-ground-blend": 0.5,
  },
  layers: [
    { id: "paper", type: "background", paint: { "background-color": "#ecf0e9" } },
    {
      id: "relief",
      type: "color-relief",
      source: "relief",
      paint: {
        "color-relief-color": [
          "interpolate",
          ["linear"],
          ["elevation"],
          -50, "#aad2e6",
          0.5, "#aad2e6",
          2, "#d6e4c8",
          600, "#aacc98",
          1300, "#96be8a",
          1900, "#bec9a8",
          2250, "#d6d0c0",
          2700, "#fafbfa",
        ],
      },
    },
    {
      id: "shade",
      type: "hillshade",
      source: "relief",
      paint: {
        // Light, as on the painted stills: shadows a translucent spruce rather than near
        // black, sunlit slopes lifted toward white, so the map reads bright and airy.
        "hillshade-exaggeration": 0.45,
        "hillshade-shadow-color": "rgba(52, 84, 68, 0.42)",
        "hillshade-highlight-color": "rgba(255, 255, 255, 0.6)",
        "hillshade-accent-color": "rgba(40, 70, 55, 0.12)",
      },
    },
    {
      id: "imagery",
      type: "raster",
      source: "imagery",
      minzoom: 10.5,
      paint: { "raster-opacity": ["interpolate", ["linear"], ["zoom"], 10.5, 0, 12.5, 1], "raster-fade-duration": 80 },
    },
  ],
};
