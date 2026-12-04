import type { Metadata } from "next";
import Link from "next/link";
import styled from "styled-components";
import { theme } from "@/lib/theme";
import { catalog } from "./catalog";
import { Category, Intro, Section } from "./demo";

export const metadata: Metadata = {
  title: "Overview",
};

const Table = styled.table`
  width: 100%;
  margin-top: 12px;
  border-collapse: collapse;
  font-size: ${theme.text.small};

  th,
  td {
    padding: 10px 12px;
    border-bottom: ${theme.border} solid ${theme.color.border};
    text-align: left;
    vertical-align: top;
  }

  th {
    color: ${theme.color.muted};
    font-weight: ${theme.weight.bold};
  }

  td code {
    overflow-wrap: anywhere;
  }

  td:first-of-type {
    width: 20%;
    font-size: ${theme.text.body};
  }
`;

const total = catalog.reduce((n, c) => n + c.items.length, 0);

export default function OverviewPage() {
  return (
    <Section>
      <h2>Overview</h2>
      <Intro>
        {total} UI pieces in {catalog.length} categories. Add a row to <code>src/app/components/catalog.ts</code> when
        you add one.
      </Intro>

      {catalog.map((cat) => (
        <div key={cat.category}>
          <Category>
            {cat.category} ({cat.items.length})
          </Category>
          <Table>
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col">What it is</th>
                <th scope="col">File</th>
              </tr>
            </thead>
            <tbody>
              {cat.items.map((item) => (
                <tr key={item.href}>
                  <td>
                    <Link href={item.href}>{item.name}</Link>
                  </td>
                  <td>{item.about}</td>
                  <td>
                    <code>{item.file}</code>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      ))}
    </Section>
  );
}
