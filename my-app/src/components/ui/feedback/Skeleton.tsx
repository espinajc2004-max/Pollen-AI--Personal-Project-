import type { CSSProperties } from "react";
import styled, { keyframes } from "styled-components";
import { theme } from "@/lib/theme";

const pulse = keyframes`
  50% {
    opacity: 0.5;
  }
`;

const Bone = styled.span`
  display: block;
  flex: none;
  width: var(--w, 100%);
  max-width: 100%;
  height: var(--h, 0.75rem);
  border-radius: ${theme.radius.sm};
  background: ${theme.color.border};

  &[data-radius="md"] {
    border-radius: ${theme.radius.md};
  }

  &[data-radius="pill"] {
    border-radius: ${theme.radius.pill};
  }

  @media (prefers-reduced-motion: no-preference) {
    animation: ${pulse} 1.6s ease-in-out infinite;
  }
`;

type SkeletonProps = {
  width?: string;
  height?: string;
  radius?: "sm" | "md" | "pill";
};

export function Skeleton({ width, height, radius = "sm" }: SkeletonProps) {
  return <Bone aria-hidden="true" data-radius={radius} style={{ "--w": width, "--h": height } as CSSProperties} />;
}
