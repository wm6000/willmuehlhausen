import { Link, Row, Stack, Text } from "@/ui";
import { COLOPHON, EXTERNAL, SITE } from "@/data/site";

/**
 * `external` on the résumé too: it is a file in public/, not a route, so router
 * navigation would try to match it and land on the not-found page.
 *
 * One line rather than three columns. The site has two routes, both in the header, so a
 * "Site" column only repeated it; what the footer owes a reader who reached the bottom is
 * who this is and how to reach them.
 */
const ELSEWHERE = [
  { to: EXTERNAL.linkedin, label: "LinkedIn" },
  { to: EXTERNAL.github, label: "GitHub" },
  { to: EXTERNAL.resume, label: "Resume" },
  { to: EXTERNAL.githubRepo, label: "Source" },
];

export function SiteFooter() {
  return (
    <Stack as="footer" className="footer">
      <Stack gap={6} className="footer__inner">
        <Row gap={5} wrap justify="between" align="baseline">
          <Stack gap={1}>
            <Text serif size="lg">
              {SITE.name}
            </Text>
            <Text size="sm" tone="muted">
              {SITE.tagline}
            </Text>
          </Stack>

          <Row gap={5} wrap as="ul" className="footer__links">
            {/* The address itself, as text to copy, ahead of the links. */}
            <Stack as="li">
              <Text size="sm">{EXTERNAL.email}</Text>
            </Stack>
            {ELSEWHERE.map((item) => (
              <Stack as="li" key={item.label}>
                <Link to={item.to} variant="quiet" external>
                  {item.label}
                </Link>
              </Stack>
            ))}
          </Row>
        </Row>

        <Row gap={3} wrap className="footer__bottom">
          <Text inline eyebrow>
            {`© ${new Date().getFullYear()} ${SITE.name}`}
          </Text>
          <Text inline eyebrow>
            {SITE.location}
          </Text>
          <Text inline eyebrow>
            {COLOPHON}
          </Text>
        </Row>
      </Stack>
    </Stack>
  );
}
