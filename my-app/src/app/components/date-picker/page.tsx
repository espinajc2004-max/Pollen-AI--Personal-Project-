import type { Metadata } from "next";
import { DatePicker } from "@/components/ui/forms/DatePicker";
import { Category, Demo, DemoGrid, Intro, Section } from "../demo";

export const metadata: Metadata = {
  title: "Date picker",
};

export default function DatePickerPage() {
  return (
    <Section>
      <h2>Date picker</h2>
      <Intro>
        <code>src/components/ui/forms/DatePicker.tsx</code>. Our own calendar: click the field to open it. Keyboard:
        arrows move the day, Page Up/Down the month (+Shift = year), Enter picks, Esc closes. The value is always{" "}
        <code>YYYY-MM-DD</code>; give it a <code>name</code> to send it with a form. Use <code>min</code> /{" "}
        <code>max</code> to limit the range (the server must check it again).
      </Intro>

      <Category>Basic</Category>
      <DemoGrid>
        <Demo>
          <DatePicker label="Start date" />
          <figcaption>
            <code>{'label="…"'}</code> · empty
          </figcaption>
        </Demo>
        <Demo>
          <DatePicker label="Due date" defaultValue="2026-11-15" />
          <figcaption>
            <code>{'defaultValue="2026-11-15"'}</code>
          </figcaption>
        </Demo>
        <Demo>
          <DatePicker label="Quiz date" min="2026-11-01" max="2026-11-30" hint="Any day in November 2026." />
          <figcaption>
            <code>min</code> + <code>max</code> · days outside look disabled (grey)
          </figcaption>
        </Demo>
      </DemoGrid>

      <Category>States</Category>
      <DemoGrid>
        <Demo>
          <DatePicker label="Birthday" defaultValue="2030-01-01" error="Birthday can't be in the future." />
          <figcaption>
            <code>{'error="…"'}</code>
          </figcaption>
        </Demo>
        <Demo>
          <DatePicker label="Enrolled on" defaultValue="2026-06-10" disabled />
          <figcaption>
            <code>disabled</code>
          </figcaption>
        </Demo>
      </DemoGrid>
    </Section>
  );
}
