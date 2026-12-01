import { lazy, Suspense } from "react";
import { Navigate, useParams, useSearchParams } from "react-router";

import { Badge, Box, Heading, Row, Text } from "@/ui";
import { SITE } from "@/data/site";
import { PROJECTS, isVisible } from "@/data/projects";
import type { Project } from "@/data/projects";
import { regionBySlug } from "@/data/cascades";
import { MOUNTAIN_VIEWS } from "@/data/cascades/flight";
import type { StopKey } from "@/data/cascades/flight";
import { hasWebGL } from "@/lib/webgl";
import { CascadesMap } from "@/components/cascades/CascadesMap";
import { ThreeFingers } from "@/components/cascades/ThreeFingers";

/**
 * The home page is the map: the Washington Cascades, full screen, three levels deep. It
 * has no site header, footer or sections below; the map is the way in to everything, and
 * its corner links reach the rest.
 *
 * The map is live 3D (CascadesFlight), which needs WebGL; without it, the painted stills
 * (CascadesMap) stand in, with the same content at the same URLs. See "The map" in
 * docs/spec.md.
 *
 * The map's levels live under /cascades/: a region, or a region's mountain. Anything else
 * under there goes back to the overview: on a page that is only a map, the map is the
 * useful place to land, not a 404.
 */

/**
 * South, middle and north finger, in that order. The wildfire network gets the south
 * summit because that is the one with the fire lookout on it.
 */
const FEATURED_SLUGS = ["mesh-fire-detection", "recadvisor", "ski-design"];
// A featured project with its own live site is shown even while its post is a draft:
// its pins link to the site, so nothing unfinished is behind them.
const FEATURED = FEATURED_SLUGS.map((slug) =>
  PROJECTS.find((p) => p.slug === slug && (isVisible(p) || p.site !== undefined)),
).filter((project): project is Project => project !== undefined);

/** Short names for the map, where a full post title would run off the sheet. */
const MAP_LABELS: Record<string, string> = {
  recadvisor: "RecAdvisor",
  "mesh-fire-detection": "Mesh Fire Detection",
  "ski-design": "Ski design",
};

function mapStop(p: Project) {
  const label = MAP_LABELS[p.slug] ?? p.title;
  const logo = p.logo ?? "/favicon.svg";
  return p.site === undefined
    ? { slug: p.slug, to: `/projects/${p.slug}`, label, logo }
    : {
        slug: p.slug,
        to: p.site.url,
        external: true,
        logo,
        label: `${label}${p.site.note === undefined ? "" : ` (${p.site.note})`} ↗`,
      };
}

export const MAP_STOPS = FEATURED.map(mapStop);
/** What the Three Fingers view pins, by short name: whatever this build shows. */
export const SUMMIT_NAMES = FEATURED.map((p) => MAP_LABELS[p.slug] ?? p.title);

// The 3D map, in a chunk of its own: it and its map library load only on the home page.
const CascadesFlight = lazy(() =>
  import("@/components/cascades/flight/CascadesFlight").then((m) => ({ default: m.CascadesFlight })),
);

export function HomePage() {
  const params = useParams();
  const [search] = useSearchParams();
  const personal = search.get("mode") === "personal";
  const region = params.region === undefined ? undefined : regionBySlug(params.region);
  const mountain = params.mountain;
  const summit = region?.key === "loop" && mountain === "three-fingers";
  // A mountain with a view of its own, by its label in the region (see flight.ts).
  const peak =
    region === undefined || mountain === undefined || summit
      ? undefined
      : Object.keys(region.mountains).find((label) => MOUNTAIN_VIEWS[label]?.slug === mountain);
  if ((params.region !== undefined && region === undefined) || (mountain !== undefined && !summit && peak === undefined)) {
    return <Navigate to="/" replace />;
  }

  const masthead = (
    <>
      <Row gap={2} align="baseline">
        <Text eyebrow>{SITE.name}</Text>
        {/* Personal has one place so far; say so rather than look finished. */}
        {personal ? <Badge tone="outline">In work</Badge> : null}
      </Row>
      <Heading level={1} className="fullmap__headline">
        {personal ? SITE.personal.headline : SITE.headline}
      </Heading>
      <Text tone="muted" serif balance className="fullmap__standfirst">
        {personal ? SITE.personal.standfirst : SITE.standfirst}
      </Text>
    </>
  );

  if (hasWebGL()) {
    const at: StopKey = summit ? "three-fingers" : (region?.key ?? "overview");
    return (
      <Suspense fallback={<Box className="fullmap">{null}</Box>}>
        <CascadesFlight at={at} peak={peak} featured={MAP_STOPS} summitNames={SUMMIT_NAMES}>
          {masthead}
        </CascadesFlight>
      </Suspense>
    );
  }

  return (
    // The stills have no mountain views: a mountain's URL shows its region, panel and all.
    <CascadesMap
      region={region}
      mountain={summit ? mountain : undefined}
      summit={<ThreeFingers stops={MAP_STOPS} />}
      summitNames={SUMMIT_NAMES}
      featured={MAP_STOPS}
    >
      {masthead}
    </CascadesMap>
  );
}
