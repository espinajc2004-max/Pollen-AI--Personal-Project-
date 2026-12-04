import type { Metadata } from "next";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableEmpty,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/data/Table";
import { Category, DemoWide, Intro, Section } from "../demo";
import { PagedTable } from "./PagedTable";

export const metadata: Metadata = {
  title: "Table",
};

export default function TablePage() {
  return (
    <Section>
      <h2>Table</h2>
      <Intro>
        <code>src/components/ui/data/Table.tsx</code>. Parts on the real table elements: <code>TableCaption</code>,{" "}
        <code>TableHeader</code>, <code>TableBody</code>, <code>TableFooter</code>, <code>TableRow</code>,{" "}
        <code>TableHead</code>, <code>TableCell</code>, <code>TableEmpty</code>. <code>numeric</code> lines numbers up
        on the right. Pass <code>{"pagination={…}"}</code> to get a bar under the table. Wide tables scroll sideways
        inside the card.
      </Intro>
      <Intro>
        <strong>Standard: 10 rows per page, fixed height.</strong> <code>TableBody</code> is always 10 rows tall (
        <code>TABLE_PAGE_SIZE</code>); a page with 1 or 5 rows gets blank rows, so the footer and pagination never move.
        Every row is the same height (56px, 48px on phones) and one line. <code>{"minRows={0}"}</code> turns this off
        for a short list that never changes.
      </Intro>

      <Category>Header, body, footer + pagination</Category>
      <Intro>
        128 students, 10 per page → 13 pages, so « » (first / last) show. Go to the last page (8 rows): the height stays
        the same. Body rows start with <code>{'<TableHead scope="row">'}</code> so screen readers read the name with
        each cell.
      </Intro>
      <DemoWide>
        <PagedTable />
      </DemoWide>

      <Category>3 rows, still 10 rows tall · selected row</Category>
      <DemoWide>
        <Table>
          <TableCaption>This week</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead>Lesson</TableHead>
              <TableHead>Status</TableHead>
              <TableHead numeric>XP</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableHead scope="row">Fractions 101</TableHead>
              <TableCell>Done</TableCell>
              <TableCell numeric>30</TableCell>
            </TableRow>
            <TableRow selected>
              <TableHead scope="row">Adding fractions</TableHead>
              <TableCell>In progress (selected)</TableCell>
              <TableCell numeric>15</TableCell>
            </TableRow>
            <TableRow>
              <TableHead scope="row">Word problems</TableHead>
              <TableCell>Not started</TableCell>
              <TableCell numeric>0</TableCell>
            </TableRow>
          </TableBody>
          <TableFooter>
            <TableRow>
              <TableCell colSpan={2}>Total</TableCell>
              <TableCell numeric>45</TableCell>
            </TableRow>
          </TableFooter>
        </Table>
      </DemoWide>

      <Category>Empty (same height)</Category>
      <DemoWide>
        <Table>
          <TableCaption>Assignments</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Due</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableEmpty colSpan={2}>No assignments yet.</TableEmpty>
            </TableRow>
          </TableBody>
        </Table>
      </DemoWide>
    </Section>
  );
}
