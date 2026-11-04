import type { ReactNode } from "react";

import { Grid, Heading, Stack } from "@/ui";

export type LabelledRowProps = {
  /** The row's name, set small in the left column. It is the section's heading. */
  label: string;
  id: string;
  /** The content takes the full width under the label instead of the right two-thirds. */
  wide?: boolean;
  children: ReactNode;
};

/**
 * The unit the editorial pages are built from: a hairline across the column, the row's
 * name on the left, its content on the right. Read down the left edge and you have the
 * page's table of contents; that is the whole idea, borrowed from how a printed portfolio
 * or a drawing's title block organises itself.
 *
 * The label is a real h2 rather than decoration, so the outline a screen reader announces
 * is the same list a sighted reader skims. On a phone the two columns stack.
 */
export function LabelledRow({ label, id, wide = false, children }: LabelledRowProps) {
  return (
    <Grid as="section" gap={5} labelledBy={id} className={wide ? "ed-row ed-row--wide" : "ed-row"}>
      <Heading level={2} id={id} className="ed-row__label">
        {label}
      </Heading>
      <Stack gap={5} className="ed-row__body">
        {children}
      </Stack>
    </Grid>
  );
}
