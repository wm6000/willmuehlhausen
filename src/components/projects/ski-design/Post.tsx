import { Figure, Stack, Text } from "@/ui";
import { PostNotes } from "@/components/projects/PostNotes";
import { PostSection } from "@/components/projects/PostSection";
import { StatusNotice } from "@/components/projects/StatusNotice";

/**
 * Draft. The project is a question — can one person design a physical product end to end
 * with an LLM, and which software makes that possible — and the ski is the test case. The
 * dates and findings come from the code/ski repository: its commit history, docs/ and
 * spikes/FINDINGS.md. The Low Tide 92 numbers are its designs/low_tide_92_181/design.yaml,
 * and the two drawings are generated from that file.
 *
 * Two rules bind here. The commercial ski the work was checked against is a reference
 * example, never named on this site. And the section on what the LLM did well and badly is
 * mine to write — until it is, the post stays a draft.
 */

const NOTES = [
  { label: "Design", value: "Low Tide 92, 181 cm: a twin tip for firm, thin-cover days" },
  { label: "Footprint", value: "124 / 92 / 120 mm, tip / waist / tail" },
  { label: "Sidecut", value: "16.0 m fore, 17.8 m aft, fitted to a 14.3 / 16.0 / 17.5 m multi-radius" },
  { label: "Profile", value: "1,180 mm running surface, 6 mm camber, 64 mm tip and 60 mm tail rise" },
  { label: "CAD tried", value: "Onshape FeatureScript; OpenCascade through text-to-cad; Zoo; SolidCraft" },
  { label: "Status", value: "Designed and drawn. Nothing pressed yet." },
];

export function Post() {
  return (
    <Stack gap={7}>
      <StatusNotice label="Early.">
        This is the design half: nothing has been pressed yet, and what I learned about working
        with the LLM is still to be written.
      </StatusNotice>

      <PostSection id="question" title="The question">
        <Text prose>
          Can one person design a physical product from start to finish, from the first sketch to
          the files a factory needs, with an LLM doing much of the work? And which software makes
          that possible? Code is the easy case for an LLM. Hardware is mostly geometry, materials
          and tolerances, and a CAD model that looks right can be wrong in ways that don&rsquo;t
          show up on screen.
        </Text>
        <Text prose>
          A ski is a good test case. Its shape is a handful of curves, but it is built from thin
          layers that have to fit together exactly, it bends in ways you can calculate, and I
          ski, so I can judge whether the answer is any good.
        </Text>
      </PostSection>

      <PostSection id="log" title="Finding the software">
        <Stack gap={2}>
          <Text eyebrow>30 September 2026 &middot; Onshape</Text>
          <Text prose>
            The first version was a ski written down as a model file: shape, profile and layup
            for one reference size, graded across a whole run of lengths. A flex analysis in
            Python calculated each size&rsquo;s bending stiffness, deflection and ply stress, and
            a generated FeatureScript catalogue built every size in Onshape, with an Onshape MCP
            server giving the LLM access to the model.
          </Text>
        </Stack>

        <Stack gap={2}>
          <Text eyebrow>7 November 2026 &middot; Starting again</Text>
          <Text prose>
            It worked, but it was the wrong shape of tool. Designers draw a ski in a set order:
            the footprint, then the side profile, then the flex. They don&rsquo;t type it in as a
            list of numbers. So I planned a sketch-driven tool instead, and started testing
            whether OpenCascade, driven through text-to-cad, could build a layered ski at all.
          </Text>
        </Stack>

        <Stack gap={2}>
          <Text eyebrow>9 November 2026 &middot; Splines lie, arcs don&rsquo;t</Text>
          <Text prose>
            The first test failed in the worst way: quietly. Built from splines, a thin steel
            edge ring came out empty, or the cut was skipped without an error. A closed spline
            outline gave a solid 15% off in volume that still reported itself as valid. Rebuilt
            from true arcs, which is how designers draw sidecuts anyway, all 24 edge-ring test
            cases came out right, with exact volume. A seven-layer layup wrapped onto the base
            surface then built with no gaps or overlaps between layers. I checked Zoo alongside
            it as a second kernel.
          </Text>
        </Stack>

        <Stack gap={2}>
          <Text eyebrow>16 November 2026 &middot; Sketches</Text>
          <Text prose>
            A sketch solver, one design file as the single source of truth for every view, an
            interactive sketch editor, and dimensioned drawings generated from the same file.
          </Text>
        </Stack>

        <Stack gap={2}>
          <Text eyebrow>November 2026 &middot; SolidCraft</Text>
          <Text prose>
            So far, SolidCraft is the software that does what this needs. The first ski of my
            own, the Low Tide 92, is modelled there, and the design file is matched to it.
          </Text>
          <Text prose>
            [Placeholder: why SolidCraft, in my words: what it does that the others didn&rsquo;t.]
          </Text>
        </Stack>
      </PostSection>

      <PostSection id="low-tide" title="Low Tide 92">
        <Text prose>
          A twin tip for firm, thin-cover days. A long camber and a tight radius underfoot let it
          hold an edge on groomers, and low-taper, nearly symmetric tips let it pivot easily and
          ski switch.
        </Text>
        <Figure
          src="/ski-design/low-tide-92-footprint.svg"
          alt="A dimensioned drawing of the Low Tide 92 footprint: the ski's outline seen from above, with the tip, waist and tail widths and the sidecut radii marked"
          caption="The footprint, generated from the design file."
        />
        <Figure
          src="/ski-design/low-tide-92-rocker.svg"
          alt="A dimensioned drawing of the Low Tide 92 side profile: camber underfoot and the tip and tail rising at either end"
          caption="The side profile, from the same file."
        />
        <PostNotes notes={NOTES} />
      </PostSection>

      <PostSection id="llm" title="What the LLM is good at, and where it falls down">
        <Text prose>[Placeholder: in my words.]</Text>
      </PostSection>
    </Stack>
  );
}
