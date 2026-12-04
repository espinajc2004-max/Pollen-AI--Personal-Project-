import type { Metadata } from "next";
import { Skeleton } from "@/components/ui/feedback/Skeleton";
import { Category, Demo, Demos, Intro, Section } from "../demo";

export const metadata: Metadata = {
  title: "Skeleton",
};

export default function SkeletonPage() {
  return (
    <Section>
      <h2>Skeleton</h2>
      <Intro>
        <code>src/components/ui/feedback/Skeleton.tsx</code>. Grey shapes of content that is still loading, so the page
        doesn't jump when it arrives (use it for a whole area; a button uses Spinner). Solid fill that pulses, still
        under reduced motion. Hidden from screen readers, so the loading area adds its own <code>role="status"</code>{" "}
        text ("Loading your schedule"). Used by <code>/schedule</code>.
      </Intro>

      <Category>Shapes</Category>
      <Demos>
        <Demo>
          <Skeleton width="12rem" />
          <figcaption>
            <code>{'width="12rem"'}</code> · a line of small text (default 0.75rem tall)
          </figcaption>
        </Demo>
        <Demo>
          <Skeleton width="9rem" height="1.25rem" />
          <figcaption>
            <code>{'height="1.25rem"'}</code> · a title
          </figcaption>
        </Demo>
        <Demo>
          <Skeleton width="2.75rem" height="2.75rem" radius="pill" />
          <figcaption>
            <code>{'radius="pill"'}</code> · avatar / icon badge
          </figcaption>
        </Demo>
        <Demo>
          <Skeleton width="10rem" height="2.75rem" />
          <figcaption>a button</figcaption>
        </Demo>
        <Demo>
          <Skeleton width="8rem" height="6rem" radius="md" />
          <figcaption>
            <code>{'radius="md"'}</code> · a card or class block
          </figcaption>
        </Demo>
      </Demos>
    </Section>
  );
}
