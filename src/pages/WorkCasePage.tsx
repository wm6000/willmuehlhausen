import { useParams } from "react-router";

import { Heading, Link, Row, Section, Stack, Text } from "@/ui";
import { EMPLOYER, caseBySlug, hasWriteUp } from "@/data/work";
import { PostSection } from "@/components/projects/PostSection";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { ContourField } from "@/components/editorial/ContourField";

/**
 * One case study's write-up: the problem, what I built, what changed. It exists only for
 * a case with both halves of its story; anything else is a 404, the same rule as a
 * half-added project, so a link can never land on a page of placeholders.
 */
export function WorkCasePage() {
  const { slug } = useParams();
  const found = slug === undefined ? undefined : caseBySlug(slug);

  if (found === undefined || !hasWriteUp(found.item)) {
    return <NotFoundPage />;
  }

  const { item, role } = found;

  return (
    <Stack>
      <Section pad="lg" narrow>
        <ContourField seed={item.slug} gap={5} className="post-header">
          <Link to="/work" variant="quiet" className="post-header__back">
            ← All work
          </Link>
          <Heading level={1} size={1} className="post-header__title">
            {item.title}
          </Heading>
          <Row gap={4} wrap className="post-header__facts">
            <Text inline eyebrow>
              {EMPLOYER}
            </Text>
            <Text inline eyebrow>
              {role.title}
            </Text>
            <Text inline eyebrow>
              {role.when}
            </Text>
          </Row>
        </ContourField>
      </Section>

      <Section pad="sm" narrow>
        <Stack gap={7}>
          <PostSection id="before" title="The problem">
            <Text prose>{item.before}</Text>
          </PostSection>
          <PostSection id="built" title="What I built">
            <Text prose>{item.built}</Text>
          </PostSection>
          <PostSection id="after" title="What changed">
            <Text prose>{item.after}</Text>
          </PostSection>
          <Text size="sm" tone="subtle" prose>
            This work is proprietary, so it is described in general terms, without
            screenshots, part numbers or internal names.
          </Text>
        </Stack>
      </Section>
    </Stack>
  );
}
