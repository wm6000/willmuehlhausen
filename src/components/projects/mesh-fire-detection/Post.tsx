import { Stack, Text } from "@/ui";
import { PostNotes } from "@/components/projects/PostNotes";
import { PostSection } from "@/components/projects/PostSection";
import { StatusNotice } from "@/components/projects/StatusNotice";

/**
 * Draft. Everything describing the system comes from the project's own repositories
 * (code/mesh-fire-detection: the backend SPEC, the firmware README and its audit), and the
 * status is theirs as of October 2026. What is missing is my part of it — the project
 * started with a friend and is now a partnership, and the post must not blur whose work is
 * whose. Until that section is real, the post stays a draft and out of the production build.
 */

const NOTES = [
  { label: "Nodes", value: "RAK4631 boards on a LoRa mesh, running a fork of Meshtastic firmware" },
  { label: "Sensors", value: "Bosch BME680 environment sensor; Plantower PMSA003I particulate sensor" },
  { label: "Gateways", value: "MQTT over the internet, or a Blues Notecard over cellular" },
  { label: "Backend", value: "Node 24 and TypeScript, SQLite, on one small VPS" },
  { label: "Scale planned", value: "About 100 nodes in the first year, reporting every 15 minutes" },
];

export function Post() {
  return (
    <Stack gap={7}>
      <StatusNotice label="Draft.">
        The system is described from its own documentation; my part of it is still to be
        written.
      </StatusNotice>

      <PostSection id="what" title="What it is">
        <Text prose>
          Mesh Fire Detection is an open wildfire-detection network. Small sensor nodes measure
          the air and pass their readings across a LoRa mesh, so a node in the hills needs no
          internet connection of its own. Gateways carry those readings to a server, which
          stores them, draws the network on a public map and checks them against alert rules.
        </Text>
        <Text prose>
          A friend started it, and I joined; it is a partnership now.
        </Text>
      </PostSection>

      <PostSection id="how" title="How it fits together">
        <Text prose>
          Each sensor node is a RAK4631 board running our fork of the Meshtastic firmware, with
          a Bosch BME680 for temperature, humidity, pressure and gas, and a Plantower PMSA003I
          for particulates. Nodes report every fifteen minutes or so. Radio transmission stays
          off until a node has been provisioned onto the private channel, so a fresh node
          cannot start broadcasting by accident.
        </Text>
        <Text prose>
          A gateway hears the mesh and forwards what it hears, either over MQTT where there is
          internet, or through a Blues Notecard over cellular where there is not. The backend,
          Node and TypeScript on a single small server with SQLite, accepts data only from
          registered nodes, keeps all of it, serves the map feed to meshfiredetection.org, and
          lets members define their own alert rules.
        </Text>
      </PostSection>

      <PostSection id="mine" title="My part">
        <Text prose>
          [Placeholder: what I built or own — firmware, backend, hardware, field work — and what
          my partner leads.]
        </Text>
      </PostSection>

      <PostSection id="state" title="Where it is">
        <Text prose>
          As of October 2026, the sensor firmware builds and its host tests pass, and the
          environment sensor&rsquo;s readings are verified on real hardware. The particulate
          sensor and real cellular delivery through the Notecard gateway are implemented and
          waiting on hardware tests.
        </Text>
        <PostNotes notes={NOTES} />
      </PostSection>
    </Stack>
  );
}
