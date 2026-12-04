import type { Metadata } from "next";
import { PasswordInput } from "@/components/ui/forms/PasswordInput";
import { Category, Demo, DemoGrid, Intro, Section } from "../demo";

export const metadata: Metadata = {
  title: "Password input",
};

export default function PasswordInputPage() {
  return (
    <Section>
      <h2>Password input</h2>
      <Intro>
        <code>src/components/ui/forms/PasswordInput.tsx</code>. Same look as Input, plus an eye button that shows or
        hides the password. Used on log in and sign up.
      </Intro>

      <Category>Basic</Category>
      <DemoGrid>
        <Demo>
          <PasswordInput label="Your password" placeholder="Your password" autoComplete="current-password" />
          <figcaption>
            <code>{'label="…"'}</code> · eye = <code>aria-pressed</code> toggle · 255 max by default
          </figcaption>
        </Demo>
        <Demo>
          <PasswordInput
            label="Create a password"
            hint="8–20 characters, with 1 capital letter, 1 number and 1 symbol."
            maxLength={20}
            autoComplete="new-password"
          />
          <figcaption>
            <code>{"maxLength={20}"}</code> + <code>{'hint="…"'}</code>
          </figcaption>
        </Demo>
      </DemoGrid>

      <Category>States</Category>
      <DemoGrid>
        <Demo>
          <PasswordInput label="Confirm password" defaultValue="Secret1!" error="Passwords don't match." />
          <figcaption>
            <code>{'error="…"'}</code>
          </figcaption>
        </Demo>
        <Demo>
          <PasswordInput label="Password" defaultValue="Secret1!" disabled />
          <figcaption>
            <code>disabled</code>
          </figcaption>
        </Demo>
      </DemoGrid>
    </Section>
  );
}
