import { Grid, Heading, Link, Row, Section, Stack, Text } from "@/ui";
import { EXTERNAL, SITE } from "@/data/site";
import { PROJECTS } from "@/data/projects";
import { byNewest } from "@/lib/dates";
import { LabelledRow } from "@/components/editorial/LabelledRow";
import { Statement } from "@/components/editorial/Statement";
import { PostCard } from "@/components/projects/PostCard";

/**
 * The home page as an edited sheet: one title, then rule-separated rows each named down
 * the left edge — Introduction, Projects, Approach, Contact — with a single statement set
 * large between them. A visitor deciding in ninety seconds can read the left column, look
 * at the pictures, and stop.
 *
 * Every project is in the grid, newest first. There are four, which fills two rows of two;
 * when there are more than six this should cut to the newest few and lean on the listing.
 *
 * The copy may only say what the posts already show. RecAdvisor is described as deployed
 * and invite-only, and links to its write-up rather than to the app, because an outbound
 * link from here would send almost everybody to a refusal.
 */
const WORK = [...PROJECTS].sort(byNewest);

const STATEMENT = ["Mechanical by training.", "Software by habit.", "Building anything between."];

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
          <Text eyebrow>{SITE.location}</Text>
          <Heading level={1} display>
            {SITE.headline}
          </Heading>
        </Stack>

        <LabelledRow label="Introduction" id="introduction">
          <Stack gap={4} className="ed-prose">
            <Text size="md">
              I&rsquo;m an engineer, mechanical by training and software by habit, and I work
              on both sides of that line.
            </Text>
            <Text tone="muted">
              On the mechanical side, that is designing and building things like the
              sleeping platforms I have taken through four versions since 2020, the latest
              modelled in Onshape with 3D-printed parts. On the software side, it is
              RecAdvisor, a training advisor with its own backend, deployed and invite-only,
              and machine-learning work like a disaster-message classifier that runs in your
              browser.
            </Text>
          </Stack>
          <Row gap={5} wrap>
            <Link to="/projects" variant="chevron">
              See the projects
            </Link>
            <Link to={EXTERNAL.resume} variant="chevron" external>
              Résumé
            </Link>
          </Row>
        </LabelledRow>

        <LabelledRow label="Projects" id="projects" wide>
          <Grid as="ul" gap={7} className="post-grid">
            {WORK.map((project) => (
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
