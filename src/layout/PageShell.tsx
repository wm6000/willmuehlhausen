import { Outlet, useLocation } from "react-router";
import { useEffect } from "react";

import { SkipLink, Stack } from "@/ui";
import { SiteFooter } from "@/layout/SiteFooter";
import { SiteHeader } from "@/layout/SiteHeader";

const MAIN_ID = "main";

export function PageShell() {
  const { pathname, hash } = useLocation();

  // Client-side navigation keeps the scroll position; on a new page that reads as
  // a broken link. Reset it.
  useEffect(() => {
    // A link to a section of another page (the map's Work pins land on a role) scrolls
    // to that section once the page has rendered; anything else starts at the top.
    const target = hash === "" ? null : document.getElementById(decodeURIComponent(hash.slice(1)));
    if (target === null) window.scrollTo(0, 0);
    else target.scrollIntoView();
  }, [pathname, hash]);

  return (
    <Stack className="shell">
      <SkipLink to={`#${MAIN_ID}`}>Skip to content</SkipLink>
      <SiteHeader />
      <Stack as="main" id={MAIN_ID} grow className="shell__main">
        <Outlet />
      </Stack>
      <SiteFooter />
    </Stack>
  );
}
