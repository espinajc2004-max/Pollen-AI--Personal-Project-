"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styled, { css } from "styled-components";
import { Icon, type IconName } from "@/components/ui/media/Icon";
import { theme } from "@/lib/theme";
import { reveal, SPRING } from "./island";
import { isActive } from "./links";

export const itemStyles = css`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.25rem;
  min-height: 3rem;
  padding: 0.25rem;
  border: ${theme.border} solid transparent;
  border-radius: ${theme.radius.pill};
  color: ${theme.color.blueTint};
  font-size: ${theme.text.small};
  font-weight: ${theme.weight.heavy};
  line-height: ${theme.leading.tight};
  letter-spacing: 0.06em;
  text-align: center;
  text-decoration: none;
  text-transform: uppercase;

  &:hover {
    background: color-mix(in srgb, ${theme.color.surface} 15%, transparent);
    color: ${theme.color.surface};
  }

  &:focus-visible {
    outline: 3px solid ${theme.color.yellow};
    outline-offset: 2px;
  }

  &[aria-current="page"] {
    border-color: ${theme.color.surface};
    background: ${theme.color.surface};
    color: ${theme.color.blueDark};
  }

  @media (min-width: 48rem) {
    flex-direction: row;
    justify-content: flex-start;
    gap: 0.75rem;
    padding: 0.5rem 1rem;
    text-align: left;
  }

  @media (prefers-reduced-motion: no-preference) {
    transition:
      scale 300ms ${SPRING},
      background-color 150ms ease-out;

    > :first-child {
      transition: scale 400ms ${SPRING};
    }

    &:hover > :first-child {
      scale: 1.2;
    }

    &:active {
      scale: 0.94;
    }
  }
`;

export const Item = styled(Link)`
  ${itemStyles}
`;

const Label = styled.span`
  @media (max-width: 47.999rem) {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  ${reveal}
`;

export function NavLink({ href, label, icon }: { href: string; label: string; icon: IconName }) {
  const active = isActive(usePathname(), href);

  return (
    <Item href={href} aria-current={active ? "page" : undefined}>
      <Icon name={icon} filled={active} />
      <Label>{label}</Label>
    </Item>
  );
}
