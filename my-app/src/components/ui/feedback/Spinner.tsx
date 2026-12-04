import styled, { keyframes } from "styled-components";
import { theme } from "@/lib/theme";

const spin = keyframes`
  to {
    transform: rotate(360deg);
  }
`;

const Ring = styled.svg`
  --size: 24px;

  flex: none;
  width: var(--size);
  height: var(--size);
  animation: ${spin} 0.8s linear infinite;

  &[data-size="sm"] {
    --size: 16px;
  }

  &[data-size="lg"] {
    --size: 40px;
  }

  @media (prefers-reduced-motion: reduce) {
    animation-duration: 2.4s;
  }
`;

const Status = styled.span`
  display: inline-flex;
  color: ${theme.color.blue};
`;

const VisuallyHidden = styled.span`
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
`;

type SpinnerProps = {
  size?: "sm" | "md" | "lg";
  label?: string;
  decorative?: boolean;
};

export function Spinner({ size = "md", label = "Loading", decorative }: SpinnerProps) {
  const ring = (
    <Ring data-size={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="3" opacity="0.25" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </Ring>
  );
  if (decorative) return ring;
  return (
    <Status role="status">
      {ring}
      <VisuallyHidden>{label}</VisuallyHidden>
    </Status>
  );
}
