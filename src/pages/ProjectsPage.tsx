import { useMemo, useState } from "react";

import { Button, Grid, Heading, Row, Section, Stack, Text } from "@/ui";
import { TAG_LABELS, VISIBLE_PROJECTS, type ProjectTag } from "@/data/projects";
import { byNewest } from "@/lib/dates";
import { PostCard } from "@/components/projects/PostCard";
import { ContourField } from "@/components/editorial/ContourField";

/** Only tags that something actually carries, so the filter can never come up empty. */
const USED_TAGS = [...new Set(VISIBLE_PROJECTS.flatMap((project) => project.tags))];

/**
 * The listing: the masthead, a line of text filters, and the grid with blurbs. The filters
 * are set as words with an underline for the active one rather than as buttons, since a
 * row of eight filled pills was the loudest thing on the old page and the least important.
 * They are still buttons underneath, with aria-pressed, because that is what they do.
 */
export function ProjectsPage() {
  const [tag, setTag] = useState<ProjectTag | null>(null);

  const shown = useMemo(() => {
    const filtered =
      tag === null ? VISIBLE_PROJECTS : VISIBLE_PROJECTS.filter((project) => project.tags.includes(tag));
    return [...filtered].sort(byNewest);
  }, [tag]);

  return (
    <Section pad="lg">
      <Stack gap={7}>
        <ContourField seed="projects" className="masthead">
          <Heading level={1} display>
            Projects
          </Heading>
          <Text size="md" tone="muted" className="ed-prose">
            The things I build on my own time: mechanical builds, software and data work,
            each written up as a build log. My professional work is under Work.
          </Text>
        </ContourField>

        <Row gap={1} wrap as="nav" ariaLabel="Filter projects by tag" className="filter">
          <Button
            variant="ghost"
            ariaPressed={tag === null}
            onClick={() => setTag(null)}
            className="filter__item"
          >
            Everything
          </Button>
          {USED_TAGS.map((value) => (
            <Button
              key={value}
              variant="ghost"
              ariaPressed={tag === value}
              onClick={() => setTag(value)}
              className="filter__item"
            >
              {TAG_LABELS[value]}
            </Button>
          ))}
        </Row>

        <Grid as="ul" gap={7} className="post-grid">
          {shown.map((project) => (
            <Stack as="li" key={project.slug}>
              <PostCard project={project} level={2} blurb />
            </Stack>
          ))}
        </Grid>
      </Stack>
    </Section>
  );
}
