import type { Metadata } from "next";
import { Category, Demos, Intro, Section } from "../demo";
import { BasicDemo, GroupsDemo, IconOnlyDemo, TriggerVariantsDemo } from "./DropdownMenuDemos";

export const metadata: Metadata = {
  title: "Dropdown menu",
};

export default function DropdownMenuPage() {
  return (
    <Section>
      <h2>Dropdown menu</h2>
      <Intro>
        <code>src/components/ui/overlays/DropdownMenu.tsx</code>. A list of actions under a button (like shadcn&apos;s
        DropdownMenu). Opens below; closes on choose, Esc, Tab or a click outside. Keyboard: ↓ or Enter opens, ↓ ↑ Home
        End move, type a letter to jump.
      </Intro>

      <Category>Basic</Category>
      <Demos>
        <BasicDemo />
      </Demos>

      <Category>On a row (icon only)</Category>
      <Demos>
        <IconOnlyDemo />
      </Demos>

      <Category>Groups, links, disabled</Category>
      <Demos>
        <GroupsDemo />
      </Demos>

      <Category>Trigger variants</Category>
      <TriggerVariantsDemo />
    </Section>
  );
}
