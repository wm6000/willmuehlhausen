import type { ReactNode } from "react";

import { cx } from "@/ui/cx";

/**
 * `main` and `alt` match the two chart series (--chart-main, --chart-alt), for a badge that
 * labels bars. The old ski/train/rest/busy tones pointed at the advisor's verdict colours,
 * which left with it, so they had been rendering unstyled.
 */
export type BadgeTone = "neutral" | "outline" | "accent" | "main" | "alt";

export type BadgeProps = {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
};

export function Badge({ children, tone = "neutral", className }: BadgeProps) {
  return <span className={cx("ui-badge", tone !== "neutral" && `ui-badge--${tone}`, className)}>{children}</span>;
}
