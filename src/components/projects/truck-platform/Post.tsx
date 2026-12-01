import { Stack, Text } from "@/ui";
import { PostSection } from "@/components/projects/PostSection";
import { StatusNotice } from "@/components/projects/StatusNotice";

/**
 * Draft. The one known fact is the résumé's line: an elevated truck platform system
 * designed for Trout Unlimited's beaver management field operations. What the platform
 * does in the field, whether it was built and used, and the images are mine to supply;
 * until then it stays out of the production build.
 */
export function Post() {
  return (
    <Stack gap={7}>
      <StatusNotice label="Draft.">
        Waiting on photos or Onshape screenshots, and what the crews use it for.
      </StatusNotice>

      <PostSection id="what" title="What it is">
        <Text prose>
          An elevated platform system for a truck, designed in Onshape for Trout
          Unlimited&rsquo;s beaver management field operations.
        </Text>
        <Text prose>
          [Placeholder: what the field work involves, what the platform lets a crew do that
          they could not before, and whether it has been built and used.]
        </Text>
      </PostSection>

      <PostSection id="design" title="The design">
        <Text prose>
          [Placeholder: the requirements — load, mounting, getting on and off it, packing it
          away — and how the design meets them. Images go here.]
        </Text>
      </PostSection>
    </Stack>
  );
}
