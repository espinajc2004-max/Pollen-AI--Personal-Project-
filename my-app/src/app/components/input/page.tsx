import type { Metadata } from "next";
import { Input } from "@/components/ui/forms/Input";
import { Category, Demo, DemoGrid, Intro, Section } from "../demo";

export const metadata: Metadata = {
  title: "Input",
};

export default function InputPage() {
  return (
    <Section>
      <h2>Input</h2>
      <Intro>
        <code>src/components/ui/forms/Input.tsx</code>. Like every form control it takes <code>label</code>,{" "}
        <code>hint</code> and <code>error</code> (from <code>Field.tsx</code>); errors show under the field, not in a
        toast.
      </Intro>

      <Category>Basic</Category>
      <DemoGrid>
        <Demo>
          <Input label="Full name" placeholder="Juan Dela Cruz" />
          <figcaption>
            <code>{'label="Full name"'}</code>
          </figcaption>
        </Demo>
        <Demo>
          <Input label="School" hint="As written on your school ID." />
          <figcaption>
            <code>{'hint="…"'}</code> · Extra help under the field
          </figcaption>
        </Demo>
      </DemoGrid>

      <Category>States</Category>
      <DemoGrid>
        <Demo>
          <Input label="Email" type="email" defaultValue="juan@" error="Enter a full email, like juan@school.edu." />
          <figcaption>
            <code>{'error="…"'}</code> · Pink border + message, read by screen readers
          </figcaption>
        </Demo>
        <Demo>
          <Input label="Student ID" defaultValue="2026-00123" disabled />
          <figcaption>
            <code>disabled</code> · Can't be edited
          </figcaption>
        </Demo>
      </DemoGrid>

      <Category>Types</Category>
      <Intro>Any normal input type works; the browser gives the right keyboard and checks.</Intro>
      <DemoGrid>
        <Demo>
          <Input label="Password" type="password" autoComplete="new-password" />
          <figcaption>
            <code>{'type="password"'}</code>
          </figcaption>
        </Demo>
        <Demo>
          <Input label="Search lessons" type="search" placeholder="e.g. fractions" />
          <figcaption>
            <code>{'type="search"'}</code>
          </figcaption>
        </Demo>
      </DemoGrid>

      <Category>Limits</Category>
      <Intro>
        Every text field stops at 255 characters unless you pass <code>maxLength</code>. Number fields take up to 15
        characters and 2 decimals (no <code>e</code> or <code>+</code>); set <code>decimals</code> to change that. The
        server still checks every value.
      </Intro>
      <DemoGrid>
        <Demo>
          <Input label="Grade" type="number" inputMode="decimal" min={0} max={100} placeholder="95.50" />
          <figcaption>
            <code>{'type="number"'}</code> · Up to 2 decimals (try typing 95.555)
          </figcaption>
        </Demo>
        <Demo>
          <Input label="Age" type="number" inputMode="numeric" min={0} decimals={0} />
          <figcaption>
            <code>{"decimals={0}"}</code> · Whole numbers only
          </figcaption>
        </Demo>
        <Demo>
          <Input label="Nickname" maxLength={20} />
          <figcaption>
            <code>{"maxLength={20}"}</code> · Stops at 20 characters
          </figcaption>
        </Demo>
      </DemoGrid>
    </Section>
  );
}
