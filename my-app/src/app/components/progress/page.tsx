import type { Metadata } from "next";
import { Progress } from "@/components/ui/feedback/Progress";
import { Category, DemoColumn, Intro, Section } from "../demo";

export const metadata: Metadata = {
  title: "Progress",
};

export default function ProgressPage() {
  return (
    <Section>
      <h2>Progress</h2>
      <Intro>
        <code>src/components/ui/feedback/Progress.tsx</code>. Thick rounded bar on the native{" "}
        <code>{"<progress>"}</code>. Each <code>variant</code> is a set: round icon (flag, ✓, ★, !), label, value chip
        ("60%" or "35 / 50" when <code>max</code> isn't 100) and a bar on a light track of the same color. Leave{" "}
        <code>value</code> out while you don't know how long it takes: the icon spins and a block slides along the bar.
      </Intro>

      <Category>Variants</Category>
      <DemoColumn>
        <Progress label="Lesson 3: Adding fractions" value={60} />
        <Progress label="Unit 1 complete" value={100} variant="success" />
        <Progress label="Daily XP goal" value={35} max={50} variant="reward" />
        <Progress label="Hearts left" value={1} max={5} variant="error" />
      </DemoColumn>

      <Category>Loading (no value)</Category>
      <DemoColumn>
        <Progress label="Uploading notes.pdf" />
      </DemoColumn>

      <Category>Options</Category>
      <DemoColumn>
        <Progress label="Questions answered" value={4} max={10} showValue={false} />
        <Progress label="Quiz progress" value={7} max={10} hideLabel />
      </DemoColumn>
      <Intro>
        <code>{"showValue={false}"}</code> hides the %. <code>hideLabel</code> hides the label on screen (screen readers
        still hear it), e.g. a bar at the top of a lesson.
      </Intro>
    </Section>
  );
}
