import type { Metadata } from "next";
import { Category, Demos, Intro, Section } from "../demo";
import { OverlayDemo } from "./OverlayDemo";

export const metadata: Metadata = {
  title: "Generating overlay",
};

export default function GeneratingOverlayPage() {
  return (
    <Section>
      <h2>Generating overlay</h2>
      <Intro>
        <code>src/components/ui/feedback/GeneratingOverlay.tsx</code>. Full-screen wait while the AI writes something
        from a file (quiz, flashcards, notes from a PDF). Mount it only while busy: it opens itself (native{" "}
        <code>{"<dialog>"}</code>), blocks the page and Esc, and goes away when you unmount it. The <code>steps</code>{" "}
        line changes every 4 seconds and stays on the last one.
      </Intro>

      <Category>Example</Category>
      <Demos>
        <OverlayDemo />
      </Demos>
    </Section>
  );
}
