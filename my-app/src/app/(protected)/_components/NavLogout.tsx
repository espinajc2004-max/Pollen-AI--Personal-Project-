"use client";

import { type CSSProperties, useState } from "react";
import styled from "styled-components";
import { Icon } from "@/components/ui/media/Icon";
import { theme } from "@/lib/theme";
import { reveal } from "./island";
import { LINKS } from "./links";
import { itemStyles } from "./NavLink";
import { SignOutModal } from "./SignOutModal";

const Row = styled.button`
  ${itemStyles}
  flex: none;
  width: 3rem;
  background: none;
  font-family: inherit;
  cursor: pointer;

  @media (min-width: 48rem) {
    width: 100%;
    margin-top: 0.5rem;
    gap: 0.5rem;
    padding-left: 0.75rem;
  }
`;

const Badge = styled.span`
  display: grid;
  flex: none;
  place-items: center;
  width: 2rem;
  height: 2rem;
  border-radius: ${theme.radius.pill};
  background: ${theme.color.surface};
  color: ${theme.color.pink};
`;

const Word = styled.span`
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

export function NavLogout() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Row
        type="button"
        aria-haspopup="dialog"
        style={{ "--i": LINKS.length + 1 } as CSSProperties}
        onClick={() => setOpen(true)}
      >
        <Badge>
          <Icon name="logout" size="sm" />
        </Badge>
        <Word>Log out</Word>
      </Row>
      <SignOutModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}
