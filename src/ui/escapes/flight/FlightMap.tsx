import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import type * as MapLibre from "maplibre-gl";
import type { GeoJSONSource, Map as MapLibreMap, Marker, StyleSpecification } from "maplibre-gl";
// MapLibre finds its worker relative to its own file, which the dev server's dependency
// bundling moves; naming the file outright works in development and in the build alike.
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?url";

import { cx } from "@/ui/cx";

/**
 * A live 3D map that the reader cannot steer: the camera only moves when the page asks,
 * flying from one stop to the next, and nothing drags, zooms or rotates. Content rides on
 * the land as markers, React nodes pinned to coordinates, which stay on their mountain as
 * the camera moves and the terrain lifts them.
 *
 * An escape because MapLibre wants a bare element to draw in and bare elements for its
 * markers. MapLibre itself (about 250 KB) is loaded when the map first mounts, so pages
 * without it never fetch it.
 *
 * A camera is given the way Google Earth gives one (the point looked at, the distance to
 * it, heading and tilt from straight down), and turned into a zoom for the window it is
 * in, so the same camera frames the same ground on a phone or a desktop (see zoomFor). Under reduced
 * motion the camera cuts instead of flying.
 *
 * Areas are outlines draped on the land, each a link in all but markup: hovering one
 * lights it, clicking it calls onArea. The map takes no input of its own, so the page's
 * pointer is read here and matched against the drawn outlines.
 */

export type FlightCamera = {
  center: readonly [number, number];
  range: number;
  heading: number;
  tilt: number;
};

export type FlightMarker = {
  id: string;
  /** [longitude, latitude]. */
  at: readonly [number, number];
  /** Which point of the content sits on the spot. */
  anchor?: "center" | "bottom" | "left" | "right" | "top";
  children: ReactNode;
};

export type FlightArea = {
  id: string;
  /** The outline, [longitude, latitude] points, open (the first isn't repeated). */
  ring: readonly (readonly [number, number])[];
};

/** Screen space a panel covers, in px: the camera centres its point in what is left. */
export type FlightPadding = { top?: number; right?: number; bottom?: number };

export type FlightMapProps = {
  style: StyleSpecification;
  camera: FlightCamera;
  padding?: FlightPadding | undefined;
  markers: readonly FlightMarker[];
  /** Clickable outlines on the land; none by default. */
  areas?: readonly FlightArea[];
  onArea?: ((id: string) => void) | undefined;
  /** Relief exaggeration of the 3D terrain. */
  exaggeration?: number;
  className?: string;
};

/** Google Earth's field of view, top to bottom, so its links frame the same ground here. */
const FOV = 35;
const EARTH = 40075016.686;

/**
 * A camera frames its ground top to bottom, so a wider window just sees more of the
 * sides. A window narrower than MIN_ASPECT (width over height) would lose the middle off
 * its sides, so there the camera pulls back as if the window were that wide: a phone sees
 * the whole of what a stop is framed on.
 */
const MIN_ASPECT = 0.56;

function zoomFor(camera: FlightCamera, width: number, height: number): number {
  const fitted = Math.min(height, width / MIN_ASPECT);
  const lat = (camera.center[1] * Math.PI) / 180;
  const half = Math.tan(((FOV / 2) * Math.PI) / 180);
  return Math.log2((EARTH * Math.cos(lat) * (fitted / 2)) / (512 * half * camera.range));
}

function view(camera: FlightCamera, width: number, height: number) {
  return {
    center: [camera.center[0], camera.center[1]] as [number, number],
    zoom: zoomFor(camera, width, height),
    bearing: camera.heading,
    pitch: camera.tilt,
  };
}

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const NO_AREAS: readonly FlightArea[] = [];
const AREA_FILL = "flight-areas-fill";

function areaData(areas: readonly FlightArea[]): GeoJSON.FeatureCollection {
  return {
    type: "FeatureCollection",
    features: areas.map((a, i) => ({
      type: "Feature",
      id: i,
      properties: { area: a.id },
      geometry: { type: "Polygon", coordinates: [[...a.ring, a.ring[0] ?? [0, 0]].map((p) => [p[0], p[1]])] },
    })),
  };
}

export function FlightMap({ style, camera, padding, markers, areas = NO_AREAS, onArea, exaggeration = 1.5, className }: FlightMapProps) {
  const padTop = padding?.top ?? 0;
  const padRight = padding?.right ?? 0;
  const padBottom = padding?.bottom ?? 0;
  const container = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<MapLibreMap | null>(null);
  const lib = useRef<typeof MapLibre | null>(null);
  const placed = useRef(new Map<string, { element: HTMLDivElement; marker: Marker }>());
  const [elements, setElements] = useState<ReadonlyMap<string, HTMLDivElement>>(new Map());
  // The first camera is jumped to; every later one is flown to.
  const first = useRef(camera);
  const [ready, setReady] = useState(false);
  const onAreaRef = useRef(onArea);
  useEffect(() => {
    onAreaRef.current = onArea;
  });

  useEffect(() => {
    let cancelled = false;
    let created: MapLibreMap | null = null;
    const markersPlaced = placed.current;
    void import("maplibre-gl").then((maplibregl) => {
      if (cancelled || container.current === null) return;
      lib.current = maplibregl;
      maplibregl.setWorkerUrl(workerUrl);
      const { clientWidth: width, clientHeight: height } = container.current;
      created = new maplibregl.Map({
        container: container.current,
        style,
        interactive: false,
        // The page sets the credit in its own type; see its credit line.
        attributionControl: false,
        maxPitch: 85,
        centerClampedToGround: true,
        ...view(first.current, width, height),
      });
      created.setVerticalFieldOfView(FOV);
      // As soon as the style is in, not when every first tile is ("load"): the map fades in
      // and its tiles fill in visibly, rather than the page staying blank for seconds.
      created.on("style.load", () => {
        if (created === null) return;
        created.setTerrain({ source: "terrain", exaggeration });
        created.addSource("flight-areas", { type: "geojson", data: areaData([]) });
        const accent = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#22617d";
        created.addLayer({
          id: AREA_FILL,
          type: "fill",
          source: "flight-areas",
          paint: {
            "fill-color": accent,
            "fill-opacity": ["case", ["boolean", ["feature-state", "hover"], false], 0.22, 0.08],
          },
        });
        created.addLayer({
          id: "flight-areas-line",
          type: "line",
          source: "flight-areas",
          paint: {
            "line-color": accent,
            "line-width": ["case", ["boolean", ["feature-state", "hover"], false], 2.5, 1.6],
            "line-dasharray": [2, 1.5],
          },
        });
        setReady(true);
      });
      setMap(created);
    });
    return () => {
      cancelled = true;
      created?.remove();
      markersPlaced.clear();
    };
    // The map is made once; style, exaggeration and the first camera are read then.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- a new map per prop change would reload every tile
  }, []);

  // The areas: drawn when given, cleared when not.
  useEffect(() => {
    if (map === null || !ready) return;
    void map.getSource<GeoJSONSource>("flight-areas")?.setData(areaData(areas));
  }, [map, ready, areas]);

  // The pointer, matched against the drawn areas: hover lights one, a click calls onArea.
  useEffect(() => {
    if (map === null || !ready || areas.length === 0) return;
    const canvas = map.getCanvasContainer();
    let hovered: number | undefined;
    const hit = (event: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const features = map.queryRenderedFeatures([event.clientX - rect.left, event.clientY - rect.top], { layers: [AREA_FILL] });
      return features[0];
    };
    const setHover = (id: number | undefined) => {
      if (id === hovered) return;
      if (hovered !== undefined) map.setFeatureState({ source: "flight-areas", id: hovered }, { hover: false });
      if (id !== undefined) map.setFeatureState({ source: "flight-areas", id }, { hover: true });
      hovered = id;
      canvas.style.cursor = id === undefined ? "" : "pointer";
    };
    const onMove = (event: MouseEvent) => {
      const f = hit(event);
      setHover(typeof f?.id === "number" ? f.id : undefined);
    };
    const onClick = (event: MouseEvent) => {
      const area: unknown = hit(event)?.properties.area;
      if (typeof area === "string") onAreaRef.current?.(area);
    };
    const onLeave = () => setHover(undefined);
    canvas.addEventListener("mousemove", onMove);
    canvas.addEventListener("click", onClick);
    canvas.addEventListener("mouseleave", onLeave);
    return () => {
      setHover(undefined);
      canvas.removeEventListener("mousemove", onMove);
      canvas.removeEventListener("click", onClick);
      canvas.removeEventListener("mouseleave", onLeave);
    };
  }, [map, ready, areas]);

  // Fly to each new camera, or to the same one when a panel opens or closes over it; cut
  // there under reduced motion. Until the style is in, set it outright, and again once it
  // is: adding the terrain drops a move in progress, which lost a shared link's padding.
  useEffect(() => {
    if (map === null) return;
    const box = map.getContainer();
    const target = {
      ...view(camera, box.clientWidth, box.clientHeight),
      padding: { top: padTop, left: 0, right: padRight, bottom: padBottom },
    };
    if (!ready || reducedMotion()) map.jumpTo(target);
    // Quick: a flight should feel like a cut that moves, under a second.
    else map.flyTo({ ...target, duration: 900, curve: 1.5, essential: true });
  }, [map, ready, camera, padTop, padRight, padBottom]);

  // Which way each marker's content reads from its spot: toward the middle of the screen,
  // so a name beside a mark near the right edge runs left rather than off the screen. Set
  // as data-side on the marker (the stylesheet flips the content), whenever the camera
  // comes to rest, the window resizes, or markers change.
  useEffect(() => {
    if (map === null) return;
    const place = () => {
      const box = map.getContainer().getBoundingClientRect();
      for (const { element } of placed.current.values()) {
        const x = element.getBoundingClientRect().left - box.left;
        element.dataset["side"] = x > box.width * 0.6 ? "end" : "start";
      }
    };
    place();
    map.on("moveend", place);
    map.on("resize", place);
    return () => {
      map.off("moveend", place);
      map.off("resize", place);
    };
  }, [map, markers, elements]);

  // A resize keeps the same ground in frame: the zoom follows the window's height.
  useEffect(() => {
    if (map === null) return;
    const onResize = () => {
      const box = map.getContainer();
      if (!map.isMoving()) map.jumpTo({ zoom: zoomFor(camera, box.clientWidth, box.clientHeight) });
    };
    map.on("resize", onResize);
    return () => {
      map.off("resize", onResize);
    };
  }, [map, camera]);

  // Markers: one element per id, kept while the id is, moved when its spot moves.
  useEffect(() => {
    const maplibregl = lib.current;
    if (map === null || maplibregl === null) return;
    const wanted = new Set(markers.map((m) => m.id));
    for (const [id, p] of placed.current) {
      if (!wanted.has(id)) {
        p.marker.remove();
        placed.current.delete(id);
      }
    }
    for (const m of markers) {
      const existing = placed.current.get(m.id);
      if (existing !== undefined) {
        existing.marker.setLngLat([m.at[0], m.at[1]]);
        continue;
      }
      const element = document.createElement("div");
      element.className = "ui-flight__marker";
      const marker = new maplibregl.Marker({ element, anchor: m.anchor ?? "center", opacityWhenCovered: 1 })
        .setLngLat([m.at[0], m.at[1]])
        .addTo(map);
      placed.current.set(m.id, { element, marker });
    }
    // Only when the set of markers changed: a new markers array on every render (the
    // usual case) must not set state on every render.
    setElements((current) => {
      const same = current.size === placed.current.size && [...placed.current.keys()].every((id) => current.has(id));
      return same ? current : new Map([...placed.current].map(([id, p]) => [id, p.element]));
    });
  }, [map, markers]);

  return (
    <div className={cx("ui-flight", ready && "ui-flight--ready", className)}>
      <div ref={container} className="ui-flight__canvas" />
      {markers.map((m) => {
        const element = elements.get(m.id);
        return element === undefined ? null : createPortal(m.children, element, m.id);
      })}
    </div>
  );
}
