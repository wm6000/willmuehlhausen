import { Grid, Heading, Link, Row, Section, Stack, Text } from "@/ui";
import { EXTERNAL, SITE } from "@/data/site";
import { LabelledRow } from "@/components/editorial/LabelledRow";
import { PostNotes } from "@/components/projects/PostNotes";

/**
 * The person behind the work: background, the career path in order, skills, and what I do
 * outside it. Built from the same labelled rows as the home page.
 *
 * Every fact here comes from public/resume.pdf, or from work this site itself shows (the
 * TypeScript and React of this site, RecAdvisor's Python backend). When the résumé
 * changes, this page changes with it.
 */

const CAREER = [
  { when: "2016 — 2017", what: "Mechanical engineering intern, Electroimpact", detail: "Two summers on tooling for the 777X wing, in SolidWorks and CATIA." },
  { when: "2017", what: "B.S. Mechanical Engineering, Washington State University", detail: "Graduated in December, and passed the FE exam." },
  { when: "2018", what: "Tooling engineer, Boeing", detail: "Production tooling for airplane interiors. Promoted in 2019." },
  { when: "2021", what: "Engineering rotation, Boeing", detail: "NC programming, then manufacturing engineering with Python and VBA tools." },
  { when: "2022 — 2025", what: "CAD and PLM software developer, Boeing", detail: "Automation across CATIA and ENOVIA, data pipelines and system integration." },
  { when: "2023", what: "Data Science Nanodegree, Udacity", detail: "Completed in June." },
];

const SKILLS = [
  { label: "CAD and design", value: "CATIA V5 (expert, including KBE), ENOVIA, SolidWorks, Onshape, Fusion 360, GD&T to ASME Y14.5" },
  { label: "Engineering software", value: "VB.NET, C#, VBA and Python for CAD and PLM automation, validation and BOM tools" },
  { label: "Data", value: "SQL Server, SSIS and ETL pipelines, PostgreSQL, Power BI, scikit-learn" },
  { label: "Web and platform", value: "TypeScript and React, Python and FastAPI, Azure DevOps, GitHub Actions" },
];

export function AboutPage() {
  return (
    <Section pad="lg">
      <Stack gap={0}>
        <Stack gap={4} className="masthead">
          <Text eyebrow>{SITE.location}</Text>
          <Heading level={1} display>
            About
          </Heading>
        </Stack>

        <LabelledRow label="Background" id="background">
          <Stack gap={4} className="ed-prose">
            <Text size="md">
              I trained as a mechanical engineer, spent seven years at Boeing going from
              designing production tooling to writing the software that automates engineering
              work, and build across both on my own projects.
            </Text>
            <Text tone="muted">
              The thread through all of it is the same: I like finding the part of a process
              that is slow, manual or error-prone, and building the thing, physical or
              software, that fixes it.
            </Text>
          </Stack>
        </LabelledRow>

        <LabelledRow label="Career" id="career">
          <Stack as="ul" gap={0} className="career">
            {CAREER.map((step) => (
              <Stack as="li" key={`${step.when} ${step.what}`}>
                <Grid gap={4} className="career__row">
                  <Text eyebrow className="career__when">
                    {step.when}
                  </Text>
                  <Stack gap={1}>
                    <Text weight="medium">{step.what}</Text>
                    <Text size="sm" tone="muted">
                      {step.detail}
                    </Text>
                  </Stack>
                </Grid>
              </Stack>
            ))}
          </Stack>
        </LabelledRow>

        <LabelledRow label="Skills" id="skills">
          <PostNotes notes={SKILLS} />
        </LabelledRow>

        <LabelledRow label="Outside work" id="outside">
          <Stack gap={4} className="ed-prose">
            <Text tone="muted">
              Most of my time outside work is spent in the mountains: mountaineering, ski
              touring and backpacking. I have raced bikes competitively too, cross-country
              mountain bike, road and cyclocross, and on the track at the Jerry Baker Memorial
              Velodrome.
            </Text>
            <Text tone="muted">
              I have also worked as a research technician on the Sierra Nevada red fox,
              deploying non-invasive surveys in the Oregon Cascades, camera traps and scat
              collection, for fox occupancy modelling.
            </Text>
          </Stack>
        </LabelledRow>

        <LabelledRow label="Contact" id="contact">
          <Row gap={5} wrap>
            <Link to={EXTERNAL.email} variant="chevron" external>
              Email
            </Link>
            <Link to={EXTERNAL.linkedin} variant="chevron" external>
              LinkedIn
            </Link>
            <Link to={EXTERNAL.github} variant="chevron" external>
              GitHub
            </Link>
            <Link to={EXTERNAL.resume} variant="chevron" external>
              Résumé (PDF)
            </Link>
          </Row>
        </LabelledRow>
      </Stack>
    </Section>
  );
}
