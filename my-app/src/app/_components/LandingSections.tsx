"use client";

import { useEffect, useState } from "react";
import styled from "styled-components";
import { Icon, type IconName } from "@/components/ui/media/Icon";
import { theme } from "@/lib/theme";
import { SmoothLink } from "./SmoothLink";

const SECTIONS: { id: string; label: string; icon: IconName }[] = [
  { id: "practice", label: "Practice", icon: "quiz" },
  { id: "notebooks", label: "Notebooks", icon: "book_2" },
  { id: "schedule", label: "Schedule", icon: "calendar_month" },
  { id: "why", label: "Why Pollen", icon: "favorite" },
];

const List = styled.ul`
  display: flex;
  gap: 0.25rem;
  padding: 0;
  list-style: none;

  li + li {
    margin-top: 0;
  }

  &[data-variant="sheet"] {
    flex-direction: column;
  }
`;

const Item = styled(SmoothLink)`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-height: 2.75rem;
  padding-inline: 0.875rem;
  border-radius: ${theme.radius.pill};
  color: inherit;
  font-weight: ${theme.weight.heavy};
  text-decoration: none;
  transition:
    background-color 200ms ease,
    color 200ms ease;

  &[data-variant="bar"] {
    &:hover {
      background: color-mix(in srgb, ${theme.color.surface} 18%, transparent);
    }

    &[aria-current] {
      background: ${theme.color.surface};
      color: ${theme.color.blueDark};
    }
  }

  &[data-variant="sheet"] {
    min-height: 3rem;
    border-radius: ${theme.radius.sm};
    color: ${theme.color.ink};

    &:hover {
      background: ${theme.color.surfaceAlt};
    }

    &[aria-current] {
      background: ${theme.color.blueTint};
      color: ${theme.color.blueDark};
    }
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

export function LandingSections({ variant, menuId }: { variant: "bar" | "sheet"; menuId?: string }) {
  const [current, setCurrent] = useState<string | null>(null);

  useEffect(() => {
    const seen = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) e.isIntersecting ? seen.add(e.target.id) : seen.delete(e.target.id);
        setCurrent(SECTIONS.find((s) => seen.has(s.id))?.id ?? null);
      },
      { rootMargin: "-45% 0px -54% 0px" },
    );
    for (const { id } of SECTIONS) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);

  return (
    <List data-variant={variant}>
      {SECTIONS.map(({ id, label, icon }) => (
        <li key={id}>
          <Item
            href={`#${id}`}
            data-variant={variant}
            aria-current={current === id ? "location" : undefined}
            onClick={menuId ? () => document.getElementById(menuId)?.hidePopover() : undefined}
          >
            {variant === "sheet" && <Icon name={icon} />}
            {label}
          </Item>
        </li>
      ))}
    </List>
  );
}
