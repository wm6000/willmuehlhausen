/**
 * Site-wide content and constants. The header, footer and home page read from here
 * rather than hardcoding copy, so a rename or a new link is a one-line change.
 *
 * `description` is duplicated as the `<meta name="description">` in index.html, which
 * is static and cannot import this file. Change one, change the other.
 */

export const SITE = {
  name: "Will Muehlhausen",
  /**
   * The home page's h1, set in the display serif. It says what I do, the way a printed
   * portfolio opens with a title rather than a greeting — "Welcome to my website!" spent
   * the largest type on the site on nothing. Two of the spec's Identity pillars, not a job
   * title: "mechanical & software engineer" read as a box. The third, outdoors, is the map.
   */
  headline: "Engineer. Builder.",
  /** The line under the headline: how to read the home page, which is a map. */
  standfirst: "Explore my portfolio by exploring the Cascades.",
  /** The home page's masthead in its Personal mode: the places, not the work. */
  personal: {
    headline: "Mostly mountains.",
    standfirst: "Mountaineering, ski touring and backpacking. This part is still in work: places and photos are on their way.",
  },
  /** The identity line, under the name in the footer. */
  tagline: "Building things for getting outdoors, and the software that goes with them.",
  location: "Greater Wenatchee Area",
  description:
    "Engineer, mechanical by training and software by habit. Write-ups of the things I've built — machine learning, data pipelines, factory systems and the occasional map. Greater Wenatchee Area.",
} as const;

export type NavItem = { to: string; label: string; end?: boolean };

/**
 * The top-level nav. Work and Projects are separate on purpose: what I did for an employer
 * and what I build on my own are read for different reasons, and a single list made the
 * reader do the sorting.
 */
export const NAV: readonly NavItem[] = [
  { to: "/", label: "Home", end: true },
  { to: "/work", label: "Work" },
  { to: "/projects", label: "Projects" },
  { to: "/about", label: "About" },
];

export const EXTERNAL = {
  github: "https://github.com/wm6000",
  githubRepo: "https://github.com/wm6000/willmuehlhausen",
  githubDisasterResponse: "https://github.com/wm6000/disaster-response-pipeline",
  // The handle is william-muehlhausen, not willmuehlhausen — the shorter one 404s.
  linkedin: "https://www.linkedin.com/in/william-muehlhausen",
  /** Shown as text, not a mailto: link (Will's call, 2026-12-02): copied, not clicked. */
  email: "willmuehlhausen@gmail.com",
  /** Served straight out of public/, so it keeps this path whatever the PDF is called. */
  resume: "/resume.pdf",
  /**
   * RecAdvisor, live but invite-only, so it is never rendered as a bare link —
   * the invite-only sentence has to sit next to it or a reader is sent to a refusal.
   *
   * There is deliberately no link to either source repository: both are private, so a
   * link would 404 for everyone who isn't me.
   */
  recadvisor: "https://recadvisor.app",
} as const;

export const COLOPHON = "Built with React, TypeScript and Vite.";
