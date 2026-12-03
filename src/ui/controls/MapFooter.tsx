import { useId, useState, type ReactNode } from "react";

export function MapFooter({ children }: { children: ReactNode }) {
  const [expanded, setExpanded] = useState(false);
  const id = useId();
  return (
    <div className="map-footer">
      <button type="button" className="map-footer__toggle" aria-expanded={expanded}
        aria-controls={id} onClick={() => setExpanded(!expanded)}>
        Map info &amp; credits
      </button>
      <div id={id} className="map-footer__details">{children}</div>
    </div>
  );
}
