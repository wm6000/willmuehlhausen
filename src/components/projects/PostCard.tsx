import { Card, Heading, Stack, Text } from "@/ui";
import type { Project } from "@/data/projects";
import { yearOf } from "@/lib/dates";
import { Cover } from "@/components/editorial/Cover";

export type PostCardProps = {
  project: Project;
  /** The listing shows the blurb; the home page's grid is pictures and titles only. */
  blurb?: boolean;
  /** The heading level, so the card fits whichever outline it is placed in. */
  level?: 2 | 3;
};

/**
 * One project as the grid shows it: the cover, a mono line with what kind of thing it is
 * and when, the title, and on the listing its blurb. The image leads because a hiring
 * manager skimming a grid decides on pictures before words — the blurb is still there for
 * anyone who stops.
 *
 * The year rather than a full date: in a grid the question is "how recent", and the post
 * itself carries the day. A draft — only ever seen in the dev server — says so in the
 * same line, so a review pass can't mistake it for finished.
 */
export function PostCard({ project, blurb = false, level = 3 }: PostCardProps) {
  return (
    <Card to={`/projects/${project.slug}`} className="post-card">
      <Stack gap={4}>
        <Cover cover={project.cover} />

        <Stack gap={2}>
          <Text eyebrow>
            {project.draft === true ? "Draft · " : ""}
            {project.kind} &middot; {yearOf(project.date)}
          </Text>
          <Heading level={level} size={4}>
            {project.title}
          </Heading>
          {blurb ? (
            <Text size="sm" tone="muted">
              {project.blurb}
            </Text>
          ) : null}
        </Stack>
      </Stack>
    </Card>
  );
}
