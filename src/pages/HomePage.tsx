import { Grid, Heading, Link, Row, Section, Stack, Text } from "@/ui";
import { EXTERNAL, SITE } from "@/data/site";
import { VISIBLE_PROJECTS } from "@/data/projects";
import { ROLES } from "@/data/work";
import { byNewest } from "@/lib/dates";
import { LabelledRow } from "@/components/editorial/LabelledRow";
import { Statement } from "@/components/editorial/Statement";
import { PostCard } from "@/components/projects/PostCard";
import { WorkCaseCard } from "@/components/work/WorkCaseCard";

/**
 * The home page as an edited sheet: one title, then rule-separated rows each named down
 * the left edge — Introduction, Selected work, Projects, Approach, Contact — with a single statement set
 * large between them. A visitor deciding in ninety seconds can read the left column, look
 * at the pictures, and stop.
 *
 * Selected work is four cases, two from the tooling years and two from the software years,
 * so the row shows the range rather than the most recent. Every visible project is in the
 * projects grid, newest first; past six it should cut to the newest few and lean on the
 * listing.
 *
 * The copy may only say what the posts or public/resume.pdf already show: the Boeing work
 * is the résumé's, in its own terms, and changes when it does. RecAdvisor is described as deployed
 * and invite-only, and links to its write-up rather than to the app, because an outbound
 * link from here would send almost everybody to a refusal.
 */
const PROJECT_GRID = [...VISIBLE_PROJECTS].sort(byNewest);

const SELECTED_SLUGS = ["automated-sanding-fixture", "printed-tooling", "design-validation", "bom-generation"];
const SELECTED_WORK = ROLES.flatMap((role) => role.cases).filter((item) => SELECTED_SLUGS.includes(item.slug));

/** Not the headline again: the headline says what I work on, this says why both. */
const STATEMENT = ["Mechanical keeps it grounded.", "Software keeps it moving.", "The good work is in between."];

const CONTACT = [
  { to: EXTERNAL.email, label: "Email" },
  { to: EXTERNAL.linkedin, label: "LinkedIn" },
  { to: EXTERNAL.github, label: "GitHub" },
  { to: EXTERNAL.resume, label: "Résumé (PDF)" },
];

export function HomePage() {
  return (
    <Section pad="lg">
      <Stack gap={0}>
        <Stack gap={4} className="masthead">
          <Text eyebrow>Engineer &middot; {SITE.location}</Text>
          <Heading level={1} display>
            {SITE.headline}
          </Heading>
        </Stack>

        <LabelledRow label="Introduction" id="introduction">
          <Stack gap={6} className="ed-prose">
            <Text size="md">
              I&rsquo;m an engineer who likes working on mechanical systems, software systems,
              and whatever sits between them. Wherever the work lands, I do the same two
              things: build new things, and make existing processes work better.
            </Text>

            <Stack gap={2}>
              <Text eyebrow>Mechanical</Text>
              <Text tone="muted">
                I spent seven years at Boeing, starting as a tooling engineer. I designed
                production tooling in CATIA, including assembly jigs, router fixtures and
                structural weldments, a pneumatic holding fixture for 777X ceiling panels in
                an automated sanding system, and tooling printed on a large-format 3D printer.
                Outside work I keep designing in Onshape, like the camping beds below.
              </Text>
            </Stack>

            <Stack gap={2}>
              <Text eyebrow>Software</Text>
              <Text tone="muted">
                The tooling work turned into software. From 2022 to 2025 I built CAD and PLM
                automation at Boeing: tools that check CATIA models and drawings against
                release requirements, generate bills of materials automatically, and move
                engineering data into manufacturing systems. On my own I build software end
                to end, like RecAdvisor, a training advisor with its own backend, deployed
                and invite-only.
              </Text>
            </Stack>

            <Text>
              I enjoy both. Mechanical work keeps things grounded: I like being connected to
              the real world around me. But I also like keeping up with the cutting edge, and
              software is what is accelerating everything.
            </Text>
          </Stack>
          <Row gap={5} wrap>
            <Link to="/about" variant="chevron">
              More about me
            </Link>
            <Link to={EXTERNAL.resume} variant="chevron" external>
              Résumé
            </Link>
          </Row>
        </LabelledRow>

        <LabelledRow label="Selected work" id="work" wide>
          <Grid as="ul" gap={7} className="post-grid">
            {SELECTED_WORK.map((item) => (
              <Stack as="li" key={item.slug}>
                <WorkCaseCard item={item} />
              </Stack>
            ))}
          </Grid>
          <Link to="/work" variant="chevron">
            All seven years at Boeing
          </Link>
        </LabelledRow>

        <LabelledRow label="Projects" id="projects" wide>
          <Grid as="ul" gap={7} className="post-grid">
            {PROJECT_GRID.map((project) => (
              <Stack as="li" key={project.slug}>
                <PostCard project={project} />
              </Stack>
            ))}
          </Grid>
          <Link to="/projects" variant="chevron">
            All projects, with filters
          </Link>
        </LabelledRow>

        <Statement lines={STATEMENT} />

        <LabelledRow label="Approach" id="approach">
          <Stack gap={4} className="ed-prose">
            <Text tone="muted">
              Each project is written up as a dated build log, with the dates taken from the
              commit history or the photos rather than from memory, and the attempts that
              went nowhere left in. Taking them out would make the path look a lot straighter
              than it was.
            </Text>
            <Text tone="muted">
              Where a page makes a claim about the code, the build checks it. The
              disaster-response classifier on this site says it is the trained model, so
              every deploy replays 200 recorded messages against it and fails if one
              prediction disagrees.
            </Text>
          </Stack>
        </LabelledRow>

        <LabelledRow label="Contact" id="contact">
          <Text tone="muted" className="ed-prose">
            Email is the quickest way to reach me.
          </Text>
          <Row gap={5} wrap>
            {CONTACT.map((item) => (
              <Link key={item.label} to={item.to} variant="chevron" external>
                {item.label}
              </Link>
            ))}
          </Row>
        </LabelledRow>
      </Stack>
    </Section>
  );
}
