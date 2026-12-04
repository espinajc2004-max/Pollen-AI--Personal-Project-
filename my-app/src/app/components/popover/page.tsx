import type { Metadata } from "next";
import { Button } from "@/components/ui/actions/Button";
import { Popover } from "@/components/ui/overlays/Popover";
import { Category, Demo, Demos, Intro, Section } from "../demo";

export const metadata: Metadata = {
  title: "Popover",
};

export default function PopoverPage() {
  return (
    <Section>
      <h2>Popover</h2>
      <Intro>
        <code>src/components/ui/overlays/Popover.tsx</code>. Opens under its button; closes on Esc, a click outside, or
        the button again. The trigger takes any Button <code>variant</code>.
      </Intro>

      <Category>Basic</Category>
      <Demos>
        <Demo>
          <Popover label="Hint" title="Need a hint?">
            Find a common denominator first, then add the top numbers.
          </Popover>
          <figcaption>
            <code>{'title="…"'}</code> · short help text
          </figcaption>
        </Demo>
        <Demo>
          <Popover label="Streak" variant="reward" title="7 day streak">
            Practice today to keep it going. Miss a day and it resets.
          </Popover>
          <figcaption>
            <code>{'variant="reward"'}</code> · trigger in any Button variant
          </figcaption>
        </Demo>
      </Demos>

      <Category>With actions</Category>
      <Demos>
        <Demo>
          <Popover label="Lesson options" title="Fractions 101">
            <p>What do you want to do with this lesson?</p>
            <Demos>
              <Button variant="update">Update</Button>
              <Button variant="delete">Delete</Button>
            </Demos>
          </Popover>
          <figcaption>Buttons inside · CRUD on one item</figcaption>
        </Demo>
      </Demos>
    </Section>
  );
}
