import Link from "next/link";
import styled, { keyframes } from "styled-components";
import { Icon } from "@/components/ui/media/Icon";
import { theme } from "@/lib/theme";
import { SPRING } from "../(protected)/_components/island";
import { LandingSections } from "./LandingSections";
import { LinkButton } from "./LinkButton";

const MENU_ID = "landing-menu";

const dropIn = keyframes`
  from {
    opacity: 0;
    scale: 0.5;
  }
`;

const Island = styled.header`
  position: fixed;
  top: 0.75rem;
  left: 50%;
  z-index: 10;
  display: flex;
  align-items: center;
  gap: 0.25rem;
  max-width: calc(100% - 2rem);
  padding: 0.375rem;
  border-radius: ${theme.radius.pill};
  background: ${theme.color.blueDark};
  box-shadow: 0 ${theme.edge} 0 ${theme.color.blueEdge};
  color: ${theme.color.surface};
  white-space: nowrap;
  translate: -50% 0;

  a:focus-visible,
  button:focus-visible {
    outline: 3px solid ${theme.color.surface};
    outline-offset: 2px;
  }

  @media (min-width: 48rem) {
    gap: 0.5rem;
    padding: 0.5rem 0.625rem;
  }

  @media (prefers-reduced-motion: no-preference) {
    animation: ${dropIn} 1400ms ${SPRING} both;
  }

  ${LinkButton} {
    padding-inline: 1rem;
    border-radius: ${theme.radius.pill};
    box-shadow: none;
    transform: none;

    @media (min-width: 22.5rem) {
      padding-inline: 1.25rem;
    }
  }
`;

const Logo = styled(Link)`
  display: inline-flex;
  align-items: center;
  min-height: 2.75rem;
  padding-inline: 0.75rem 0.5rem;
  color: inherit;
  font-size: ${theme.text.h4};
  font-weight: ${theme.weight.heavy};
  text-decoration: none;

  @media (min-width: 48rem) {
    padding-inline: 1rem 0.75rem;
  }
`;

const Desktop = styled.div`
  display: none;
  gap: 0.5rem;
  align-items: center;

  @media (min-width: 64rem) {
    display: flex;
  }
`;

const LogIn = styled(Link)`
  display: inline-flex;
  align-items: center;
  min-height: 2.75rem;
  padding-inline: 0.875rem;
  margin-left: 0.5rem;
  border-radius: ${theme.radius.pill};
  color: inherit;
  font-weight: ${theme.weight.heavy};
  text-decoration: none;

  &:hover {
    background: color-mix(in srgb, ${theme.color.surface} 18%, transparent);
  }
`;

const Compact = styled.div`
  display: flex;
  gap: 0.25rem;
  align-items: center;

  @media (min-width: 64rem) {
    display: none;
  }
`;

const MenuButton = styled.button`
  display: grid;
  place-items: center;
  width: 2.75rem;
  height: 2.75rem;
  padding: 0;
  border: 0;
  border-radius: ${theme.radius.pill};
  background: transparent;
  color: inherit;
  cursor: pointer;

  &:hover {
    background: color-mix(in srgb, ${theme.color.surface} 18%, transparent);
  }
`;

const Sheet = styled.div`
  position: fixed;
  inset: 5rem 1rem auto;
  width: auto;
  max-width: 24rem;
  margin: 0 auto;
  padding: 0.5rem;
  border: ${theme.border} solid ${theme.color.border};
  border-radius: ${theme.radius.md};
  background: ${theme.color.surface};
  box-shadow: 0 ${theme.edge} 0 ${theme.color.border};
  color: ${theme.color.ink};
  white-space: normal;

  &::backdrop {
    background: color-mix(in srgb, ${theme.color.ink} 30%, transparent);
  }

  @media (prefers-reduced-motion: no-preference) {
    transition:
      opacity 200ms ease,
      translate 200ms ease,
      display 200ms allow-discrete,
      overlay 200ms allow-discrete;

    &:not(:popover-open) {
      opacity: 0;
      translate: 0 -0.5rem;
    }

    @starting-style {
      &:popover-open {
        opacity: 0;
        translate: 0 -0.5rem;
      }
    }
  }

  a:focus-visible {
    outline: 3px solid ${theme.color.blueDark};
    outline-offset: 2px;
  }
`;

const SheetLogIn = styled(Link)`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-height: 3rem;
  padding-inline: 0.875rem;
  margin-top: 0.25rem;
  border-top: ${theme.border} solid ${theme.color.border};
  border-radius: 0 0 ${theme.radius.sm} ${theme.radius.sm};
  color: ${theme.color.ink};
  font-weight: ${theme.weight.heavy};
  text-decoration: none;

  &:hover {
    background: ${theme.color.surfaceAlt};
  }
`;

export function LandingHeader() {
  return (
    <Island>
      <Logo href="/">Pollen</Logo>
      <Desktop>
        <nav aria-label="Sections">
          <LandingSections variant="bar" />
        </nav>
        <LogIn href="/login">Log in</LogIn>
        <LinkButton as={Link} href="/sign-up" data-variant="reward">
          Get started
        </LinkButton>
      </Desktop>
      <Compact>
        <LinkButton as={Link} href="/sign-up" data-variant="reward">
          Get started
        </LinkButton>
        <MenuButton type="button" popoverTarget={MENU_ID} aria-label="Menu">
          <Icon name="menu" />
        </MenuButton>
      </Compact>
      <Sheet id={MENU_ID} popover="auto">
        <nav aria-label="Sections">
          <LandingSections variant="sheet" menuId={MENU_ID} />
        </nav>
        <SheetLogIn href="/login">
          <Icon name="arrow_forward" />
          Log in
        </SheetLogIn>
      </Sheet>
    </Island>
  );
}
