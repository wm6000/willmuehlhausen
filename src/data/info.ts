import { EXTERNAL, SITE } from "@/data/site";

/**
 * The three parts of the site that aren't work: who I am, how to reach me, and the
 * resume. On the home page's map they are the Volcanoes' pins (src/data/cascades/index.ts),
 * and each opens a short sheet in the map's panel (MapPanel) that links on to the real
 * thing: the About page, an email, the PDF.
 *
 * ABOUT_SUMMARY is also the About page's first paragraph, so the two can't drift apart.
 */

export type InfoId = "about" | "contact" | "resume";

export type InfoLink = { label: string; to: string; external?: boolean };

export type InfoSheet = {
  id: InfoId;
  /** The pin's name, and the sheet's heading. */
  title: string;
  /** The pin's second line. */
  detail: string;
  /** Where the pin itself links, for a new tab or no script. */
  to: string;
  summary: string;
  facts: readonly { label: string; value: string }[];
  links: readonly InfoLink[];
};

export const ABOUT_SUMMARY =
  "I trained as a mechanical engineer, spent seven years at Boeing going from designing production tooling to writing the software that automates engineering work, and build across both on my own projects.";

export const INFO: Readonly<Record<InfoId, InfoSheet>> = {
  about: {
    id: "about",
    title: "About me",
    detail: "Background and path",
    to: "/about",
    summary: ABOUT_SUMMARY,
    facts: [{ label: "Based in", value: SITE.location }],
    links: [{ label: "Read the About page", to: "/about" }],
  },
  contact: {
    id: "contact",
    title: "Contact",
    detail: "Email and links",
    to: "/about#contact",
    summary: "Get in touch by email, or find me on LinkedIn and GitHub.",
    facts: [{ label: "Email", value: EXTERNAL.email }],
    links: [
      { label: "LinkedIn", to: EXTERNAL.linkedin, external: true },
      { label: "GitHub", to: EXTERNAL.github, external: true },
    ],
  },
  resume: {
    id: "resume",
    title: "Resume",
    detail: "PDF",
    to: EXTERNAL.resume,
    summary: "My resume as a PDF: roles, dates and skills.",
    facts: [],
    links: [{ label: "Open the resume (PDF)", to: EXTERNAL.resume, external: true }],
  },
};

export function infoSheet(id: string): InfoSheet | undefined {
  return id in INFO ? INFO[id as InfoId] : undefined;
}
