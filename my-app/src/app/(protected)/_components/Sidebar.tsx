import type { CSSProperties } from "react";
import styled, { keyframes } from "styled-components";
import { theme } from "@/lib/theme";
import { SPRING } from "./island";
import { LINKS } from "./links";
import { NavLink } from "./NavLink";
import { NavLogout } from "./NavLogout";
import { NavProfile } from "./NavProfile";

const dropIn = keyframes`
  from {
    opacity: 0;
    scale: 0.5;
  }
`;

const Nav = styled.nav`
  position: fixed;
  right: 1rem;
  bottom: 0.75rem;
  left: 1rem;
  z-index: 2;
  display: flex;
  align-items: center;
  max-width: 27.5rem;
  margin: 0 auto;
  padding: 0.25rem;
  border-radius: ${theme.radius.pill};
  background: ${theme.color.blueDark};
  box-shadow: 0 ${theme.edge} 0 ${theme.color.blueEdge};

  @media (min-width: 48rem) {
    top: 50%;
    right: auto;
    bottom: auto;
    display: block;
    width: 4.5rem;
    max-width: none;
    max-height: calc(100dvh - 2rem);
    margin: 0;
    padding: 0.5rem;
    overflow: hidden auto;
    border-radius: 2.25rem;
    translate: 0 -50%;

    &:is(:hover, :has(:focus-visible)):not(:has(dialog[open])) {
      width: 15rem;
      border-radius: 1.5rem;
    }
  }

  @media (prefers-reduced-motion: no-preference) {
    animation: ${dropIn} 700ms ${SPRING} both;
  }

  @media (min-width: 48rem) and (prefers-reduced-motion: no-preference) {
    transition:
      width 600ms ${SPRING},
      border-radius 600ms ${SPRING};
  }
`;

const List = styled.ul`
  display: flex;
  flex: 1;
  gap: 0.125rem;
  margin: 0;
  padding: 0;
  list-style: none;

  > li {
    flex: 1;
    margin: 0;
  }

  @media (min-width: 48rem) {
    flex-direction: column;
    gap: 0.5rem;
    padding: 0;
  }
`;

export function Sidebar() {
  return (
    <Nav aria-label="Main">
      <NavProfile />
      <List>
        {LINKS.map((link, i) => (
          <li key={link.href} style={{ "--i": i + 1 } as CSSProperties}>
            <NavLink {...link} />
          </li>
        ))}
      </List>
      <NavLogout />
    </Nav>
  );
}
