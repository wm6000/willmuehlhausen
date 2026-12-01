import { Stack, Text } from "@/ui";
import { PostSection } from "@/components/projects/PostSection";
import { StatusNotice } from "@/components/projects/StatusNotice";

/**
 * Draft. The one known fact is the résumé's line: a foldable hardshell rooftop tent,
 * designed in Onshape, with hinge mechanisms and foam-panel fiberglass construction for
 * stiffness. Whether it was built, when, and what it looks like are mine to supply; until
 * then it stays out of the production build.
 */
export function Post() {
  return (
    <Stack gap={7}>
      <StatusNotice label="Draft.">
        Waiting on Onshape screenshots or photos, and the story behind the design.
      </StatusNotice>

      <PostSection id="what" title="What it is">
        <Text prose>
          A foldable hardshell rooftop tent, designed in Onshape. The shell uses foam-panel
          fiberglass construction for stiffness, and hinge mechanisms let it fold.
        </Text>
        <Text prose>
          [Placeholder: why build one rather than buy one, which vehicle it is for, and whether
          it has been built.]
        </Text>
      </PostSection>

      <PostSection id="design" title="The design">
        <Text prose>
          [Placeholder: the hinge mechanism, the panel layup, and the problems the design had
          to solve. Onshape screenshots go here.]
        </Text>
      </PostSection>
    </Stack>
  );
}
