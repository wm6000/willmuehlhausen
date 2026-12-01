import { useSyncExternalStore } from "react";

/**
 * Where the window sits on the map's picture, so things can be laid out across the window
 * rather than the picture: the featured projects' logos spread to the window's width,
 * wide on a desktop, close on a phone, wherever the crop falls.
 *
 * frameOf repeats the .fullmap__frame rule in components.css: the picture fitted to the
 * window's height (or its width, if the window is the wider shape), centred on the view's
 * focus as far as the picture allows. The two must change together.
 */

export type WindowSize = { width: number; height: number };
type Point = { x: number; y: number };

function subscribe(onChange: () => void) {
  window.addEventListener("resize", onChange);
  return () => window.removeEventListener("resize", onChange);
}
const snapshot = () => `${window.innerWidth}x${window.innerHeight}`;

export function useWindowSize(): WindowSize {
  const [width = 1440, height = 900] = useSyncExternalStore(subscribe, snapshot, () => "1440x900")
    .split("x")
    .map(Number);
  return { width, height };
}

const clamp = (lo: number, v: number, hi: number) => Math.min(hi, Math.max(lo, v));

export function frameOf({ width, height }: WindowSize, aspect: number, focus: Point = { x: 50, y: 50 }) {
  const h = Math.max(height, width / aspect);
  const w = h * aspect;
  return {
    width: w,
    height: h,
    left: clamp(width - w, width / 2 - (focus.x / 100) * w, 0),
    top: clamp(height - h, height / 2 - (focus.y / 100) * h, 0),
  };
}

/** A point given in % of the window's width, as % of the picture's width. */
export function windowXToPicture(x: number, win: WindowSize, aspect: number, focus?: Point): number {
  const f = frameOf(win, aspect, focus);
  return (((x / 100) * win.width - f.left) / f.width) * 100;
}
