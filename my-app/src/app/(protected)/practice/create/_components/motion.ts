import { css, keyframes } from "styled-components";

const riseFrames = keyframes`
  from {
    opacity: 0;
    transform: translateY(0.5rem);
  }
`;

const fadeFrames = keyframes`
  from {
    opacity: 0;
  }
`;

const popFrames = keyframes`
  from {
    opacity: 0;
    transform: scale(0.4);
  }
  70% {
    transform: scale(1.15);
  }
`;

export const rise = css`
  @media (prefers-reduced-motion: no-preference) {
    animation: ${riseFrames} 220ms ease-out both;
  }
`;

export const fade = css`
  @media (prefers-reduced-motion: no-preference) {
    animation: ${fadeFrames} 300ms ease-out both;
  }
`;

export const pop = css`
  @media (prefers-reduced-motion: no-preference) {
    animation: ${popFrames} 260ms ease-out both;
  }
`;
