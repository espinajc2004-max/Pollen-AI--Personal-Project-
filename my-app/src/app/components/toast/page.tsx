import type { Metadata } from "next";
import { Category, Intro, Section } from "../demo";
import { ToastDemos, ToastDurationDemos, ToastPositionDemos } from "./ToastDemos";

export const metadata: Metadata = {
  title: "Toast",
};

export default function ToastPage() {
  return (
    <Section>
      <h2>Toast</h2>
      <Intro>
        <code>src/components/ui/feedback/Toast.tsx</code>. Call <code>toast.success</code>, <code>toast.error</code> or{" "}
        <code>toast.warning</code> <code>(title, message?, options?)</code> from any client component; the{" "}
        <code>{"<Toaster />"}</code> in the root layout shows it. Closes after 3s with a slide-out; hover or focus
        pauses the timer. Max 3 on screen.
      </Intro>

      <Category>Types</Category>
      <ToastDemos />

      <Category>Position</Category>
      <Intro>
        Pass <code>position</code> per toast. Default is <code>bottom-center</code>; change it for the whole app with{" "}
        <code>{'<Toaster position="top-right" />'}</code>.
      </Intro>
      <ToastPositionDemos />

      <Category>Duration</Category>
      <ToastDurationDemos />
    </Section>
  );
}
