import type { Metadata } from "next";
import { MiniCalendar } from "@/components/ui/forms/MiniCalendar";
import { Category, Demo, DemoColumn, Intro, Section } from "../demo";
import { ControlledDemo } from "./MiniCalendarDemos";

export const metadata: Metadata = {
  title: "Mini calendar",
};

export default function MiniCalendarPage() {
  return (
    <Section>
      <h2>Mini calendar</h2>
      <Intro>
        <code>src/components/ui/forms/MiniCalendar.tsx</code>. A few days in a row for picking a day close to today
        (like shadcn&apos;s Mini Calendar). ‹ › move by the number of days shown. Keyboard: Tab in, ← → day by day, Home
        / End, Page Up / Down. For any date, use Date picker.
      </Intro>

      <Category>Basic</Category>
      <DemoColumn>
        <Demo>
          <MiniCalendar label="Pick a day" />
          <figcaption>Default · 5 days from today · today is light blue</figcaption>
        </Demo>
        <Demo>
          <MiniCalendar label="This week" days={7} />
          <figcaption>
            <code>{"days={7}"}</code> · a full week, ‹ › move 7 days
          </figcaption>
        </Demo>
        <ControlledDemo />
      </DemoColumn>

      <Category>Preselected and limits</Category>
      <DemoColumn>
        <Demo>
          <MiniCalendar label="Quiz day" defaultValue="2026-10-28" />
          <figcaption>
            <code>{'defaultValue="2026-10-28"'}</code> · starts on the chosen day, dark blue fill
          </figcaption>
        </Demo>
        <Demo>
          <MiniCalendar
            label="Enrollment day"
            defaultStartDate="2026-10-26"
            min="2026-10-27"
            max="2026-10-30"
            hint="Enrollment runs Oct 27–30."
          />
          <figcaption>
            <code>{"min / max"}</code> · days outside are greyed out; ‹ › stop at the limits
          </figcaption>
        </Demo>
      </DemoColumn>

      <Category>States</Category>
      <DemoColumn>
        <Demo>
          <MiniCalendar label="Exam day" error="Pick the day you'll take the exam." />
          <figcaption>
            <code>{'error="…"'}</code>
          </figcaption>
        </Demo>
        <Demo>
          <MiniCalendar label="Report day" defaultValue="2026-10-23" disabled />
          <figcaption>
            <code>disabled</code>
          </figcaption>
        </Demo>
      </DemoColumn>
    </Section>
  );
}
