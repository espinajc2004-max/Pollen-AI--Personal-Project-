import type { Metadata } from "next";
import { Category, DemoColumn, Intro, Section } from "../demo";
import { PaginationDemos } from "./PaginationDemos";

export const metadata: Metadata = {
  title: "Pagination",
};

export default function PaginationPage() {
  return (
    <Section>
      <h2>Pagination</h2>
      <Intro>
        <code>src/components/ui/navigation/Pagination.tsx</code>. Give it <code>page</code> (1-based),{" "}
        <code>pageCount</code> and <code>onPageChange</code>; keep the page in state or the URL. Shows first, last and
        the pages next to the current one, with … for gaps. Hidden when there is only one page. Use it under a Table
        with <code>{"pagination={…}"}</code>.
      </Intro>

      <Category>Examples</Category>
      <DemoColumn>
        <PaginationDemos />
      </DemoColumn>
    </Section>
  );
}
