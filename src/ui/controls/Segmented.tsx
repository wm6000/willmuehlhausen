import { Link as RouterLink } from "react-router";

import { cx } from "@/ui/cx";

/**
 * A small set of linked options, one of them current, drawn as a pill split in two (or
 * three): the home page's Portfolio / Personal switch. Each option is a real link to its
 * own URL, so a mode can be linked to, opened in a new tab, and undone with Back.
 */

export type SegmentedOption = { label: string; to: string; current: boolean };

export type SegmentedProps = {
  options: readonly SegmentedOption[];
  ariaLabel: string;
  className?: string;
};

export function Segmented({ options, ariaLabel, className }: SegmentedProps) {
  return (
    <nav aria-label={ariaLabel} className={cx("ui-segmented", className)}>
      {options.map((o) => (
        <RouterLink
          key={o.label}
          to={o.to}
          aria-current={o.current ? "page" : undefined}
          className={cx("ui-segmented__option", o.current && "ui-segmented__option--current")}
        >
          {o.label}
        </RouterLink>
      ))}
    </nav>
  );
}
