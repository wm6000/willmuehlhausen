import { Link, Stack, Text } from "@/ui";
import { EXTERNAL } from "@/data/site";
import { PostNotes } from "@/components/projects/PostNotes";
import { PostSection } from "@/components/projects/PostSection";
import { StatusNotice } from "@/components/projects/StatusNotice";

/**
 * Mesh Fire Detection: an open wildfire-sensor mesh, built with a collaborator in the
 * mesh-fire-detection GitHub organisation. Every claim here is taken from that
 * organisation's commit history and docs, and only my own commits are described as mine:
 * the firmware, the blog and most of the website's original pages are my collaborator's
 * work, so they are named as the project's, not mine.
 *
 * The repositories are public, so unlike RecAdvisor this post can link to them.
 *
 * First draft, written from the commit log. The StatusNotice says so until the prose has
 * been rewritten in my own words; remove it then.
 */

const NOTES = [
  { label: "Radio", value: "LoRa 915 MHz on Meshtastic, RAK4631 nodes" },
  { label: "Backend", value: "Node 24, TypeScript, Hono, Better Auth, SQLite with Litestream" },
  { label: "Ingest", value: "MQTT through Mosquitto, and Blues Notecard cellular through Notehub" },
  { label: "Website", value: "React 19, TypeScript, Vite, MapLibre" },
  { label: "Runs on", value: "A small VPS behind Cloudflare and Caddy; GitHub Pages for the site" },
  { label: "My part", value: "The backend, and the website's accounts and node pages" },
  { label: "Status", value: "Experimental and non-commercial; not an emergency service" },
];

export function Post() {
  return (
    <Stack gap={7}>
      <StatusNotice label="Draft.">
        Written from the commit history so the facts are right; the prose still needs to be
        put in my own words.
      </StatusNotice>

      <PostSection id="what" title="What it is">
        <Text prose>
          Mesh Fire Detection is an open-source, non-commercial research network for early
          wildfire detection in Washington. The idea is that coverage, not the detection
          algorithm, is what limits wildfire detection today: a camera tower costs tens of
          thousands of dollars, so the places that most need watching — roadless ridges — mostly
          are not. A node here is low-cost parts on a solar panel, talking LoRa over a
          Meshtastic mesh, and a branch of them reaches the internet through a single cellular
          gateway.
        </Text>
        <Text prose>
          It is deliberately careful about what it claims. It does not call 911, it does not
          print a detection-time figure it cannot back, and whether nodes at this cost detect
          anything useful is still an open question. A person looks at the reading and decides.
        </Text>
      </PostSection>

      <PostSection id="backend" title="The backend">
        <Text prose>
          I built the backend, starting in September: one Node process that takes packets off
          the mesh, stores them in SQLite, serves the network map and evaluates alert rules.
          Packets arrive two ways — from Wi-Fi gateways over MQTT, and from cellular gateways
          through Blues Notehub — and both go through the same ingest, with duplicates across
          the two paths reconciled rather than counted twice.
        </Text>
        <Text prose>
          Most of October and November went into making a node&rsquo;s state trustworthy.
          Readings are timed by when a gateway heard them rather than by the sensor&rsquo;s own
          clock, since a node without GPS often has none. Each node has its own late and
          offline thresholds, worked out from how often it is configured to report, how often
          it actually does, and its gateway&rsquo;s usual delay. Status means connection only,
          so a low battery no longer makes a healthy node look late.
        </Text>
        <Text prose>
          Around that: membership by invitation, sign-in with an emailed code or Google,
          account deletion, an event log of system health for admins and alerting, and
          releases that deploy only when published, with a copy of the database taken before
          every migration.
        </Text>
      </PostSection>

      <PostSection id="web" title="On the website">
        <Text prose>
          On the website I added the accounts and the node pages: a list of the network&rsquo;s
          nodes and a page for each one showing what it does, how it connects, its path to the
          server and the nodes around it, battery and voltage history with a drain rate, and
          when it is expected to report next. Those pages stay current without a reload, and
          ages count from the server&rsquo;s clock so a visitor&rsquo;s wrong clock cannot make
          a node look stale.
        </Text>
      </PostSection>

      <PostSection id="now" title="Where it is now">
        <Text prose>
          The backend is at release 0.5.1 and the website at 0.7.0. The hardware side — a
          bench test of the cellular gateway and a node enclosure — is next. The code is
          public on{" "}
          <Link to={EXTERNAL.meshFireDetectionGithub} external>
            GitHub
          </Link>
          , and the project&rsquo;s own site is{" "}
          <Link to={EXTERNAL.meshFireDetection} external>
            meshfiredetection.org
          </Link>
          .
        </Text>
        <PostNotes notes={NOTES} />
      </PostSection>
    </Stack>
  );
}
