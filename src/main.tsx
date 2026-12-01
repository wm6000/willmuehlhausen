import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

// Cascade order is explicit here rather than dependent on module resolution:
// tokens, then reset, then base, then the primitive layer, then everything built on it.
// Leaflet's own stylesheet, ahead of ours so whale-map rules can override it. It is
// the one stylesheet not written here; rule 2 governs where our CSS lives, and this
// file is still the single place cascade order is decided.
import "leaflet/dist/leaflet.css";
// MapLibre's, for the 3D map prototype: same reason, same place.
import "maplibre-gl/dist/maplibre-gl.css";

// The three faces, self-hosted from @fontsource so a visitor makes no request to a font
// CDN. Only the weights the tokens use: the serif is variable and carries its own optical
// size axis, which is what lets one file serve both 4.5rem mastheads and 1.3rem headings.
import "@fontsource-variable/newsreader/opsz.css";
import "@fontsource/ibm-plex-sans/400.css";
import "@fontsource/ibm-plex-sans/500.css";
import "@fontsource/ibm-plex-sans/600.css";
import "@fontsource/ibm-plex-mono/400.css";

import "@/styles/tokens.css";
import "@/styles/reset.css";
import "@/styles/base.css";
import "@/styles/ui.css";
import "@/styles/layout.css";
import "@/styles/components.css";

import { App } from "@/App";

const container = document.getElementById("root");
if (container === null) {
  throw new Error("Missing #root. index.html and main.tsx have drifted apart.");
}

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>
);
