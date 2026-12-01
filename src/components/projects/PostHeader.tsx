import { Heading, Link, Row, Stack, Text } from "@/ui";
import { TAG_LABELS, type Project } from "@/data/projects";
import { formatDate } from "@/lib/dates";
import { ContourField } from "@/components/editorial/ContourField";

export type PostHeaderProps = {
  project: Project;
};

/**
 * The masthead every post shares, so only the body below it has to be bespoke: the way
 * back, the title set large, the blurb as a standfirst, and a mono line of facts — kind,
 * dates, tags — closed off by a rule, the way a printed feature separates its furniture
 * from its text.
 */
export function PostHeader({ project }: PostHeaderProps) {
  const dates =
    project.updated === undefined
      ? formatDate(project.date)
      : `${formatDate(project.date)} · updated ${formatDate(project.updated)}`;

  return (
    <ContourField seed={project.slug} gap={5} className="post-header">
      <Link to="/projects" variant="quiet" className="post-header__back">
        ← All projects
      </Link>

      <Stack gap={4}>
        <Heading level={1} size={1} className="post-header__title">
          {project.title}
        </Heading>
        <Text size="lg" tone="muted" serif balance className="post-header__standfirst">
          {project.blurb}
        </Text>
      </Stack>

      <Row gap={4} wrap className="post-header__facts">
        <Text inline eyebrow>
          {project.kind}
        </Text>
        <Text inline eyebrow>
          {dates}
        </Text>
        <Text inline eyebrow>
          {project.tags.map((tag) => TAG_LABELS[tag]).join(" / ")}
        </Text>
      </Row>
    </ContourField>
  );
}
