/**
 * The projects index — the listing page reads this, and nothing else. A project's
 * actual writing lives in its own component under src/components/projects/<slug>/,
 * registered by slug in that folder's registry.ts.
 *
 * The split is deliberate: the index is uniform so the listing can sort, filter and
 * summarise it, while the post below it is free to be whatever that project needs.
 *
 */

export type ProjectTag =
  | "ml"
  | "llm"
  | "pipelines"
  | "platform"
  | "writing"
  | "nlp"
  | "geospatial"
  | "mechanical";

export type Project = {
  slug: string;
  title: string;
  /** ISO date. Authored, not generated — a post's date is a fact about the work. */
  date: string;
  updated?: string;
  /** One or two sentences. This is what the listing shows. */
  blurb: string;
  tags: readonly ProjectTag[];
  /** Named so the listing can say what kind of thing this is at a glance. */
  kind: string;
  /** What the listing and the home page lead with — see ProjectCover. */
  cover: ProjectCover;
};

/**
 * The listing is image-led, so every project needs something to show. A photo or a
 * screenshot when the project has one; otherwise a plate — a few short lines set in type,
 * each a real figure from the write-up. A plate is not a placeholder: it says something
 * true about the work instead of decorating it with a stock image, which is the honesty
 * rule applied to pictures.
 */
export type ProjectCover =
  /** `top` anchors the crop at the top edge — for a screenshot, whose heading is up there. */
  | { kind: "image"; src: string; alt: string; focus?: "center" | "top" | undefined }
  | { kind: "plate"; lines: readonly string[] };

export const TAG_LABELS: Record<ProjectTag, string> = {
  ml: "Machine learning",
  /**
   * Separate from `ml` on purpose. `ml` is a model I trained and can evaluate; `llm` is a
   * model somebody else trained that I prompt and guard. Filing both under one label
   * would blur exactly the distinction the honesty rules exist to keep.
   */
  llm: "LLM",
  geospatial: "Geospatial",
  nlp: "NLP",
  pipelines: "Pipelines",
  platform: "Platform",
  writing: "Writing",
  mechanical: "Mechanical",
};

export const PROJECTS: readonly Project[] = [
  {
    slug: "recadvisor",
    title: "RecAdvisor Blog 1",
    date: "2026-09-16",
    updated: "2026-10-22",
    blurb:
      "I've built myself a training and recreation advisor. This is how that has gone, up to its first dev release.",
    tags: ["platform", "llm", "pipelines"],
    kind: "Product",
    cover: {
      kind: "image",
      src: "/recadvisor/page.webp",
      focus: "top",
      alt: "The RecAdvisor app: today's plan in a card at the top, a box for changing it underneath, and the start of the week below",
    },
  },
  {
    slug: "disaster-response-pipeline",
    title: "Disaster Response Pipeline",
    date: "2023-05-14",
    updated: "2026-09-09",
    blurb:
      "An NLP pipeline that takes messages sent during real disasters — tweets and direct messages — and sorts each one so it reaches the response organisation or team that can help. Along with an honest look at which categories it handles well and which it doesn't.",
    tags: ["nlp", "ml", "pipelines"],
    kind: "Machine learning",
    cover: {
      kind: "plate",
      lines: ["26,215 messages", "36 categories", "1,800 stumps, run in your browser"],
    },
  },
  {
    slug: "whale-blog",
    title: "Whales, Shipping, and Collisions",
    date: "2023-04-30",
    blurb:
      "Where whale sightings along the West Coast overlap with global shipping traffic, and what rerouting a few shipping lanes around Los Angeles, San Francisco and San Diego would be worth.",
    tags: ["writing", "geospatial"],
    kind: "Analysis",
    cover: {
      kind: "image",
      src: "/whales/gray-whale-migration.jpg",
      alt: "A map of North America with the gray whale's southbound and northbound migration routes along the west coast, between the Bering Sea and Baja California",
    },
  },
  {
    slug: "car-camping-beds",
    title: "Car Camping Beds",
    // Known to the year only. formatDate prints a bare year as itself rather than
    // claiming a day — see the note there on why that has to be an explicit check.
    date: "2020",
    updated: "2026-10-19",
    blurb:
      "Four sleeping platforms for the back of a Honda Pilot since 2020 — wood, then two steel frames, each one building on what I learned from the last. The fourth, fully modelled in Onshape with 3D-printed parts, folds away into the trunk; it is built for a Subaru Outback, with the Pilot next.",
    tags: ["mechanical"],
    kind: "Build",
    cover: {
      kind: "image",
      src: "/car-camping-beds/v3/20231104_170046.webp",
      alt: "Version 3: two plywood panels covering the whole back of the SUV, hinged down the middle of the car",
    },
  },
];

export function projectBySlug(slug: string): Project | undefined {
  return PROJECTS.find((project) => project.slug === slug);
}
