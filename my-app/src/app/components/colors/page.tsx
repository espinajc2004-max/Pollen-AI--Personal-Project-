import type { Metadata } from "next";
import styled from "styled-components";
import { theme } from "@/lib/theme";
import { Section } from "../demo";

export const metadata: Metadata = {
  title: "Colors",
};

const Swatches = styled.ul`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px;
  margin-top: 16px;
  list-style: none;
`;

const Swatch = styled.li<{ $bg: string; $fg: string }>`
  padding: 16px;
  border-radius: ${theme.radius.md};
  background: ${(p) => p.$bg};
  color: ${(p) => p.$fg};
  font-size: ${theme.text.lead};
  font-weight: ${theme.weight.bold};
`;

const colors = [
  {
    name: "Blue · primary",
    hex: "#2391FF",
    bg: theme.color.blue,
    fg: theme.color.surface,
  },
  {
    name: "Yellow · highlight",
    hex: "#FFF83F",
    bg: theme.color.yellow,
    fg: theme.color.ink,
  },
  {
    name: "Gold · rewards",
    hex: "#FFCD54",
    bg: theme.color.gold,
    fg: theme.color.ink,
  },
  {
    name: "Pink · attention",
    hex: "#F70063",
    bg: theme.color.pink,
    fg: theme.color.surface,
  },
  {
    name: "Green · success",
    hex: "#22A447",
    bg: theme.color.green,
    fg: theme.color.surface,
  },
];

export default function ColorsPage() {
  return (
    <Section>
      <h2>Colors</h2>
      <Swatches>
        {colors.map((c) => (
          <Swatch key={c.hex} $bg={c.bg} $fg={c.fg}>
            {c.name}
            <br />
            {c.hex}
          </Swatch>
        ))}
      </Swatches>
    </Section>
  );
}
