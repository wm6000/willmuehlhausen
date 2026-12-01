import { Grid, Heading, Section, Stack, Text } from "@/ui";
import { EMPLOYER, ROLES } from "@/data/work";
import { LabelledRow } from "@/components/editorial/LabelledRow";
import { WorkCaseCard } from "@/components/work/WorkCaseCard";
import { ContourField } from "@/components/editorial/ContourField";

/**
 * Professional work, separate from the projects: seven years at Boeing, one labelled row
 * per role, each with its summary and its case studies. The note under the masthead says
 * why there are no pictures — work that can't be shown is better explained once, plainly,
 * than left for a reader to wonder about.
 */
export function WorkPage() {
  return (
    <Section pad="lg">
      <Stack gap={0}>
        <ContourField seed="work" className="masthead">
          <Text eyebrow>{EMPLOYER} &middot; 2018 — 2025</Text>
          <Heading level={1} display>
            Work
          </Heading>
          <Text size="md" tone="muted" className="ed-prose">
            Seven years at {EMPLOYER}: three designing production tooling, a year rotating
            through NC programming and manufacturing engineering, and three building the
            software that automates CAD and PLM work. The work is proprietary, so it is
            described in general terms, with no screenshots, part numbers or internal names.
          </Text>
        </ContourField>

        {ROLES.map((role) => {
          const id = role.title.toLowerCase().replace(/[^a-z]+/g, "-");
          return (
            <LabelledRow key={role.title} label={role.title} id={id} wide>
              <Stack gap={3} className="ed-prose">
                <Text eyebrow>{role.when}</Text>
                <Text tone="muted">{role.summary}</Text>
              </Stack>
              {role.cases.length === 0 ? null : (
                <Grid as="ul" gap={7} className="post-grid">
                  {role.cases.map((item) => (
                    <Stack as="li" key={item.slug}>
                      <WorkCaseCard item={item} />
                    </Stack>
                  ))}
                </Grid>
              )}
            </LabelledRow>
          );
        })}
      </Stack>
    </Section>
  );
}
