import { Figure, Stack, Text } from "@/ui";
import type { ProjectCover } from "@/data/projects";

export type CoverProps = {
  cover: ProjectCover;
};

/**
 * What a card leads with: a photo or screenshot cropped to the grid's ratio, or a plate —
 * short lines set in type, each a real figure. Shared by project cards and work cases, so a
 * picture and a plate sit in the same grid as equals.
 */
export function Cover({ cover }: CoverProps) {
  if (cover.kind === "image") {
    return (
      <Figure
        src={cover.src}
        alt={cover.alt}
        className={cover.focus === "top" ? "post-card__cover post-card__cover--top" : "post-card__cover"}
      />
    );
  }

  return (
    <Stack justify="end" gap={1} className="post-card__cover post-card__plate">
      {cover.lines.map((line) => (
        <Text key={line} serif className="post-card__plate-line">
          {line}
        </Text>
      ))}
    </Stack>
  );
}
