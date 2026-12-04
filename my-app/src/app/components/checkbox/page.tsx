import type { Metadata } from "next";
import { Checkbox } from "@/components/ui/forms/Checkbox";
import { Category, Demo, DemoGrid, Intro, Section } from "../demo";

export const metadata: Metadata = {
  title: "Checkbox",
};

export default function CheckboxPage() {
  return (
    <Section>
      <h2>Checkbox</h2>
      <Intro>
        <code>src/components/ui/forms/Checkbox.tsx</code>. One yes/no choice that is sent with the form. Takes{" "}
        <code>label</code>, <code>hint</code> and <code>error</code> like every form control; the label sits beside the
        box and clicking it ticks the box.
      </Intro>

      <Category>Basic</Category>
      <DemoGrid>
        <Demo>
          <Checkbox label="Remember me" />
          <figcaption>
            <code>{'label="…"'}</code> · unticked
          </figcaption>
        </Demo>
        <Demo>
          <Checkbox label="Show hints during lessons" defaultChecked />
          <figcaption>
            <code>defaultChecked</code>
          </figcaption>
        </Demo>
        <Demo>
          <Checkbox label="Email me weekly progress" hint="One email every Monday. Stop any time." />
          <figcaption>
            <code>{'hint="…"'}</code>
          </figcaption>
        </Demo>
      </DemoGrid>

      <Category>Variants</Category>
      <DemoGrid>
        <Demo>
          <Checkbox label="Read the lesson" defaultChecked />
          <figcaption>
            <code>{'variant="primary"'}</code> (default) · blue ✓
          </figcaption>
        </Demo>
        <Demo>
          <Checkbox label="3/4 is bigger than 1/2" variant="success" defaultChecked />
          <figcaption>
            <code>{'variant="success"'}</code> · green ✓ · correct, done
          </figcaption>
        </Demo>
        <Demo>
          <Checkbox label="1/3 is bigger than 1/2" variant="error" defaultChecked />
          <figcaption>
            <code>{'variant="error"'}</code> · red ✕ · wrong, failed
          </figcaption>
        </Demo>
      </DemoGrid>

      <Category>States</Category>
      <DemoGrid>
        <Demo>
          <Checkbox label="I agree to the terms" required error="You need to agree before you can sign up." />
          <figcaption>
            <code>{'error="…"'}</code> · red box + message
          </figcaption>
        </Demo>
        <Demo>
          <Checkbox label="Teacher account" disabled />
          <figcaption>
            <code>disabled</code>
          </figcaption>
        </Demo>
        <Demo>
          <Checkbox label="Account verified" defaultChecked disabled />
          <figcaption>
            <code>disabled</code> + ticked
          </figcaption>
        </Demo>
      </DemoGrid>
    </Section>
  );
}
