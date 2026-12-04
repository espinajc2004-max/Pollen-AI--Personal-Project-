import type { Metadata } from "next";
import { Button } from "@/components/ui/actions/Button";
import { Spinner } from "@/components/ui/feedback/Spinner";
import { Category, Demo, Demos, Intro, Section } from "../demo";
import { SaveDemo } from "./SaveDemo";

export const metadata: Metadata = {
  title: "Spinner",
};

export default function SpinnerPage() {
  return (
    <Section>
      <h2>Spinner</h2>
      <Intro>
        <code>src/components/ui/feedback/Spinner.tsx</code>. For "working on it" when you don't know how long it takes
        (if you do, use Progress). Screen readers hear its <code>label</code>. Buttons have it built in:{" "}
        <code>{"<Button loading>"}</code>.
      </Intro>

      <Category>Sizes</Category>
      <Demos>
        <Demo>
          <Spinner size="sm" />
          <figcaption>
            <code>{'size="sm"'}</code> · 16px, inline with text
          </figcaption>
        </Demo>
        <Demo>
          <Spinner />
          <figcaption>
            <code>{'size="md"'}</code> (default) · 24px
          </figcaption>
        </Demo>
        <Demo>
          <Spinner size="lg" label="Loading lessons" />
          <figcaption>
            <code>{'size="lg"'}</code> · 40px, whole section loading
          </figcaption>
        </Demo>
      </Demos>

      <Category>In buttons</Category>
      <Intro>
        <code>loading</code> hides the label (the button keeps its width and color), shows the spinner, and blocks a
        second click.
      </Intro>
      <Demos>
        <SaveDemo />
        <Demo>
          <Button variant="delete" loading>
            Delete
          </Button>
          <figcaption>
            <code>{'variant="delete" loading'}</code>
          </figcaption>
        </Demo>
        <Demo>
          <Button variant="reward" loading>
            Claim XP
          </Button>
          <figcaption>
            <code>{'variant="reward" loading'}</code> · dark spinner on gold
          </figcaption>
        </Demo>
      </Demos>
    </Section>
  );
}
