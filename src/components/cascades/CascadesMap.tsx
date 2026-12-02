import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router";

import { MapFooter, Box, Figure, Link, MapAreas, MapChip, MapPin, MapStage, Row, Segmented, Stack, Text, ViewPin } from "@/ui";
import type { MapAreaLink, MapPoint } from "@/ui";
import { OVERVIEW, REGIONS, mountainPath, regionByName, regionPath } from "@/data/cascades";
import type { MapViewData, Mountain, Region, RegionKey } from "@/data/cascades";
import { VIEW as SUMMIT_VIEW } from "@/data/threeFingersView";
import { PROJECTS, isVisible } from "@/data/projects";
import { PERSONAL, personalSpot } from "@/data/personal";
import { INFO, infoSheet } from "@/data/info";
import { ROLES } from "@/data/work";
import { EXTERNAL } from "@/data/site";
import { yearOf } from "@/lib/dates";
import { ThemeToggle } from "@/layout/ThemeToggle";
import type { SummitStop } from "@/components/cascades/ThreeFingers";
import { MapPanel } from "@/components/cascades/MapPanel";
import { useWindowSize, windowXToPicture } from "@/components/cascades/spread";
import type { PanelItem } from "@/components/cascades/MapPanel";

/**
 * The home page's map of the Washington Cascades, full screen, three levels deep, every
 * level a still. Level 1 is the range with three clickable regions and the featured
 * projects; level 2 a region with its work pinned to its mountains; level 3 a single
 * mountain (`summit`, so far only Three Fingers). Each level has its own URL, so the page
 * can be linked into and the back button works.
 *
 * Every level is one square picture, scaled to cover the window whatever its shape: a
 * wide screen sees its middle band, a phone its middle column, and the land runs to every
 * edge. What can be clicked is framed into the middle square every screen shows (see
 * scripts/render-cascades.py); pins are placed in % of the picture, so they move with it.
 *
 * Clicking a region or a level's pin plays the zoom: the stage scales toward the spot
 * clicked, clouds pass (MapStage), and when that ends the router moves to the next level.
 * Clicking a piece of work opens it in a panel over the map (MapPanel), recorded in the
 * URL as ?open=, so the back button closes it and it can be linked to. Every target is
 * still a real link to its page, for a new tab or no script. See "The map" in
 * docs/spec.md.
 */

export type CascadesMapProps = {
  /** The region in view, from the URL; undefined on the overview. */
  region?: Region | undefined;
  /** Whether the URL asks for the region's mountain (level 3). */
  mountain?: string | undefined;
  /** The level-3 view for Three Fingers. */
  summit: ReactNode;
  /** The names pinned on that view, for the second line of the pin that leads to it. */
  summitNames: readonly string[];
  /**
   * The featured projects, pinned on the overview as well, so they can be opened from the
   * first screen without zooming: logos above the regions, leader lines down to Three Fingers.
   */
  featured: readonly SummitStop[];
  /** The masthead, set over the map. */
  children: ReactNode;
};

type PinContent = { label: string; detail: string; to: string; external?: boolean } & (
  | { zoom: true }
  | { zoom: false; open?: string | undefined }
);

/** Same id WorkPage gives each role's row, so a link can land on it. */
const roleAnchor = (title: string) => title.toLowerCase().replace(/[^a-z]+/g, "-");

/**
 * What a mountain's pin says, where its link goes, and what it opens. A project that this
 * build doesn't show (a draft, on the live site) has no pin: its page would be a 404.
 */
export function pinFor(region: Region, mountain: Mountain, summitNames: readonly string[]): PinContent | undefined {
  if ("info" in mountain) {
    const sheet = INFO[mountain.info];
    return { label: sheet.title, detail: sheet.detail, to: sheet.to, zoom: false, open: `info:${sheet.id}` };
  }
  if ("level" in mountain) {
    return { label: mountain.label, detail: summitNames.join(" · "), to: mountainPath(region, mountain.level), zoom: true };
  }
  if ("role" in mountain) {
    const role = ROLES.find((r) => r.title === mountain.role);
    if (role === undefined) return undefined;
    const anchor = roleAnchor(role.title);
    return { label: role.title, detail: role.when, to: `/work#${anchor}`, zoom: false, open: `role:${anchor}` };
  }
  const project = PROJECTS.find((p) => p.slug === mountain.project);
  if (project === undefined || !isVisible(project)) return undefined;
  return {
    label: mountain.label ?? project.title,
    detail: `${project.draft === true ? "Draft · " : ""}${project.kind} · ${yearOf(project.date)}`,
    to: `/projects/${project.slug}`,
    zoom: false,
    open: project.slug,
  };
}

/**
 * What `?open=` names: a project by slug, a role as role:<anchor>, a place as
 * personal:<id>, or an About sheet as info:<id>.
 */
export function panelItem(open: string | null): PanelItem | undefined {
  if (open === null) return undefined;
  if (open.startsWith("info:")) {
    const sheet = infoSheet(open.slice(5));
    return sheet === undefined ? undefined : { kind: "info", sheet };
  }
  if (open.startsWith("personal:")) {
    const spot = personalSpot(open.slice(9));
    return spot === undefined ? undefined : { kind: "personal", spot };
  }
  if (open.startsWith("role:")) {
    const anchor = open.slice(5);
    const role = ROLES.find((r) => roleAnchor(r.title) === anchor);
    return role === undefined ? undefined : { kind: "role", role, anchor };
  }
  // A featured project with a live site is shown while its post is a draft (see the home
  // page), so its panel opens too; the panel then offers the site, not the write-up.
  const project = PROJECTS.find((p) => p.slug === open && (isVisible(p) || p.site !== undefined));
  return project === undefined ? undefined : { kind: "project", project };
}

/**
 * The featured pins' heads on the overview: in a row just below the regions, spread across
 * the window (slots in % of its width, not the picture's), so on a desktop the names have
 * room and on a phone the logos still fit. Their leader lines run up to Three Fingers.
 */
const FEATURED_HEADS = { slots: [20, 50, 80], row: 45 };

/**
 * Which side each pin's name goes. By default toward the middle (MapPin), but two pins
 * close together side by side could then run their names into each other: such a pair
 * turns its names apart, the left one's to the left and the right one's to the right.
 */
function sides(peaks: readonly MapPoint[]): ("left" | "right" | undefined)[] {
  const near = (p: MapPoint, q: MapPoint) => q !== p && Math.abs(q.x - p.x) < 15 && Math.abs(q.y - p.y) < 5;
  return peaks.map((p) => {
    if (peaks.some((q) => near(p, q) && q.x > p.x)) return "left";
    if (peaks.some((q) => near(p, q) && q.x < p.x)) return "right";
    return undefined;
  });
}

/** The personal places a view can show: those whose mountain it places (in a region, its own). */
function spotsOn(view: MapViewData, region?: RegionKey) {
  return PERSONAL.flatMap((spot) => {
    if (region !== undefined && spot.region !== region) return [];
    const at = peakPoint(view, spot.place);
    return at === undefined ? [] : [{ spot, at }];
  });
}

function peakPoint(view: MapViewData, label: string): MapPoint | undefined {
  const p = view.peaks.find((peak) => peak.label === label);
  return p === undefined ? undefined : { x: p.x, y: p.y };
}

/** The pictures a map URL shows, to fetch ahead of arriving there. */
function picturesAt(url: string): string[] {
  const to = url.split("?")[0] ?? url;
  for (const r of REGIONS) {
    if (to === regionPath(r)) return [r.view.image.src];
    if (to.startsWith(`${regionPath(r)}/`)) return [SUMMIT_VIEW.light, SUMMIT_VIEW.dark];
  }
  return [OVERVIEW.image.src];
}

/** The centre of an area's outline, where its name is lettered. */
function centreOf(points: readonly (readonly number[])[]): MapPoint {
  const xs = points.map((p) => p[0] ?? 0);
  const ys = points.map((p) => p[1] ?? 0);
  return { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2 };
}

const PAINTED_CREDIT =
  "Painted from USGS 3DEP elevation, relief exaggerated · peaks and trail positions © OpenStreetMap contributors";
const SUMMIT_CREDIT =
  "Three Fingers, Mt. Baker–Snoqualmie NF · aerial imagery: USDA NAIP · elevation: USGS 3DEP lidar · trail © OpenStreetMap contributors";

export function CascadesMap({ region, mountain, summit, summitNames, featured, children }: CascadesMapProps) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [search, setSearch] = useSearchParams();
  const [zoom, setZoom] = useState<{ at: MapPoint; to: string } | null>(null);
  const win = useWindowSize();

  // The mode rides in the URL (?mode=personal), so every map link here carries it along.
  const personal = search.get("mode") === "personal";
  const modeQuery: Record<string, string> = personal ? { mode: "personal" } : {};
  const here = (path: string) => (personal ? `${path}?mode=personal` : path);

  const open = panelItem(search.get("open"));
  const openPanel = (key: string) => setSearch({ ...modeQuery, open: key });
  const closePanel = () => {
    // Opening pushed a history entry, so closing is a step back; arriving on a shared link
    // with ?open= has nothing to go back to, so clear it in place instead.
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0;
    if (idx > 0) void navigate(-1);
    else setSearch(modeQuery, { replace: true });
  };

  useEffect(() => {
    if (open === undefined) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closePanel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const zoomTo = (to: string, at: MapPoint) => {
    // Start fetching the next level's picture now, so it is there when the zoom ends
    // rather than arriving blank and filling in.
    for (const src of picturesAt(to)) new Image().src = src;
    setZoom({ at, to });
  };
  const finish = () => {
    if (zoom === null) return;
    void navigate(zoom.to);
    setZoom(null);
  };

  const summitLevel = region !== undefined && mountain !== undefined;
  const viewHere = summitLevel ? undefined : (region?.view ?? OVERVIEW);
  const aspect = viewHere === undefined ? SUMMIT_VIEW.width / SUMMIT_VIEW.height : viewHere.image.width / viewHere.image.height;
  const focus: MapPoint | undefined =
    viewHere?.focus === undefined ? undefined : { x: viewHere.focus[0] ?? 50, y: viewHere.focus[1] ?? 50 };
  let content: ReactNode;
  if (summitLevel) {
    content = summit;
  } else if (region !== undefined) {
    const view = region.view;
    const pinSides = sides(view.peaks);
    const spots = personal ? spotsOn(view, region.key) : [];
    content = (
      <Box className="cascades__view">
        <Figure
          eager
          src={view.image.src}
          alt={`The ${region.name} region of the Cascades, painted in 3D, with ${personal ? "places I go" : region.section.toLowerCase()} pinned to its mountains`}
          className="cascades__image"
        />
        {spots.map(({ spot, at }) => (
          <MapPin
            key={spot.id}
            x={at.x}
            y={at.y}
            label={spot.title}
            detail={spot.detail}
            to={`${pathname}?mode=personal&open=personal:${spot.id}`}
            personal
            onSelect={() => openPanel(`personal:${spot.id}`)}
          />
        ))}
        {(personal ? [] : view.peaks).map((peak, i) => {
          const m = region.mountains[peak.label];
          const pin = m === undefined ? undefined : pinFor(region, m, summitNames);
          if (pin === undefined) return null;
          // A zoom pin plays the zoom; a work pin opens the panel; a plain link just goes.
          const panelKey = pin.zoom ? undefined : pin.open;
          const select =
            pin.zoom ? (at: MapPoint) => zoomTo(here(pin.to), at)
            : panelKey === undefined ? undefined
            : () => openPanel(panelKey);
          return (
            <MapPin
              key={peak.label}
              x={peak.x}
              y={peak.y}
              label={pin.label}
              detail={pin.detail}
              to={pin.zoom ? here(pin.to) : pin.to}
              lead={pin.zoom}
              external={pin.external === true}
              side={pinSides[i]}
              onSelect={select}
            />
          );
        })}
      </Box>
    );
  } else {
    const view = OVERVIEW;
    const heads = FEATURED_HEADS;
    const featuredOn = peakPoint(view, "Three Fingers");
    const areas: MapAreaLink[] = (view.areas ?? []).flatMap((a) => {
      const r = regionByName(a.label);
      return r === undefined
        ? []
        : [{ key: r.key, label: personal ? r.name : `${r.name}: ${r.section}`, points: a.points, to: here(regionPath(r)) }];
    });
    content = (
      <Box className="cascades__view">
        <Figure
          eager
          src={view.image.src}
          alt="The Washington Cascades in 3D, from Mount Baker to the Stuart Range, with three regions outlined and the featured projects pinned to Three Fingers"
          className="cascades__image"
        />
        <MapAreas areas={areas} onSelect={(area, centre) => zoomTo(area.to, centre)} />
        {(view.areas ?? []).map((a) => {
          const r = regionByName(a.label);
          if (r === undefined) return null;
          const at = centreOf(a.points);
          return (
            <MapChip
              key={r.key}
              x={at.x}
              y={at.y}
              title={personal ? r.name : r.section}
              detail={personal ? undefined : r.name}
            />
          );
        })}
        {(personal ? spotsOn(view) : []).map(({ spot, at }) => (
          <MapPin
            key={spot.id}
            x={at.x}
            y={at.y}
            label={spot.title}
            detail={spot.detail}
            to={`/?mode=personal&open=personal:${spot.id}`}
            personal
            onSelect={() => openPanel(`personal:${spot.id}`)}
          />
        ))}
        {featuredOn === undefined || personal
          ? null
          : featured.map((stop, i) => (
              <ViewPin
                key={stop.to}
                at={featuredOn}
                head={{ x: windowXToPicture(heads.slots[i] ?? 50, win, aspect, focus), y: heads.row }}
                aspect={view.image.height / view.image.width}
                logo={stop.logo}
                label={stop.label}
                to={stop.to}
                external={stop.external}
              />
            ))}
      </Box>
    );
  }

  const crumbs: { label: string; to?: string }[] = [{ label: "Cascades", to: here("/") }];
  if (region !== undefined) crumbs.push({ label: personal ? region.name : region.section, to: here(regionPath(region)) });
  if (summitLevel) crumbs.push({ label: "Featured projects" });
  const last = crumbs.length - 1;

  return (
    <Box className={open === undefined ? "fullmap" : "fullmap fullmap--panel"}>
      <MapStage key={pathname} className="fullmap__frame" aspect={aspect} focus={focus} zoomAt={zoom?.at} onZoomEnd={finish}>
        {content}
      </MapStage>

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
          {summitLevel ? SUMMIT_CREDIT : PAINTED_CREDIT}
        </Text>
      </MapFooter>

      <Segmented
        ariaLabel="What the map shows"
        className="fullmap__modes"
        options={[
          { label: "Portfolio", to: pathname, current: !personal },
          { label: "Personal · in work", to: `${pathname}?mode=personal`, current: personal },
        ]}
      />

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



      {open === undefined ? null : <MapPanel key={search.get("open")} item={open} onClose={closePanel} />}
    </Box>
  );
}
