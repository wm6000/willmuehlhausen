import type { ReactNode } from "react";

import { cx } from "@/ui/cx";
import type { Gap } from "@/ui/box/Stack";

export type GridProps = {
  children: ReactNode;
  gap?: Gap;
  /** A layout class from styles/components.css or styles/layout.css owns the columns. */
  className?: string;
  /** `section` for a grid that is itself a titled part of the page; pair it with `labelledBy`. */
  as?: "div" | "ul" | "section";
  labelledBy?: string;
};

export function Grid({ children, gap = 4, className, as = "div", labelledBy }: GridProps) {
  const classes = cx("ui-grid", `ui-gap-${gap}`, className);

  if (as === "ul") {
    return <ul className={classes}>{children}</ul>;
  }

  if (as === "section") {
    return (
      <section className={classes} aria-labelledby={labelledBy}>
        {children}
      </section>
    );
  }

  return <div className={classes}>{children}</div>;
}
