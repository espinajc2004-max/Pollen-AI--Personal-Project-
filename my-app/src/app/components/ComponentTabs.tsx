"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styled from "styled-components";
import { theme } from "@/lib/theme";
import { catalog } from "./catalog";

const tabs = [{ category: "", items: [{ name: "Overview", href: "/components" }] }, ...catalog];

const Nav = styled.nav`
  margin: 24px -16px 0;
  padding: 12px 16px;
  border-bottom: ${theme.border} solid ${theme.color.border};
  background: ${theme.color.surface};

  @media (min-width: 768px) {
    position: sticky;
    top: 0;
    z-index: 1;
  }
`;

const Groups = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px 24px;
`;

const Group = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
`;

const GroupName = styled.span`
  margin-right: 4px;
  color: ${theme.color.muted};
  font-size: ${theme.text.small};
  font-weight: ${theme.weight.bold};
`;

const Tab = styled(Link)`
  display: block;
  padding: 6px 12px;
  border: ${theme.border} solid transparent;
  border-radius: ${theme.radius.sm};
  color: ${theme.color.ink};
  font-size: ${theme.text.small};
  font-weight: ${theme.weight.heavy};
  letter-spacing: 0.06em;
  text-decoration: none;
  text-transform: uppercase;

  &:hover {
    background: ${theme.color.surfaceAlt};
  }

  &:focus-visible {
    outline: 3px solid ${theme.color.blueDark};
    outline-offset: 2px;
  }

  &[aria-current="page"] {
    border-color: ${theme.color.blue};
    background: ${theme.color.blueTint};
    color: ${theme.color.blueDark};
  }
`;

export function ComponentTabs() {
  const pathname = usePathname();

  return (
    <Nav aria-label="Component types">
      <Groups>
        {tabs.map((group) => (
          <Group key={group.category || "overview"}>
            {group.category && <GroupName>{group.category}</GroupName>}
            {group.items.map((t) => (
              <Tab key={t.href} href={t.href} aria-current={pathname === t.href ? "page" : undefined}>
                {t.name}
              </Tab>
            ))}
          </Group>
        ))}
      </Groups>
    </Nav>
  );
}
