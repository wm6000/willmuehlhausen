import { Stack, Text } from "@/ui";
import { PostSection } from "@/components/projects/PostSection";
import { StatusNotice } from "@/components/projects/StatusNotice";

/**
 * Draft. The one known fact is the résumé's line: a first-person-view racing quadcopter,
 * bought as individual parts, then built, soldered and programmed. When, which parts, and
 * the photos are mine to supply; until then it stays out of the production build.
 */
export function Post() {
  return (
    <Stack gap={7}>
      <StatusNotice label="Draft.">
        Waiting on photos, the parts list, and when it was built.
      </StatusNotice>

      <PostSection id="what" title="What it is">
        <Text prose>
          A first-person-view racing quadcopter. I bought it as individual parts rather than
          as a kit, then built it, soldered it and programmed it.
        </Text>
        <Text prose>
          [Placeholder: when, why, and how it flew.]
        </Text>
      </PostSection>

      <PostSection id="build" title="The build">
        <Text prose>
          [Placeholder: the frame, motors, flight controller and video system, what was hard to
          solder, and what programming it involved. Photos go here.]
        </Text>
      </PostSection>
    </Stack>
  );
}
