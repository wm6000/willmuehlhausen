import type { CSSProperties } from "react";
import { Link as RouterLink } from "react-router";

import { cx } from "@/ui/cx";

/**
 * Pins laid over a picture of a landscape, at points given as percentages
 * of the picture: the home page's still of Three Fingers. An escape because its one job
 * is the one thing primitives here otherwise refuse, an inline style, and that style is
 * only ever a position, passed as custom properties so the stylesheet still decides how
 * things look.
 *
 * A pin is a point on the picture (a summit), a head somewhere else (its logo and name),
 * and a leader line between them, as a printed map labels a crowded ridge: the heads can
 * be spread out however close together their summits are.
 */

type At = { x: number; y: number };

export type ViewPinProps = {
  /** The point the pin marks, in % of the picture. */
  at: At;
  /** Where its head sits, in % of the picture. */
  head: At;
  /** The picture's height over its width, to turn % of each into one length. */
  aspect: number;
  logo: string;
  label: string;
  place?: string | undefined;
  to: string;
  external?: boolean | undefined;
  className?: string;
};

/**
 * The leader runs from the point to the head. Lengths are in cqw (the picture's width is
 * the container's), so the line scales with the picture and needs no script.
 */
function leader(at: At, head: At, aspect: number): CSSProperties {
  const dx = head.x - at.x;
  const dy = (head.y - at.y) * aspect;
  const length = Math.hypot(dx, dy);
  const angle = (Math.atan2(dx, -dy) * 180) / Math.PI;
  return {
    "--x": `${at.x}%`,
    "--y": `${at.y}%`,
    "--length": `${length.toFixed(3)}cqw`,
    "--angle": `${angle.toFixed(2)}deg`,
  } as CSSProperties;
}

const place = (p: At) => ({ "--x": `${p.x}%`, "--y": `${p.y}%` }) as CSSProperties;

export function ViewPin({ at, head, aspect, logo, label, place: where, to, external = false, className }: ViewPinProps) {
  const name = `${label}${where === undefined ? "" : `, ${where}`}`;
  const body = (
    <>
      <span className="ui-view-pin__leader" style={leader(at, head, aspect)} aria-hidden="true" />
      <span className="ui-view-pin__point" style={place(at)} aria-hidden="true" />
      <span className="ui-view-pin__head" style={place(head)}>
        <span className="ui-view-pin__text" aria-hidden="true">
          <span className="ui-view-pin__label">{label}</span>
          {where === undefined ? null : <span className="ui-view-pin__place">{where}</span>}
        </span>
        <span className="ui-view-pin__marker" aria-hidden="true">
          <img src={logo} alt="" className="ui-view-pin__logo" />
        </span>
      </span>
    </>
  );
  const classes = cx("ui-view-pin", className);
  return external ? (
    <a href={to} target="_blank" rel="noreferrer noopener" className={classes} aria-label={name}>
      {body}
    </a>
  ) : (
    <RouterLink to={to} className={classes} aria-label={name}>
      {body}
    </RouterLink>
  );
}
