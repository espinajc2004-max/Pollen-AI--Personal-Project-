import { css } from "styled-components";

export const SPRING =
  "linear(0, 0.157 4.5%, 0.494 10.3%, 0.78 16.4%, 0.96 22.6%, 1.054 29.1%, 1.08 34.4%, 1.075 39.2%, 1.035 48.4%, 1.003 58.6%, 0.993 68.4%, 1)";

export const OPEN = "nav:is(:hover, :has(:focus-visible)):not(:has(dialog[open]))";

export const reveal = css`
  @media (min-width: 48rem) {
    white-space: nowrap;
    opacity: 0;
    translate: -0.5rem 0;

    ${OPEN} & {
      opacity: 1;
      translate: 0;
      transition-delay: calc(80ms + var(--i, 0) * 30ms);
    }
  }

  @media (min-width: 48rem) and (prefers-reduced-motion: no-preference) {
    transition:
      opacity 200ms ease-out,
      translate 400ms ${SPRING};
  }
`;
