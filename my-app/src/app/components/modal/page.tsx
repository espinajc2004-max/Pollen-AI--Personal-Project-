import type { Metadata } from "next";
import { Category, Demos, Intro, Section } from "../demo";
import { BasicDemo, ConfirmDemo, FormDemo } from "./ModalDemos";

export const metadata: Metadata = {
  title: "Modal",
};

export default function ModalPage() {
  return (
    <Section>
      <h2>Modal</h2>
      <Intro>
        <code>src/components/ui/overlays/Modal.tsx</code>. A window over the page (native <code>{"<dialog>"}</code>):
        focus stays inside, the page behind is blocked, focus goes back when it closes. You keep <code>open</code>.
        Footer buttons with <code>{'type="submit" value="…"'}</code> close it and <code>onClose(value)</code> tells you
        which.
      </Intro>

      <Category>Basic</Category>
      <Demos>
        <BasicDemo />
      </Demos>

      <Category>Confirm (must choose)</Category>
      <Demos>
        <ConfirmDemo />
      </Demos>

      <Category>With a form</Category>
      <Demos>
        <FormDemo />
      </Demos>
    </Section>
  );
}
