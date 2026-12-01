import { cx } from "@/ui/cx";

/**
 * Contour lines drawn from data: the texture behind the site's mastheads, headers and
 * plates (see ContourField). An escape for the same reason as Diagram: it is raw <svg>,
 * kept generic so each landscape lives with its caller as data and only the drawing lives
 * here. Always decoration, so always hidden from assistive tech.
 */

export type TopoContour = { d: string; index: boolean };

export type TopoMapProps = {
  width: number;
  height: number;
  contours: readonly TopoContour[];
  /** `slice` fills the box and crops, for a map used as a background. */
  fit?: "meet" | "slice";
  className?: string;
};

export function TopoMap({ width, height, contours, fit = "meet", className }: TopoMapProps) {
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className={cx("ui-topo", className)}
      aria-hidden="true"
      preserveAspectRatio={`xMidYMid ${fit}`}
    >
      {contours.map((c, i) => (
        <path key={i} d={c.d} className={c.index ? "ui-topo__contour ui-topo__contour--index" : "ui-topo__contour"} />
      ))}
    </svg>
  );
}
