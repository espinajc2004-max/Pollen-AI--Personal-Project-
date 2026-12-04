"use client";

import { useState } from "react";
import {
  TABLE_PAGE_SIZE,
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/data/Table";
import { Pagination } from "@/components/ui/navigation/Pagination";

const first = [
  "Juan",
  "Maria",
  "Jose",
  "Ana",
  "Pedro",
  "Liza",
  "Carlo",
  "Bea",
  "Miguel",
  "Sofia",
  "Paolo",
  "Jasmine",
  "Rafael",
  "Nicole",
  "Enzo",
  "Kyla",
];
const last = ["Dela Cruz", "Santos", "Reyes", "Garcia", "Mendoza", "Bautista", "Ramos", "Tan"];
const names = last.flatMap((l) => first.map((f) => `${f} ${l}`));
const students = names.map((name, i) => ({
  name,
  section: ["Rizal", "Bonifacio", "Mabini"][i % 3],
  lastLesson: ["Fractions 101", "Adding fractions", "Word problems", "Decimals", "Ratios"][i % 5],
  lessons: 4 + ((i * 7) % 17),
  streak: (i * 5) % 12,
  score: 60 + ((i * 13) % 41),
}));

const PAGE_SIZE = TABLE_PAGE_SIZE;

export function PagedTable() {
  const [page, setPage] = useState(1);
  const pageCount = Math.ceil(students.length / PAGE_SIZE);
  const from = (page - 1) * PAGE_SIZE;
  const rows = students.slice(from, from + PAGE_SIZE);
  const average = Math.round(students.reduce((sum, s) => sum + s.score, 0) / students.length);

  return (
    <Table
      pagination={
        <>
          <span>
            Showing {from + 1}–{from + rows.length} of {students.length}
          </span>
          <Pagination page={page} pageCount={pageCount} onPageChange={setPage} />
        </>
      }
    >
      <TableCaption>Grade 5 students</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Section</TableHead>
          <TableHead>Last lesson</TableHead>
          <TableHead numeric>Lessons</TableHead>
          <TableHead numeric>Streak</TableHead>
          <TableHead numeric>Score</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((s) => (
          <TableRow key={s.name}>
            <TableHead scope="row">{s.name}</TableHead>
            <TableCell>{s.section}</TableCell>
            <TableCell>{s.lastLesson}</TableCell>
            <TableCell numeric>{s.lessons}</TableCell>
            <TableCell numeric>{s.streak === 1 ? "1 day" : `${s.streak} days`}</TableCell>
            <TableCell numeric>{s.score}%</TableCell>
          </TableRow>
        ))}
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell colSpan={5}>Class average (all {students.length})</TableCell>
          <TableCell numeric>{average}%</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  );
}
