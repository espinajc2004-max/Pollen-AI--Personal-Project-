import type { Metadata } from "next";
import { Select } from "@/components/ui/forms/Select";
import { Category, Demo, DemoGrid, Intro, Section } from "../demo";

export const metadata: Metadata = {
  title: "Select",
};

export default function SelectPage() {
  return (
    <Section>
      <h2>Select</h2>
      <Intro>
        <code>src/components/ui/forms/Select.tsx</code>. The browser&apos;s own dropdown (best on phones and with a
        keyboard), styled like the other fields. Pass <code>&lt;option&gt;</code>s as children.
      </Intro>

      <Category>Basic</Category>
      <DemoGrid>
        <Demo>
          <Select label="Grade level" placeholder="Choose a grade…">
            <option value="7">Grade 7</option>
            <option value="8">Grade 8</option>
            <option value="9">Grade 9</option>
            <option value="10">Grade 10</option>
          </Select>
          <figcaption>
            <code>{'placeholder="…"'}</code> · starts empty, can&apos;t be picked back
          </figcaption>
        </Demo>
        <Demo>
          <Select label="Subject" defaultValue="math" hint="You can change this later.">
            <option value="math">Math</option>
            <option value="science">Science</option>
            <option value="english">English</option>
          </Select>
          <figcaption>
            <code>{'defaultValue="math"'}</code> + <code>{'hint="…"'}</code>
          </figcaption>
        </Demo>
        <Demo>
          <Select label="Section" placeholder="Choose a section…">
            <optgroup label="Grade 7">
              <option value="7-a">7-A</option>
              <option value="7-b">7-B</option>
            </optgroup>
            <optgroup label="Grade 8">
              <option value="8-a">8-A</option>
            </optgroup>
          </Select>
          <figcaption>
            <code>&lt;optgroup&gt;</code> · grouped options
          </figcaption>
        </Demo>
      </DemoGrid>

      <Category>States</Category>
      <DemoGrid>
        <Demo>
          <Select label="School year" placeholder="Choose a year…" error="Pick a school year.">
            <option value="2026">2026–2027</option>
          </Select>
          <figcaption>
            <code>{'error="…"'}</code>
          </figcaption>
        </Demo>
        <Demo>
          <Select label="Term" defaultValue="1" disabled>
            <option value="1">1st term</option>
          </Select>
          <figcaption>
            <code>disabled</code>
          </figcaption>
        </Demo>
      </DemoGrid>
    </Section>
  );
}
