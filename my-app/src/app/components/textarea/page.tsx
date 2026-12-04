import type { Metadata } from "next";
import { Textarea } from "@/components/ui/forms/Textarea";
import { Category, Demo, DemoGrid, Intro, Section } from "../demo";

export const metadata: Metadata = {
  title: "Textarea",
};

export default function TextareaPage() {
  return (
    <Section>
      <h2>Textarea</h2>
      <Intro>
        <code>src/components/ui/forms/Textarea.tsx</code>. Same look and props as Input, for longer text. Users can drag
        it taller.
      </Intro>

      <Category>Basic</Category>
      <DemoGrid>
        <Demo>
          <Textarea label="Your answer" placeholder="Explain in your own words…" />
          <figcaption>
            <code>{'label="…"'}</code> · starts 120px tall
          </figcaption>
        </Demo>
        <Demo>
          <Textarea label="Lesson description" hint="2–3 sentences. Students see this first." rows={6} />
          <figcaption>
            <code>{"rows={6}"}</code> + <code>{'hint="…"'}</code>
          </figcaption>
        </Demo>
      </DemoGrid>

      <Category>States</Category>
      <DemoGrid>
        <Demo>
          <Textarea label="Feedback" defaultValue="ok" error="Write at least 20 characters." />
          <figcaption>
            <code>{'error="…"'}</code>
          </figcaption>
        </Demo>
        <Demo>
          <Textarea label="Teacher's note" defaultValue="Great work this week!" disabled />
          <figcaption>
            <code>disabled</code>
          </figcaption>
        </Demo>
      </DemoGrid>
    </Section>
  );
}
