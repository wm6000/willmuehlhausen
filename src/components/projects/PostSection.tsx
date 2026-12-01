import type { ReactNode } from "react";

import { Heading, Stack } from "@/ui";

export type PostSectionProps = {
  title: string;
  id: string;
  children: ReactNode;
};

/**
 * A titled run of a post. Shared so every post's headings sit on the same rhythm: a
 * hairline, then the serif heading, the same rule-and-label move the home page is built
 * from, so a post reads as a page of the same site rather than an embedded document.
 */
export function PostSection({ title, id, children }: PostSectionProps) {
  return (
    <Stack gap={5} className="post-section">
      <Heading level={2} size={2} id={id}>
        {title}
      </Heading>
      {children}
    </Stack>
  );
}
