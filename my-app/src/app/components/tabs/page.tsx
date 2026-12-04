import type { Metadata } from "next";
import { Input } from "@/components/ui/forms/Input";
import { Tabs } from "@/components/ui/navigation/Tabs";
import { Category, DemoColumn, Intro, Section } from "../demo";

export const metadata: Metadata = {
  title: "Tabs",
};

export default function TabsPage() {
  return (
    <Section>
      <h2>Tabs</h2>
      <Intro>
        <code>src/components/ui/navigation/Tabs.tsx</code>. Switch between sections of one page. Pass <code>items</code>{" "}
        (<code>id</code>, <code>label</code>, <code>content</code>) and a <code>label</code> for screen readers.
        Keyboard: Tab to the row, then ← → Home End.
      </Intro>

      <Category>Basic</Category>
      <DemoColumn>
        <Tabs
          label="Lesson sections"
          items={[
            {
              id: "notes",
              label: "Notes",
              content: <p>A fraction has a top number (numerator) and a bottom number (denominator).</p>,
            },
            {
              id: "examples",
              label: "Examples",
              content: <p>1/2 + 1/4 = 2/4 + 1/4 = 3/4</p>,
            },
            {
              id: "practice",
              label: "Practice",
              content: <p>10 questions · about 5 minutes</p>,
            },
          ]}
        />
      </DemoColumn>

      <Category>Start on another tab, with a form inside</Category>
      <Intro>
        <code>{'defaultTab="profile"'}</code>. Text typed in a tab is kept when you switch away and back.
      </Intro>
      <DemoColumn>
        <Tabs
          label="Account settings"
          defaultTab="profile"
          items={[
            {
              id: "general",
              label: "General",
              content: <Input label="Display name" />,
            },
            {
              id: "profile",
              label: "Profile",
              content: <Input label="School" />,
            },
            {
              id: "security",
              label: "Security",
              content: <Input label="New password" type="password" />,
            },
          ]}
        />
      </DemoColumn>
    </Section>
  );
}
