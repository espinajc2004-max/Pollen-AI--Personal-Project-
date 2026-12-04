"use client";

import { useEffect, useRef } from "react";
import styled from "styled-components";
import { Icon } from "@/components/ui/media/Icon";
import { theme } from "@/lib/theme";
import { SmoothLink } from "./SmoothLink";

const Button = styled(SmoothLink)`
  --p: 0;
  position: fixed;
  right: 1rem;
  bottom: calc(1rem + env(safe-area-inset-bottom));
  z-index: 10;
  display: grid;
  place-items: center;
  width: 3.5rem;
  height: 3.5rem;
  border-radius: ${theme.radius.pill};
  background: ${theme.color.surface};
  box-shadow: 0 ${theme.edge} 0 ${theme.color.blueDark};
  color: ${theme.color.blueDark};
  opacity: 0;
  visibility: hidden;
  translate: 0 1rem;
  transition:
    opacity 200ms ease,
    translate 200ms ease,
    visibility 200ms;

  &[data-shown] {
    opacity: 1;
    visibility: visible;
    translate: 0 0;
  }

  &:active {
    translate: 0 ${theme.edge};
    box-shadow: none;
  }

  &:focus-visible {
    outline: 3px solid ${theme.color.blueDark};
    outline-offset: 4px;
  }

  @media (min-width: 48rem) {
    right: 2rem;
    bottom: 2rem;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

const Ring = styled.svg`
  position: absolute;
  inset: 0;
  rotate: -90deg;

  circle {
    fill: none;
    stroke-width: 4;
  }

  .track {
    stroke: ${theme.color.blueTint};
  }

  .fill {
    stroke: ${theme.color.blue};
    stroke-linecap: round;
    stroke-dasharray: 1;
    stroke-dashoffset: calc(1 - var(--p));
  }
`;

export function BackToTop() {
  const ref = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = ref.current;
      if (!el) return;
      const max = document.documentElement.scrollHeight - innerHeight;
      el.style.setProperty("--p", String(max > 0 ? Math.min(scrollY / max, 1) : 0));
      el.toggleAttribute("data-shown", scrollY > innerHeight / 2);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => {
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <Button ref={ref} href="#top" aria-label="Back to top">
      <Ring viewBox="0 0 56 56" aria-hidden="true">
        <circle className="track" cx="28" cy="28" r="26" />
        <circle className="fill" cx="28" cy="28" r="26" pathLength="1" />
      </Ring>
      <Icon name="arrow_upward" />
    </Button>
  );
}
