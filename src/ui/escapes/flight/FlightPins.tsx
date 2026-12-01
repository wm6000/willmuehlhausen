import type { CSSProperties, MouseEvent } from "react";
import { Link as RouterLink } from "react-router";

import { cx } from "@/ui/cx";

/**
 * What rides on FlightMap: a pin on a summit, a region's name lettered on the land, and a
 * project's logo. Each is a link with a real URL, or a button where it only moves the
 * camera. Kept beside FlightMap because they only make sense on it.
 */

function plainClick(event: MouseEvent): boolean {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

export type FlightPinProps = {
  label: string;
  detail?: string | undefined;
  /** A link; leave out for a pin that only acts (onSelect). */
  to?: string | undefined;
  external?: boolean;
  /** A pin that leads further in is boxed. */
  lead?: boolean;
  /** A personal place: a round mark instead of a diamond. */
  personal?: boolean;
  /** Set the name in a solid box, for reading over aerial imagery rather than shaded relief. */
  boxed?: boolean;
  onSelect?: (() => void) | undefined;
};

export function FlightPin({ label, detail, to, external = false, lead = false, personal = false, boxed = false, onSelect }: FlightPinProps) {
  const classes = cx("ui-flight-pin", lead && "ui-flight-pin--lead", boxed && "ui-flight-pin--boxed", personal && "ui-flight-pin--personal");
  const body = (
    <>
      <span className="ui-flight-pin__mark" aria-hidden="true" />
      <span className="ui-flight-pin__chip">
        <span className="ui-flight-pin__label">{label}</span>
        {detail === undefined ? null : <span className="ui-flight-pin__detail">{detail}</span>}
      </span>
    </>
  );
  if (to === undefined) {
    return (
      <button type="button" className={classes} onClick={onSelect}>
        {body}
      </button>
    );
  }
  if (external) {
    return (
      <a href={to} target="_blank" rel="noreferrer noopener" className={classes}>
        {body}
      </a>
    );
  }
  return (
    <RouterLink
      to={to}
      className={classes}
      onClick={(event) => {
        if (onSelect === undefined || !plainClick(event)) return;
        event.preventDefault();
        onSelect();
      }}
    >
      {body}
    </RouterLink>
  );
}

export type FlightLabelProps = { title: string; detail?: string | undefined; onSelect: () => void };

/** A region's name, lettered on its land; clicking it flies there. */
export function FlightLabel({ title, detail, onSelect }: FlightLabelProps) {
  return (
    <button type="button" className="ui-flight-label" onClick={onSelect}>
      <span className="ui-flight-label__title">{title}</span>
      {detail === undefined ? null : <span className="ui-flight-label__detail">{detail}</span>}
    </button>
  );
}

export type FlightLogoProps = {
  logo: string;
  label: string;
  to: string;
  external?: boolean | undefined;
  /**
   * Stand the logo off its spot on a leader line, `dx` px across and `rise` px up (scaled
   * down on a phone), so logos on summits only metres apart don't cover each other.
   */
  lean?: { dx: number; rise: number } | undefined;
  /** Called on a plain click instead of following the link (it opens a panel, say). */
  onSelect?: (() => void) | undefined;
  className?: string;
};

/** A project's logo in a ring, its name above; links to the project. */
export function FlightLogo({ logo, label, to, external = false, lean, onSelect, className }: FlightLogoProps) {
  const body = (
    <>
      <span className="ui-flight-logo__label">{label}</span>
      <span className="ui-flight-logo__ring">
        <img src={logo} alt="" className="ui-flight-logo__img" />
      </span>
    </>
  );
  const classes = cx("ui-flight-logo", lean !== undefined && "ui-flight-logo--lean", className);
  const link = external ? (
    <a href={to} target="_blank" rel="noreferrer noopener" className={classes} aria-label={label}>
      {body}
    </a>
  ) : (
    <RouterLink
      to={to}
      className={classes}
      aria-label={label}
      onClick={(event) => {
        if (onSelect === undefined || !plainClick(event)) return;
        event.preventDefault();
        onSelect();
      }}
    >
      {body}
    </RouterLink>
  );
  if (lean === undefined) return link;
  const length = Math.hypot(lean.dx, lean.rise);
  const angle = (Math.atan2(lean.dx, lean.rise) * 180) / Math.PI;
  const placed = {
    "--dx": `${lean.dx}px`,
    "--rise": `${lean.rise}px`,
    "--len": `${length.toFixed(1)}px`,
    "--angle": `${angle.toFixed(1)}deg`,
  } as CSSProperties;
  return (
    <span className="ui-flight-lean" style={placed}>
      <span className="ui-flight-lean__stem" aria-hidden="true" />
      <span className="ui-flight-lean__point" aria-hidden="true" />
      {link}
    </span>
  );
}
