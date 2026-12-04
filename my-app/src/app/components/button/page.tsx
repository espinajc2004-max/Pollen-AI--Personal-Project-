import type { Metadata } from "next";
import { Button, type ButtonVariant } from "@/components/ui/actions/Button";
import { theme } from "@/lib/theme";
import { Category, Demo, Demos, Intro, Section } from "../demo";

export const metadata: Metadata = {
  title: "Button",
};

const buttonCategories: {
  title: string;
  about: string;
  items: { variant: ButtonVariant; label: string; use: string }[];
}[] = [
  {
    title: "CRUD",
    about: "Same action, same color, everywhere in the site.",
    items: [
      { variant: "create", label: "Create", use: "Add something new" },
      { variant: "update", label: "Update", use: "Save changes / edit" },
      {
        variant: "delete",
        label: "Delete",
        use: "Remove (ask to confirm first)",
      },
    ],
  },
  {
    title: "General",
    about: "Everything that isn't CRUD.",
    items: [
      { variant: "primary", label: "Continue", use: "Main action" },
      {
        variant: "secondary",
        label: "Cancel",
        use: "Second action / back out",
      },
      { variant: "reward", label: "Claim reward", use: "Rewards / streaks" },
    ],
  },
];

const softBlue = {
  bg: theme.color.blueTint,
  fg: theme.color.blueDark,
  edge: theme.color.blue,
};

export default function ButtonPage() {
  return (
    <Section>
      <h2>Button</h2>
      <Intro>
        <code>src/components/ui/actions/Button.tsx</code>. Press one to see the 3D press.
      </Intro>

      {buttonCategories.map((cat) => (
        <div key={cat.title}>
          <Category>{cat.title}</Category>
          <Intro>{cat.about}</Intro>
          <Demos>
            {cat.items.map((b) => (
              <Demo key={b.variant}>
                <Button variant={b.variant}>{b.label}</Button>
                <figcaption>
                  <code>{`variant="${b.variant}"`}</code> · {b.use}
                </figcaption>
              </Demo>
            ))}
          </Demos>
        </div>
      ))}

      <Category>States</Category>
      <Intro>Any variant can be disabled; it always turns grey.</Intro>
      <Demos>
        <Demo>
          <Button variant="update" disabled>
            Update
          </Button>
          <figcaption>
            <code>disabled</code> · Not ready yet (e.g. form not filled)
          </figcaption>
        </Demo>
        <Demo>
          <Button variant="create" loading>
            Save lesson
          </Button>
          <figcaption>
            <code>loading</code> · Keeps color + width, spinner, can't click twice
          </figcaption>
        </Demo>
        <Demo>
          <Button variant="secondary" loading>
            Cancel
          </Button>
          <figcaption>
            <code>loading</code> on secondary · spinner takes the text color
          </figcaption>
        </Demo>
      </Demos>

      <Category>Custom color</Category>
      <Intro>For a one-off button. Pass theme tokens; keep the text readable on the fill.</Intro>
      <Demos>
        <Demo>
          <Button colors={softBlue}>Preview</Button>
          <figcaption>
            <code>{"colors={{ bg: blueTint, fg: blueDark, edge: blue }}"}</code>
          </figcaption>
        </Demo>
      </Demos>
    </Section>
  );
}
