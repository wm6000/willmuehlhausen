import type { CSSProperties, MouseEvent, ReactNode } from "react";
import { Link as RouterLink } from "react-router";

import { cx } from "@/ui/cx";

/**
 * The pieces of the home page's map: a stage that zooms, clickable areas drawn over a
 * picture, labels, and pins. An escape because each needs what primitives here otherwise
 * refuse: raw SVG, and inline positions (passed as custom properties, so the stylesheet
 * still decides how things look).
 *
 * Positions are % of the picture, top-left origin. Every target is a real link with a
 * real URL, so it works without script, opens in a new tab, and is announced by name; a
 * plain left click is handed to `onSelect` instead, which is how the page plays the zoom
 * before it navigates.
 */

export type MapPoint = { x: number; y: number };

const at = (p: MapPoint) => ({ "--x": `${p.x}%`, "--y": `${p.y}%` }) as CSSProperties;

/** A plain left click, with no modifier asking for a new tab or window. */
function plainClick(event: MouseEvent): boolean {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

export type MapStageProps = {
  /** The picture's width over its height, which the stylesheet sizes the stage by. */
  aspect?: number | undefined;
  /** The point of the picture to keep in view when the window crops it, in %. */
  focus?: MapPoint | undefined;
  /** While set, the stage zooms toward this point, then calls onZoomEnd. */
  zoomAt?: MapPoint | null | undefined;
  onZoomEnd?: (() => void) | undefined;
  children: ReactNode;
  className?: string;
};

/**
 * The frame the levels play in. Its content settles in when it mounts (give it a `key`
 * per level so each arrival plays), and scales toward `zoomAt` when asked, fading out at
 * the end, so the cut to the next level lands on the spot that was clicked. A layer of
 * cloud gathers over the zoom and parts on arrival, so the cut reads as a descent through
 * weather rather than a swap of pictures.
 */
export function MapStage({ aspect, focus, zoomAt, onZoomEnd, children, className }: MapStageProps) {
  const zooming = zoomAt !== null && zoomAt !== undefined;
  const focusStyle = {
    ...(aspect === undefined ? {} : { "--aspect": aspect }),
    ...(focus === undefined ? {} : { "--fx": focus.x / 100, "--fy": focus.y / 100 }),
  } as CSSProperties;
  return (
    <div className={cx("ui-map-stage", zooming && "ui-map-stage--zooming", className)} style={focusStyle}>
      <div
        className="ui-map-stage__inner"
        style={zooming ? at(zoomAt) : undefined}
        onAnimationEnd={(event) => {
          if (zooming && event.target === event.currentTarget) onZoomEnd?.();
        }}
      >
        {children}
      </div>
      <span className="ui-map-stage__clouds" style={zooming ? at(zoomAt) : undefined} aria-hidden="true" />
    </div>
  );
}

export type MapAreaLink = {
  key: string;
  label: string;
  points: readonly (readonly number[])[];
  to: string;
};

export type MapAreasProps = {
  areas: readonly MapAreaLink[];
  onSelect: (area: MapAreaLink, centre: MapPoint) => void;
};

function centreOf(points: readonly (readonly number[])[]): MapPoint {
  const xs = points.map((p) => p[0] ?? 0);
  const ys = points.map((p) => p[1] ?? 0);
  return { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2 };
}

/** Clickable regions drawn over a picture, each a link to its own level. */
export function MapAreas({ areas, onSelect }: MapAreasProps) {
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="ui-map-areas">
      {areas.map((area) => {
        const d = `M${area.points.map((p) => `${p[0] ?? 0} ${p[1] ?? 0}`).join(" L")} Z`;
        return (
          <RouterLink
            key={area.key}
            to={area.to}
            aria-label={area.label}
            className="ui-map-areas__area"
            onClick={(event) => {
              if (!plainClick(event)) return;
              event.preventDefault();
              onSelect(area, centreOf(area.points));
            }}
          >
            <path d={d} />
          </RouterLink>
        );
      })}
    </svg>
  );
}

export type MapChipProps = MapPoint & {
  title: string;
  detail?: string | undefined;
};

/**
 * A region's name lettered onto the land, centred on its point, with its section small
 * beneath: the way a printed map names a range. Not a link: its area is.
 */
export function MapChip({ x, y, title, detail }: MapChipProps) {
  return (
    <span className="ui-map-chip" style={at({ x, y })} aria-hidden="true">
      <span className="ui-map-chip__title">{title}</span>
      {detail === undefined ? null : <span className="ui-map-chip__detail">{detail}</span>}
    </span>
  );
}

export type MapPinProps = MapPoint & {
  label: string;
  detail: string;
  to: string;
  /** A pin that leads somewhere bigger (a level of its own) is set as a boxed chip. */
  lead?: boolean;
  /** A file or another site: a plain link, opened in a new tab. */
  external?: boolean;
  /** A personal place rather than a piece of work: a round mark instead of a diamond. */
  personal?: boolean;
  /** Which side of the mark the name goes; by default the side toward the middle. */
  side?: "left" | "right" | undefined;
  /** Called on a plain click instead of following the link; leave out to just navigate. */
  onSelect?: ((point: MapPoint) => void) | undefined;
};

/**
 * A piece of work on a region's picture: a small diamond on its summit, the name beside it.
 * The name sits on the side toward the picture's middle: to the right of the mark on the
 * left half, to the left on the right half, so a screen that crops the sides can't cut it.
 */
export function MapPin({ x, y, label, detail, to, lead = false, external = false, personal = false, side, onSelect }: MapPinProps) {
  const end = side === undefined ? x > 50 : side === "left";
  const classes = cx("ui-map-pin", lead && "ui-map-pin--lead", personal && "ui-map-pin--personal", end && "ui-map-pin--end");
  const name = `${label}, ${detail}`;
  const inner = (
    <>
      <span className="ui-map-pin__mark" aria-hidden="true" />
      <span className="ui-map-pin__chip" aria-hidden="true">
        <span className="ui-map-pin__label">{label}</span>
        <span className="ui-map-pin__detail">{detail}</span>
      </span>
    </>
  );
  if (external) {
    return (
      <a href={to} target="_blank" rel="noreferrer noopener" className={classes} style={at({ x, y })} aria-label={name}>
        {inner}
      </a>
    );
  }
  return (
    <RouterLink
      to={to}
      className={classes}
      style={at({ x, y })}
      aria-label={name}
      onClick={(event) => {
        if (onSelect === undefined || !plainClick(event)) return;
        event.preventDefault();
        onSelect({ x, y });
      }}
    >
      {inner}
    </RouterLink>
  );
}
