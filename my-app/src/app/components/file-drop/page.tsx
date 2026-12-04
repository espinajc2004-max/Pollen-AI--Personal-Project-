import type { Metadata } from "next";
import { FileDrop } from "@/components/ui/forms/FileDrop";
import { Category, Demo, DemoColumn, Intro, Section } from "../demo";

export const metadata: Metadata = {
  title: "File drop",
};

export default function FileDropPage() {
  return (
    <Section>
      <h2>File drop</h2>
      <Intro>
        <code>src/components/ui/forms/FileDrop.tsx</code>. Drag files onto the box or click it. Wrong type or too big =
        inline error and the file is dropped. The server must still check files again.
      </Intro>

      <Category>Basic</Category>
      <DemoColumn>
        <Demo>
          <FileDrop label="Profile photo" accept="image/*" maxSizeMB={2} />
          <figcaption>
            <code>{'accept="image/*" maxSizeMB={2}'}</code> · one file
          </figcaption>
        </Demo>
        <Demo>
          <FileDrop
            label="Lesson materials"
            accept=".pdf,.docx,.pptx"
            maxSizeMB={20}
            multiple
            hint="Slides, worksheets or handouts."
          />
          <figcaption>
            <code>multiple</code> · new picks are added to the list, ✕ removes one
          </figcaption>
        </Demo>
      </DemoColumn>

      <Category>States</Category>
      <DemoColumn>
        <Demo>
          <FileDrop label="Assignment" accept=".pdf" error="Upload your assignment before the deadline." />
          <figcaption>
            <code>{'error="…"'}</code> · from the page (e.g. required)
          </figcaption>
        </Demo>
        <Demo>
          <FileDrop label="Certificate" disabled />
          <figcaption>
            <code>disabled</code>
          </figcaption>
        </Demo>
      </DemoColumn>
    </Section>
  );
}
