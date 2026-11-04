import { Stack, Text } from "@/ui";

export type StatementProps = {
  /** Two to four short lines. Each is set on its own line, in the display serif. */
  lines: readonly string[];
};

/**
 * A few lines set large, between rule-separated rows — the page pausing to say what it
 * thinks before going back to evidence. Used once per page at most; a second one would
 * turn the voice from confident into loud.
 *
 * Paragraphs rather than a heading, because it is not the title of anything that follows.
 */
export function Statement({ lines }: StatementProps) {
  return (
    <Stack gap={1} className="ed-statement">
      {lines.map((line) => (
        <Text key={line} serif className="ed-statement__line">
          {line}
        </Text>
      ))}
    </Stack>
  );
}
