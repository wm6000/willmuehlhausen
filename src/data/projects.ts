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
  | "mechanical"
  | "automation";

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
  /**
   * Written but not ready: its photos or my part of the story are still missing. A draft
   * appears in the dev server, marked, so it can be reviewed in place, and is left out of
   * the production build entirely — listings skip it and its URL is a 404. See
   * `isVisible`.
   */
  draft?: true | undefined;
  /**
   * The project's own live site, where it has one. The home page's map and featured cards
   * link here rather than to the write-up: the thing itself is better evidence than a post
   * about it. `note` sits next to the link wherever it is clicked — for an invite-only app
   * it has to, or the link is a refusal nobody was warned about.
   */
  site?: { url: string; note?: string | undefined } | undefined;
  /** A square mark for the project, where it has one: what its pin on the home page shows. */
  logo?: string | undefined;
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
  /** Software that does engineering work: CAD and PLM automation, validation, generated BOMs. */
  automation: "Automation",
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
    site: { url: "https://recadvisor.app", note: "invite-only" },
    // RecAdvisor's own favicon, copied from the recadvisor repo.
    logo: "/logos/recadvisor.svg",
    cover: {
      kind: "image",
      src: "/recadvisor/page.webp",
      focus: "top",
      alt: "The RecAdvisor app: today's plan in a card at the top, a box for changing it underneath, and the start of the week below",
    },
  },
  {
    slug: "recadvisor-2",
    title: "RecAdvisor Blog 2",
    date: "2026-12-01",
    blurb:
      "The rules came out: the model now plans with lookups into your own data, builds strength workouts for the day, and keeps its reading of your body apart from what you said.",
    tags: ["platform", "llm"],
    kind: "Product",
    logo: "/logos/recadvisor.svg",
    cover: {
      kind: "plate",
      lines: ["Plans from lookups, not rules", "34k to 12k input tokens", "Workouts built per day"],
    },
    // Drafted by the portfolio update run from the merged pull requests; my part is still
    // to be written, so it stays out of the production build.
    draft: true,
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
  {
    slug: "mesh-fire-detection",
    title: "Mesh Fire Detection",
    date: "2026-09-16",
    blurb:
      "An open wildfire-detection network: low-power sensor nodes on a LoRa mesh, gateways that carry their readings over the internet or cellular, and a backend that stores them, maps them and evaluates alert rules. A partnership with the friend who started it.",
    tags: ["platform", "pipelines"],
    kind: "Hardware + software",
    site: { url: "https://meshfiredetection.org" },
    // The network's own favicon, as meshfiredetection.org serves it.
    logo: "/logos/mesh-fire-detection.svg",
    cover: {
      kind: "plate",
      lines: ["LoRa sensor mesh", "Cellular gateways", "Alerts on the backend"],
    },
    draft: true,
  },
  {
    slug: "ski-design",
    title: "Designing a Ski with an LLM",
    date: "2026-09-30",
    updated: "2026-11-19",
    blurb:
      "Can one person design a physical product end to end, from first sketch to factory files, with an LLM doing much of the work, and which software makes that possible? The test case is a ski: the Low Tide 92.",
    tags: ["mechanical", "llm"],
    kind: "Design tool",
    logo: "/logos/ski-design.svg",
    cover: {
      kind: "plate",
      lines: ["Low Tide 92, 181 cm", "124 / 92 / 120 mm", "Four CAD tools tried"],
    },
  },
  {
    slug: "rooftop-tent",
    title: "Hardshell Rooftop Tent",
    // Unknown until I say: "TBD" prints as itself, so it cannot pass for a fact.
    date: "TBD",
    blurb:
      "A foldable hardshell rooftop tent, designed in Onshape, with hinge mechanisms and foam-panel fiberglass construction for stiffness.",
    tags: ["mechanical"],
    kind: "Design",
    cover: {
      kind: "plate",
      lines: ["Foldable hardshell", "Foam-core fiberglass", "Designed in Onshape"],
    },
  },
  {
    slug: "truck-platform",
    title: "A Truck Platform for Beaver Management",
    // Unknown until I say: "TBD" prints as itself, so it cannot pass for a fact.
    date: "TBD",
    blurb:
      "An elevated truck platform system designed for Trout Unlimited's beaver management field work.",
    tags: ["mechanical"],
    kind: "Design",
    cover: {
      kind: "plate",
      lines: ["Elevated platform", "For field crews", "Trout Unlimited"],
    },
  },
  {
    slug: "fpv-drone",
    title: "An FPV Racing Drone",
    // Unknown until I say: "TBD" prints as itself, so it cannot pass for a fact.
    date: "TBD",
    blurb:
      "A first-person-view racing quadcopter, bought as individual parts, then built, soldered and programmed.",
    tags: ["mechanical"],
    kind: "Build",
    cover: {
      kind: "plate",
      lines: ["Bought as parts", "Built and soldered", "Programmed"],
    },
  },
];

/**
 * Whether a project is shown in this build. Drafts are dev-only: in production they are in
 * no listing and their URLs are 404s. Their components are still imported by the registry,
 * so the text does ship in the bundle — nothing in a draft may be anything I would mind
 * being read, which the placeholders' wording already respects.
 */
export function isVisible(project: Project): boolean {
  return project.draft !== true || import.meta.env.DEV;
}

/** The projects this build shows, in authored order. Listings sort it themselves. */
export const VISIBLE_PROJECTS: readonly Project[] = PROJECTS.filter(isVisible);

export function projectBySlug(slug: string): Project | undefined {
  return VISIBLE_PROJECTS.find((project) => project.slug === slug);
}
