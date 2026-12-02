import { useRef, useState } from "react";
import type { ReactNode, TouchEvent } from "react";

export function MapSheet({ children }: { children: ReactNode }) {
  const [lowered, setLowered] = useState(false);
  const start = useRef<{ x: number; y: number } | null>(null);

  function begin(event: TouchEvent<HTMLElement>) {
    const touch = event.touches[0];
    start.current = event.touches.length === 1 && touch && event.currentTarget.scrollTop <= 0
      ? { x: touch.clientX, y: touch.clientY }
      : null;
  }

  function finish(event: TouchEvent<HTMLElement>) {
    const origin = start.current;
    start.current = null;
    const touch = event.changedTouches[0];
    if (!origin || !touch) return;
    const delta = touch.clientY - origin.y;
    if (Math.abs(delta) > 42 && Math.abs(delta) > Math.abs(touch.clientX - origin.x)) {
      // Moving the handle under the finger can synthesize a second tap on release.
      if (event.cancelable) event.preventDefault();
      setLowered(delta > 0);
    } else if (Math.abs(delta) < 8 && Math.abs(touch.clientX - origin.x) < 8 &&
      event.target instanceof Element && event.target.closest(".map-panel__handle") && event.cancelable) {
      event.preventDefault();
      setLowered(!lowered);
    }
  }

  return (
    <section className={lowered ? "map-panel map-panel--lowered" : "map-panel"}
      aria-label="Map details" onTouchStart={begin} onTouchEnd={finish}
      onTouchCancel={() => { start.current = null; }}>
      <button type="button" className="map-panel__handle" aria-expanded={!lowered}
        aria-controls="map-sheet-content" onClick={() => setLowered(!lowered)}>
        {lowered ? "Show details" : "Show map"}
      </button>
      <div id="map-sheet-content">{children}</div>
    </section>
  );
}
