import { MapSheet, Button, Figure, Heading, Link, Row, Stack, Text } from "@/ui";
import type { MapSheetProps } from "@/ui";
import { isVisible } from "@/data/projects";
import type { Project } from "@/data/projects";
import type { Role } from "@/data/work";
import type { PersonalSpot } from "@/data/personal";
import type { InfoSheet } from "@/data/info";
import { EMPLOYER } from "@/data/work";
import { yearOf } from "@/lib/dates";
import { Cover } from "@/components/editorial/Cover";

/**
 * What a pin on the map opens: a sheet of paper over the map, beside it on a wide screen
 * and rising from the bottom on a phone, so the reader meets the work without leaving the
 * mountains. It says enough to decide (title, a few facts, the cover, the summary) and
 * links on to the full write-up. The idea is Lewa House's wildlife map's; see "The map"
 * in docs/spec.md.
 */

export type PanelItem =
  | { kind: "project"; project: Project }
  | { kind: "role"; role: Role; anchor: string }
  | { kind: "personal"; spot: PersonalSpot }
  | { kind: "info"; sheet: InfoSheet };

export type MapPanelProps = {
  item: PanelItem;
  onClose: () => void;
  onCover?: MapSheetProps["onCover"];
};

type Fact = { label: string; value: string };

function Facts({ facts }: { facts: readonly Fact[] }) {
  return (
    <Row gap={6} wrap className="map-panel__facts">
      {facts.map((f) => (
        <Stack key={f.label} gap={0}>
          <Text size="xs" tone="subtle" className="map-panel__fact-label">
            {f.label}
          </Text>
          <Text size="sm">{f.value}</Text>
        </Stack>
      ))}
    </Row>
  );
}

export function MapPanel({ item, onClose, onCover }: MapPanelProps) {
  return (
    <MapSheet onCover={onCover}>
      <Stack gap={5} className="map-panel__body">
        <Button variant="ghost" onClick={onClose} className="map-panel__back">
          ← Back to map
        </Button>
        {item.kind === "project" ? (
          <ProjectSheet project={item.project} />
        ) : item.kind === "role" ? (
          <RoleSheet role={item.role} anchor={item.anchor} />
        ) : item.kind === "personal" ? (
          <PersonalSheet spot={item.spot} />
        ) : (
          <InfoSheetBody sheet={item.sheet} />
        )}
      </Stack>
    </MapSheet>
  );
}

function ProjectSheet({ project }: { project: Project }) {
  const facts: Fact[] = [
    { label: "Kind", value: project.kind },
    { label: "Year", value: yearOf(project.date) },
  ];
  // One status: a live site says so (its post may still be a draft); otherwise a draft does.
  if (project.site !== undefined) facts.push({ label: "Status", value: project.site.note ?? "Live" });
  else if (project.draft === true) facts.push({ label: "Status", value: "Draft" });
  return (
    <>
      <Heading level={2} className="map-panel__title">
        {project.title}
      </Heading>
      <Facts facts={facts} />
      <Cover cover={project.cover} />
      <Text>{project.blurb}</Text>
      <Row gap={5} wrap>
        {isVisible(project) ? (
          <Link to={`/projects/${project.slug}`} variant="chevron">
            Read the write-up
          </Link>
        ) : null}
        {project.site === undefined ? null : (
          <Link to={project.site.url} variant="chevron" external>
            {new URL(project.site.url).host} ↗
          </Link>
        )}
      </Row>
    </>
  );
}

function InfoSheetBody({ sheet }: { sheet: InfoSheet }) {
  return (
    <>
      <Heading level={2} className="map-panel__title">
        {sheet.title}
      </Heading>
      {sheet.facts.length === 0 ? null : <Facts facts={sheet.facts} />}
      <Text>{sheet.summary}</Text>
      <Row gap={5} wrap>
        {sheet.links.map((l) => (
          <Link key={l.label} to={l.to} variant="chevron" external={l.external === true}>
            {l.label}
          </Link>
        ))}
      </Row>
    </>
  );
}

function PersonalSheet({ spot }: { spot: PersonalSpot }) {
  return (
    <>
      <Heading level={2} className="map-panel__title">
        {spot.title}
      </Heading>
      <Facts facts={[{ label: "Place", value: spot.place }]} />
      {spot.photo === undefined ? null : <Figure eager src={spot.photo.src} alt={spot.photo.alt} />}
      <Text>{spot.note}</Text>
      <Link to="/about#outside" variant="chevron">
        More about me
      </Link>
    </>
  );
}

function RoleSheet({ role, anchor }: { role: Role; anchor: string }) {
  return (
    <>
      <Heading level={2} className="map-panel__title">
        {role.title}
      </Heading>
      <Facts
        facts={[
          { label: "Years", value: role.when },
          { label: "At", value: EMPLOYER },
        ]}
      />
      <Text>{role.summary}</Text>
      {role.cases.length === 0 ? null : (
        <Stack gap={2}>
          <Text size="xs" tone="subtle" className="map-panel__fact-label">
            Case studies
          </Text>
          <Stack as="ul" gap={1} className="map-panel__cases">
            {role.cases.map((c) => (
              <Text key={c.slug} size="sm" className="map-panel__case">
                {c.title}
              </Text>
            ))}
          </Stack>
        </Stack>
      )}
      <Link to={`/work#${anchor}`} variant="chevron">
        On the Work page
      </Link>
    </>
  );
}
