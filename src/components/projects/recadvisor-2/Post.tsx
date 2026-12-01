import { Link, Stack, Text } from "@/ui";
import { EXTERNAL } from "@/data/site";
import { PostSection } from "@/components/projects/PostSection";
import { StatusNotice } from "@/components/projects/StatusNotice";

/**
 * Blog 2: RecAdvisor after the dev release, from 22 October to 24 November 2026. Blog 1
 * ends at the dev release and says work after it belongs in a later post, so this is that
 * post rather than more chapters on the first.
 *
 * Every claim is taken from the pull requests merged to the two private repositories in
 * that stretch, and their descriptions. Both are private, so nothing links to them.
 *
 * First draft, written from the commit history. The StatusNotice says so until the prose
 * has been rewritten in my own words; remove it then.
 */

export function Post() {
  return (
    <Stack gap={7}>
      <StatusNotice label="Draft.">
        Written from the commit history so the facts are right; the prose still needs to be
        put in my own words. RecAdvisor itself is live at{" "}
        <Link to={EXTERNAL.recadvisor} external>
          recadvisor.app
        </Link>
        , invite-only.
      </StatusNotice>

      <PostSection id="production" title="Dev became production">
        <Text prose>
          On 3 November the dev deployment became the only hosted environment, at
          recadvisor.app with its API at api.recadvisor.app, deployed through a GitHub
          environment named production. RecAdvisor got a logo the same day: the nine sport
          tiles, drawn on a whole-pixel grid so the tab icon stays sharp.
        </Text>
        <Text prose>
          Then came a security and data review of production: what
          is held, where it goes, and eighteen findings ranked by what they would cost a
          user. Fifteen of them were closed by 5 November. Raw Strava payloads, which carried
          routes and start coordinates that nothing read, were dropped, and every kind of
          record now has a keep date enforced by a nightly retention pass. Anyone can download
          everything stored about them or delete their account, which disconnects Strava and
          Google first. Email addresses, phone numbers, meeting links and passcodes are
          scrubbed from everything sent to the model, home goes out no finer than a town,
          and a test fails if the account&rsquo;s identity would reach the wire. iCal feeds
          were removed, leaving Google Calendar as the only calendar.
        </Text>
      </PostSection>

      <PostSection id="strength" title="Strength sessions you can actually do">
        <Text prose>
          A strength session in the plan became a whole workout: exercises from an
          82-exercise shortlist of a catalogue seeded from free-exercise-db, in warm-up, main,
          accessory and cool-down blocks, with every set spelled out. A workout page lets you
          do it set by set, with supersets, reordering and a how-to video where the catalogue
          has one. Saving it attaches to a strength activity Strava already has for that time,
          or creates one, and never stores the session twice.
        </Text>
        <Text prose>
          The planner sets weights from what was actually lifted: the last three times each
          exercise was done, a little more when every set went as planned, the same when it
          was a grind, and no weight at all rather than a guess when there is no history. A
          workout can also be made on the spot, from a length, a focus, an effort and the
          equipment you have.
        </Text>
        <Text prose>
          Today gained a body map, coloured by the sport that worked each muscle. Behind it is
          a soreness estimate from the last four days — logged sets, every other activity
          through what its sport works, and anything you said was sore — which the planner
          reads too.
        </Text>
      </PostSection>

      <PostSection id="reading" title="The model reads, and the plan keeps up">
        <Text prose>
          The calendar used to be summed into busy minutes before the model saw it, and that
          number was a hard limit, so a trip entered loosely could leave a day with no time and
          the hike planned there got trimmed. Now the model gets each event whole and says how
          it read the day, and the guardrails hold sessions to that reading. Something you
          tell the change box about your life can be saved to your profile, so it outlasts
          the ninety days the model otherwise sees; from 16 November a request about training
          in general, like stepping it up, holds on every later plan until a newer one says
          otherwise.
        </Text>
        <Text prose>
          A revision used to start five minutes after news arrived. It starts straight away
          now, and usage is limited over an hour instead of per edit, so nothing is dropped.
          On 6 November the rules planner that ran only when the model failed came out
          altogether: the model writes every day, the guardrails check it, and a failed
          rebuild leaves the plan you have as it was.
        </Text>
        <Text prose>
          In mid-November plans started being sized from measured fitness. The whole Strava
          history is kept as rows of numbers, never activity names, and the model sees a
          fitness block built from every activity on record, with a job that measures plans
          against made-up athletes on the real model. The same week a plan was held to the
          sports you rank, and a strength workout was made to fill its length with real work.
        </Text>
      </PostSection>

      <PostSection id="keeping-it-honest" title="Rules that check themselves">
        <Text prose>
          In late November both repositories got their rules written down with what
          enforces each. The backend has one check script that runs lint, formatting, strict
          types, import layers and tests, the same in CI and before every deploy, and import
          rules that had been configured but never run now hold, as four enforced contracts. The
          client&rsquo;s structure check gained three more rules. Every deploy now publishes a
          versioned GitHub release, and local development runs the same model as production.
        </Text>
      </PostSection>
    </Stack>
  );
}
