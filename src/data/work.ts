/**
 * Professional work: seven years at Boeing, as roles and the case studies inside them.
 * The Work page reads this, and each case with a full story gets a page of its own at
 * /work/:slug.
 *
 * The work is proprietary, so this file is held to a stricter rule than the projects:
 * describe the problem, the kind of solution and the result, and nothing that identifies
 * the work itself — no part numbers, no internal tool or system names beyond the commercial
 * products on the public résumé (CATIA, ENOVIA, SAP and so on), no program figures, and
 * no images. Every `built` sentence comes from public/resume.pdf.
 *
 * `before` and `after` are what only I can supply. A case without both is listed on the
 * Work page but has no page of its own: a write-up that is one résumé bullet surrounded by
 * placeholders reads as unfinished, and this site does not publish unfinished as finished.
 * Fill both in and the case becomes a link — nothing else needs to change.
 */

import type { ProjectCover } from "@/data/projects";

export type WorkCase = {
  slug: string;
  title: string;
  /** What it was made of and what it did, from the résumé. */
  built: string;
  /** What was slow, manual or error-prone before. */
  before?: string | undefined;
  /** What changed: who used it, roughly how much time or how many errors it saved. */
  after?: string | undefined;
  cover: ProjectCover;
};

export type Role = {
  title: string;
  /** Plain text, e.g. "2018 — 2021". */
  when: string;
  summary: string;
  cases: readonly WorkCase[];
};

export const EMPLOYER = "Boeing";

export const ROLES: readonly Role[] = [
  {
    title: "Tooling engineer",
    when: "2018 — 2021",
    summary:
      "I joined as a tooling engineer on airplane interiors, designing production tooling in CATIA V5 across its whole lifecycle: assembly jigs, router fixtures, structural weldments, and tools that work inside automated systems on the production line, detailed on drawings with GD&T. I was promoted in 2019, and became a No Stress Review Required approver, working with stress engineering to get tool designs bought off.",
    cases: [
      {
        slug: "automated-sanding-fixture",
        title: "A holding fixture for an automated sanding system",
        built:
          "I designed a pneumatically powered holding fixture for multiple 777X ceiling panel configurations, as part of an automated sanding system.",
        cover: { kind: "plate", lines: ["Pneumatic holding fixture", "777X ceiling panels", "Automated sanding"] },
      },
      {
        slug: "printed-tooling",
        title: "Tooling printed on a large-format 3D printer",
        built:
          "I designed interior tooling to be printed on a Thermwood LSAM, a large-format additive manufacturing machine, modelling it in CATIA and slicing it in Mastercam.",
        cover: { kind: "plate", lines: ["Large-format additive", "Modelled in CATIA", "Sliced in Mastercam"] },
      },
      {
        slug: "cart-analysis-tool",
        title: "A design process and analysis tool for carts",
        built:
          "I created a business process for designing transportation carts, and programmed an analysis tool in Excel VBA for engineers to follow when they designed one.",
        cover: { kind: "plate", lines: ["A design process", "An analysis tool", "Excel VBA"] },
      },
    ],
  },
  {
    title: "Engineering rotation",
    when: "2021 — 2022",
    summary:
      "I was accepted into Boeing's engineering rotation program. Six months in NC programming, using CATIA Advanced Machining for extrusion machines that make mass-produced structural parts, and six months as a manufacturing engineer on a production system built from the ground up for writing wire bundle assembly instructions, where I wrote planning tools in VBA and Python.",
    cases: [],
  },
  {
    title: "CAD and PLM software developer",
    when: "2022 — 2025",
    summary:
      "The tooling work turned into software. I moved into tooling knowledge-based engineering as a developer, building applications in VB.NET that automate CAD and PLM workflows across CATIA and ENOVIA, the data pipelines behind them, and the integrations that carry engineering data into manufacturing systems.",
    cases: [
      {
        slug: "design-validation",
        title: "Checking designs before release",
        built:
          "I built a design validation tool that programmatically checks CATIA models and drawings, and their ENOVIA metadata, against release requirements.",
        cover: { kind: "plate", lines: ["Models and drawings", "Checked against release", "Before they ship"] },
      },
      {
        slug: "bom-generation",
        title: "Bills of materials, generated",
        built:
          "I created an automated BOM generation system that extracts data from CATIA models into drawings and Excel for manufacturing to use.",
        cover: { kind: "plate", lines: ["From the CAD model", "To the drawing", "To manufacturing"] },
      },
      {
        slug: "engineering-data-integration",
        title: "Engineering data, end to end",
        built:
          "I designed ETL pipelines in Python, SQL Server and SSIS, and integrated CAD and PLM systems with MES, SAP and enterprise databases, so engineering data flowed through to the systems downstream. Along the way I modernised legacy engineering databases and applications in C# and SQL Server, and brought in version control and CI/CD with Azure DevOps.",
        cover: { kind: "plate", lines: ["CAD and PLM", "MES, SAP, databases", "One flow of data"] },
      },
      {
        slug: "structured-text-extraction",
        title: "Structured data out of free text",
        built:
          "I applied LLM-based techniques to extract structured engineering data from unstructured text fields.",
        cover: { kind: "plate", lines: ["Unstructured text", "An LLM", "Structured data"] },
      },
    ],
  },
];

/** A case has a page once it has its whole story — see the note at the top. */
export function hasWriteUp(item: WorkCase): boolean {
  return item.before !== undefined && item.after !== undefined;
}

export function caseBySlug(slug: string): { item: WorkCase; role: Role } | undefined {
  for (const role of ROLES) {
    const item = role.cases.find((candidate) => candidate.slug === slug);
    if (item !== undefined) return { item, role };
  }
  return undefined;
}
