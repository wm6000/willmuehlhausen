import { Stack, Text } from "@/ui";
import { PostNotes } from "@/components/projects/PostNotes";
import { PostSection } from "@/components/projects/PostSection";
import { StatusNotice } from "@/components/projects/StatusNotice";

/**
 * Draft, written by the portfolio update run on 2026-12-15, not by me. Blog 1 says work
 * after the dev release belongs in a later post, so this is that post's skeleton. Every
 * fact in it comes from the merged pull request descriptions in the two RecAdvisor
 * repositories between 2026-12-01 and 2026-12-10 (the PR body of the update that added
 * this file maps each one). Both repositories are private, so nothing links to them.
 *
 * What is missing is the part only I can write: why I moved the planning to the model,
 * and what it has been like to use. Until that is real, the post stays a draft and out of
 * the production build.
 */

const NOTES = [
  { label: "Planning", value: "One agent run per plan, with read-only lookups and a submit tool shaped like the plan" },
  { label: "Context", value: "About 12k input tokens on a real 14-year history, down from 34k" },
  { label: "Workouts", value: "Built per day from the exercises your gear allows and your recent logs" },
  { label: "Costs", value: "Every model call recorded by job, with its tokens" },
  { label: "Status", value: "Live at recadvisor.app, invite-only" },
];

export function Post() {
  return (
    <Stack gap={7}>
      <StatusNotice label="Draft.">
        Drafted from the project&rsquo;s pull requests. The facts are from the code; the why
        and what it is like to use are still mine to write.
      </StatusNotice>

      <PostSection id="model-plans" title="The model plans, and code keeps it consistent">
        <Text prose>
          At the start of December the rules came out. Until then a single model call wrote
          the plan, and code held it to a set of checks: a range for strength sessions, a
          floor on length, trimming a day to the time it had. Now the plan is written by an
          agent. It looks up what it needs through read-only tools (the profile, activities,
          weekly totals, the calendar, notes, strength workouts, soreness, the plan itself)
          and answers through one submit tool whose schema is the plan&rsquo;s shape.
        </Text>
        <Text prose>
          Code still checks consistency. A session longer than the time the model itself
          said the day has, or one with no length, goes back to the model to fix rather
          than being trimmed. Sending the data as tables and dropping empty values cut the
          input on a real 14-year history from about 34k tokens to 12k.
        </Text>
        <Text prose>
          Before planning, a stronger model reads everything someone has recorded and
          writes what RecAdvisor understands about them, quoting their own words. Code
          checks every quote against what they actually wrote. A new Profile page shows
          that summary, and a breakdown of what the last plan read, source by source.
        </Text>
      </PostSection>

      <PostSection id="change-box" title="One change box, with the same lookups">
        <Text prose>
          The change box used to start with a separate first read that saw only the
          profile, so a question like how many miles I biked in 2019 got told it had no
          access to that. Every note now goes to a planner run with the same lookups as
          any plan: it answers from the data, changes the days the note bears on, and
          proposes settings changes that are saved only when you apply them.
        </Text>
        <Text prose>
          Routines work like days now. Asked to add exercises to an existing routine, it
          used to schedule a second routine beside the first, because a routine could only
          ever be added. Now the model reads each routine whole and gives back any it
          changes, whole, and an empty set of dates ends one.
        </Text>
      </PostSection>

      <PostSection id="workouts" title="Strength workouts built for the day">
        <Text prose>
          A planned strength day is a brief: its focus and the movements in order. The
          workout itself is written when the day is opened, from the exercises your
          equipment allows, how each one went the last four times, and anything you said
          was sore.
        </Text>
        <Text prose>
          After a set you can say how it felt (too easy, right, too hard), and the next
          workout takes it into account. An exercise you swap out can be set aside for six weeks
          rather than banned. If you list the dumbbells you own, every weight is rounded to
          ones you can actually pick up: the model is shown the list, and code does the
          rounding, because a weight nobody owns is a consistency problem, not a judgement.
        </Text>
      </PostSection>

      <PostSection id="body" title="The body map is the planner's reading">
        <Text prose>
          A trail run with no description once led to a plan saying I had reported tired
          quads. I hadn&rsquo;t: the model had judged it, and the only place to store that
          judgement was a field meant for what I said. Now every revision returns its own
          reading of each muscle (how tired, why, which sport, and when it should be fresh),
          kept apart from what I wrote, and the body map shows that reading with its
          reasons.
        </Text>
      </PostSection>

      <PostSection id="state" title="Where this leaves it">
        <Text prose>
          Still live and invite-only at recadvisor.app. Every model call is now recorded by
          job with its token counts, and dropped connections and rate limits are retried a
          couple of times before giving up.
        </Text>
        <PostNotes notes={NOTES} />
      </PostSection>
    </Stack>
  );
}
