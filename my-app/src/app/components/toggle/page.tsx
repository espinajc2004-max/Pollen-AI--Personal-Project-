import type { Metadata } from "next";
import { Toggle } from "@/components/ui/forms/Toggle";
import { Category, Demo, DemoGrid, Intro, Section } from "../demo";

export const metadata: Metadata = {
  title: "Toggle",
};

export default function TogglePage() {
  return (
    <Section>
      <h2>Toggle</h2>
      <Intro>
        <code>src/components/ui/forms/Toggle.tsx</code>. An on/off switch for settings that apply right away. Screen
        readers read it as a switch ("on" / "off"); Space flips it. For a choice that is only sent on submit, use
        Checkbox.
      </Intro>

      <Category>Basic</Category>
      <DemoGrid>
        <Demo>
          <Toggle label="Sound effects" />
          <figcaption>Off</figcaption>
        </Demo>
        <Demo>
          <Toggle label="Daily reminder" defaultChecked />
          <figcaption>
            <code>defaultChecked</code> · on
          </figcaption>
        </Demo>
        <Demo>
          <Toggle label="Listening exercises" hint="Turn off if you can't use sound right now." />
          <figcaption>
            <code>{'hint="…"'}</code>
          </figcaption>
        </Demo>
      </DemoGrid>

      <Category>States</Category>
      <DemoGrid>
        <Demo>
          <Toggle label="Share progress with class" error="Ask your teacher to turn on sharing first." />
          <figcaption>
            <code>{'error="…"'}</code>
          </figcaption>
        </Demo>
        <Demo>
          <Toggle label="Offline mode" disabled />
          <figcaption>
            <code>disabled</code> · off
          </figcaption>
        </Demo>
        <Demo>
          <Toggle label="School account" defaultChecked disabled />
          <figcaption>
            <code>disabled</code> · on
          </figcaption>
        </Demo>
      </DemoGrid>
    </Section>
  );
}
