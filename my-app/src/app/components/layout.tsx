import type { Metadata } from "next";
import { ComponentTabs } from "./ComponentTabs";
import { Intro, Main } from "./demo";

export const metadata: Metadata = {
  title: { default: "Components", template: "%s · Components | Pollen" },
  description: "Design workspace for every UI component before the website is built.",
};

export default function ComponentsLayout({ children }: LayoutProps<"/components">) {
  return (
    <Main>
      <h1>Components</h1>
      <Intro>Every component is designed and checked here first.</Intro>
      <ComponentTabs />
      {children}
    </Main>
  );
}
