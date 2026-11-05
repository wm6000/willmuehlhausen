import { Card, Heading, Stack, Text } from "@/ui";
import { hasWriteUp, type WorkCase } from "@/data/work";
import { Cover } from "@/components/editorial/Cover";

export type WorkCaseCardProps = {
  item: WorkCase;
  level?: 2 | 3;
};

/**
 * One case study in a grid. A case with its whole story is a link to its write-up; one
 * without is the same card, not clickable, carrying its résumé sentence in place of a
 * page — so a reader sees the full range of the work today, and each case turns into a
 * link the moment its before-and-after is written.
 */
export function WorkCaseCard({ item, level = 3 }: WorkCaseCardProps) {
  const linked = hasWriteUp(item);
  const body = (
    <Stack gap={4}>
      <Cover cover={item.cover} />
      <Stack gap={2}>
        <Heading level={level} size={4}>
          {item.title}
        </Heading>
        <Text size="sm" tone="muted">
          {item.built}
        </Text>
      </Stack>
    </Stack>
  );

  return linked ? (
    <Card to={`/work/${item.slug}`} className="post-card work-card">
      {body}
    </Card>
  ) : (
    <Card className="post-card work-card">{body}</Card>
  );
}
