import { useCallback, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { useNavigate, useSearchParams } from "react-router";

import { MapFooter, Box, ButtonLink, FlightLabel, FlightLogo, FlightMap, FlightPin, Link, Row, Segmented, Stack, Text } from "@/ui";
import type { FlightArea, FlightMarker, FlightPadding, SheetCover } from "@/ui";
import { REGIONS, mountainPath, regionPath } from "@/data/cascades";
import type { Region, RegionKey } from "@/data/cascades";
import { MOUNTAIN_VIEWS, PEAKS, REGION_LABELS, STOPS, SUMMITS, areaRing } from "@/data/cascades/flight";
import type { StopKey } from "@/data/cascades/flight";
import { PERSONAL } from "@/data/personal";
import { EXTERNAL } from "@/data/site";
import { ThemeToggle } from "@/layout/ThemeToggle";
import { MapPanel } from "@/components/cascades/MapPanel";
import { panelItem, pinFor } from "@/components/cascades/CascadesMap";
import type { SummitStop } from "@/components/cascades/ThreeFingers";
import { FLIGHT_STYLE } from "@/components/cascades/flight/style";

/**
 * The home page's map: the Washington Cascades in live 3D, full screen, on set camera
 * paths. The reader can't steer it. Clicking a region (its outline or its name) flies the
 * camera in. A region's pin opens its work in the panel; if its mountain has a view of its
 * own (MOUNTAIN_VIEWS) the camera flies there too, centring the summit in what the panel
 * leaves clear; Three Fingers flies on to the featured projects. The Back button (top left, beside the mode switch), Escape,
 * Backspace, the breadcrumb or the browser's Back all fly back out a level. Each stop has its own URL
 * (/, /cascades/<region>, /cascades/<region>/<mountain>), the mode rides along as
 * ?mode=personal and an open panel as ?open=, so links and Back work.
 *
 * The featured projects' logos open their panel, like every other pin; the panel links on
 * to the live site. The overview's regions are lettered with the part of the site they
 * hold (Work, Projects...), the place underneath; Personal mode letters the places.
 *
 * Its cameras and mountains are src/data/cascades/flight.ts; what each region holds is
 * src/data/cascades/index.ts; the look is ./style.ts. Without WebGL the home page shows
 * the painted stills instead (CascadesMap). See "The map" in docs/spec.md.
 */

export type CascadesFlightProps = {
  at: StopKey;
  /** On a region, the mountain whose own view is showing, by its label. */
  peak?: string | undefined;
  /** The featured projects: logos on Three Fingers, on the overview and its own stop. */
  featured: readonly SummitStop[];
  /** Their short names, for the second line of the pin that flies to Three Fingers. */
  summitNames: readonly string[];
  /** The masthead, set over the map. */
  children: ReactNode;
};

const isRegion = (s: string): s is RegionKey => REGIONS.some((r) => r.key === s);

/** The overview's clickable outlines, one per region; computed once. */
const AREAS: readonly FlightArea[] = REGIONS.map((r) => ({ id: r.key, ring: areaRing(r.key) }));
const NO_AREAS: readonly FlightArea[] = [];

/**
 * The featured logos on Three Fingers' summits stand off on leader lines, leaning outward
 * so they spread apart: seen from the west the south summit is on the right and the north
 * on the left. In summit order, south, middle, north.
 */
const LEANS = [
  { dx: 96, rise: 84 },
  { dx: 0, rise: 116 },
  { dx: -96, rise: 84 },
];

const CREDIT =
  "Elevation: AWS Terrain Tiles (USGS 3DEP and others) · imagery: USGS The National Map · peaks © OpenStreetMap contributors";

const LOOP = REGIONS.find((r) => r.key === "loop");

/** Where the featured row sits on the overview: between Projects (Mountain Loop) and About (Volcanoes). */
const FEATURED_AT: readonly [number, number] = [-121.55, 47.35];

/** One level up from each stop. */
const PARENT: Readonly<Record<StopKey, StopKey | undefined>> = {
  overview: undefined,
  north: "overview",
  loop: "overview",
  leavenworth: "overview",
  south: "overview",
  "three-fingers": "loop",
};

/** Keys typed into a field are the field's, not the map's. */
const typing = (target: EventTarget | null) =>
  target instanceof HTMLElement && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));

/** A mountain's own view's path. */
function peakPath(region: Region, label: string): string {
  const view = MOUNTAIN_VIEWS[label];
  return view === undefined ? regionPath(region) : mountainPath(region, view.slug);
}

/** A stop's path. */
function pathOf(key: StopKey): string {
  if (key === "overview") return "/";
  if (key === "three-fingers") return LOOP === undefined ? "/" : mountainPath(LOOP, "three-fingers");
  const region = REGIONS.find((r) => r.key === key);
  return region === undefined ? "/" : regionPath(region);
}

export function CascadesFlight({ at, peak, featured, summitNames, children }: CascadesFlightProps) {
  const navigate = useNavigate();
  const [search, setSearch] = useSearchParams();
  const personal = search.get("mode") === "personal";
  // What the open panel covers, and on a phone the links across the top, as measured.
  const [cover, setCover] = useState<FlightPadding>();
  const onCover = useCallback((sheet: SheetCover) => {
    const top = sheet.bottom > 0 ? Math.round(document.querySelector(".fullmap__nav")?.getBoundingClientRect().bottom ?? 0) : 0;
    setCover({ ...sheet, top });
  }, []);
  const region = REGIONS.find((r) => r.key === at);
  const peakView = peak === undefined ? undefined : MOUNTAIN_VIEWS[peak];
  const here = region !== undefined && peak !== undefined ? peakPath(region, peak) : pathOf(at);

  const urlFor = (key: StopKey, mode = personal) => `${pathOf(key)}${mode ? "?mode=personal" : ""}`;
  const go = (key: StopKey) => void navigate(urlFor(key));

  const modeQuery: Record<string, string> = personal ? { mode: "personal" } : {};
  const open = panelItem(search.get("open"));
  const openPanel = (key: string) => setSearch({ ...modeQuery, open: key });
  const closePanel = () => {
    // Opening pushed a history entry, so closing is a step back; arriving on a shared link
    // with ?open= has nothing to go back to, so clear it in place instead.
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0;
    if (idx > 0) void navigate(-1);
    else setSearch(modeQuery, { replace: true });
  };
  // From a mountain's own view, up is its region.
  const parent = peakView !== undefined ? at : PARENT[at];

  // Escape closes an open panel, else goes up a level; Backspace does the same.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" && event.key !== "Backspace") return;
      if (event.metaKey || event.ctrlKey || event.altKey || typing(event.target)) return;
      if (open !== undefined) closePanel();
      else if (parent !== undefined) go(parent);
      else return;
      event.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const withPanel = (path: string, key: string) => `${path}?${new URLSearchParams({ ...modeQuery, open: key }).toString()}`;
  const panelUrl = (key: string) => withPanel(here, key);

  const markers: FlightMarker[] = [];
  const personalPins = (region?: RegionKey) => {
    for (const spot of PERSONAL) {
      const where = PEAKS[spot.place];
      if (where === undefined || (region !== undefined && spot.region !== region)) continue;
      markers.push({
        id: `personal-${spot.id}`,
        at: where,
        anchor: "left",
        children: (
          <FlightPin
            label={spot.title}
            detail={spot.detail}
            personal
            to={panelUrl(`personal:${spot.id}`)}
            onSelect={() => openPanel(`personal:${spot.id}`)}
          />
        ),
      });
    }
  };

  if (at === "overview") {
    for (const r of REGIONS) {
      markers.push({
        id: `region-${r.key}`,
        at: REGION_LABELS[r.key],
        children: (
          <FlightLabel
            title={personal ? r.name : r.section}
            detail={personal ? undefined : r.name}
            onSelect={() => go(r.key)}
          />
        ),
      });
    }
    if (personal) personalPins();
    else {
      // The featured projects, on the map in the gap between Projects and About.
      markers.push({
        id: "featured",
        at: FEATURED_AT,
        children: (
          <Row gap={3} className="flight-featured">
            {featured.map((stop, i) => (
              <FlightLogo
                key={stop.slug}
                logo={stop.logo}
                label={summitNames[i] ?? stop.label}
                to={panelUrl(stop.slug)}
                onSelect={() => openPanel(stop.slug)}
              />
            ))}
          </Row>
        ),
      });
    }
  } else if (at === "three-fingers") {
    featured.forEach((stop, i) => {
      const summit = SUMMITS[i];
      if (summit === undefined) return;
      markers.push({
        id: `summit-${i}`,
        at: summit,
        children: (
          <FlightLogo
            logo={stop.logo}
            label={summitNames[i] ?? stop.label}
            to={panelUrl(stop.slug)}
            onSelect={() => openPanel(stop.slug)}
            lean={LEANS[i]}
          />
        ),
      });
    });
  } else if (personal) {
    personalPins(at);
  } else {
    // A region's pins; on a mountain's own view, just that mountain's.
    for (const [label, mountain] of Object.entries(region?.mountains ?? {})) {
      if (peak !== undefined && label !== peak) continue;
      const spot = PEAKS[label];
      const pin = region === undefined ? undefined : pinFor(region, mountain, summitNames);
      if (region === undefined || spot === undefined || pin === undefined) continue;
      const panelKey = pin.zoom ? undefined : pin.open;
      // A pin whose mountain has its own view flies there and opens its panel, in one step
      // (one history entry, so Back undoes both); others open the panel where they are.
      const flies = panelKey !== undefined && MOUNTAIN_VIEWS[label] !== undefined && peak === undefined;
      const flyUrl = panelKey === undefined ? undefined : withPanel(peakPath(region, label), panelKey);
      markers.push({
        id: `peak-${label}`,
        at: spot,
        anchor: "left",
        children: (
          <FlightPin
            label={pin.label}
            detail={pin.detail}
            to={pin.zoom ? urlFor("three-fingers") : flies && flyUrl !== undefined ? flyUrl : pin.to}
            external={pin.external === true}
            lead={pin.zoom}
            boxed={peak !== undefined}
            onSelect={
              pin.zoom
                ? () => go("three-fingers")
                : flies && flyUrl !== undefined
                  ? () => void navigate(flyUrl)
                  : panelKey === undefined
                    ? undefined
                    : () => openPanel(panelKey)
            }
          />
        ),
      });
    }
  }

  const crumbs: { label: string; to?: string }[] = [{ label: "Cascades", to: urlFor("overview") }];
  if (region !== undefined) {
    const sectionLabel = personal ? region.name : region.section;
    if (peakView === undefined || peak === undefined) crumbs.push({ label: sectionLabel });
    else {
      const mountain = region.mountains[peak];
      const pin = mountain === undefined ? undefined : pinFor(region, mountain, summitNames);
      crumbs.push({ label: sectionLabel, to: urlFor(at) });
      crumbs.push({ label: pin?.label ?? peak });
    }
  }
  if (at === "three-fingers") {
    crumbs.push({ label: personal ? "Mountain Loop" : "Projects", to: urlFor("loop") });
    crumbs.push({ label: "Featured projects" });
  }
  const last = crumbs.length - 1;

  // On a mountain's own view with its panel open, the camera centres the summit in the
  // part of the screen left clear: beside the panel, or between the links and the sheet.
  const padding = peakView === undefined || open === undefined ? undefined : cover;

  return (
    <Box className={open === undefined ? "fullmap" : "fullmap fullmap--panel"}>
      <FlightMap
        style={FLIGHT_STYLE}
        camera={peakView?.camera ?? STOPS[at]}
        padding={padding}
        markers={markers}
        areas={at === "overview" ? AREAS : NO_AREAS}
        onArea={(id) => {
          if (isRegion(id)) go(id);
        }}
        className="flight-page__map"
      />

      <Row gap={2} className="fullmap__corner">
        {parent === undefined ? null : (
          <ButtonLink to={urlFor(parent)} variant="secondary" className="fullmap__back" ariaLabel="Back up a level">
            ← Back
          </ButtonLink>
        )}
        <Segmented
          ariaLabel="What the map shows"
          options={[
            { label: "Portfolio", to: urlFor(at, false), current: !personal },
            { label: "Personal · in work", to: urlFor(at, true), current: personal },
          ]}
        />
      </Row>

      <MapFooter>
        <Stack gap={2} className="fullmap__masthead">
          {children}
          {/* A trail of one ("Cascades") says nothing; it appears once there is a way back. */}
          {crumbs.length < 2 ? null : (
            <Row gap={2} wrap as="nav" ariaLabel="Where you are on the map" className="fullmap__crumbs">
              {crumbs.map((c, i) =>
                i === last || c.to === undefined ? (
                  <Text key={c.label} inline size="sm" mono>
                    {c.label}
                  </Text>
                ) : (
                  <Link key={c.label} to={c.to} variant="quiet">
                    {c.label}
                  </Link>
                ),
              )}
            </Row>
          )}
        </Stack>
        <Text size="xs" tone="subtle" className="fullmap__credit">
          {CREDIT}
        </Text>
      </MapFooter>

      <Row gap={4} wrap as="nav" ariaLabel="Site" className="fullmap__nav">
        <Link to="/work" variant="quiet">
          Work
        </Link>
        <Link to="/projects" variant="quiet">
          Projects
        </Link>
        <Link to="/about" variant="quiet">
          About
        </Link>
        <Link to={EXTERNAL.resume} variant="quiet" external>
          Resume
        </Link>
        <ThemeToggle />
      </Row>



      {open === undefined ? null : <MapPanel key={search.get("open")} item={open} onClose={closePanel} onCover={onCover} />}
    </Box>
  );
}
