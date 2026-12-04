import { createGlobalStyle } from "styled-components";
import { theme } from "@/lib/theme";

export const GlobalStyles = createGlobalStyle`
  body {
    background: ${theme.color.surface};
    color: ${theme.color.ink};
    font-family: ${theme.font.body};
    font-size: ${theme.text.body};
    line-height: ${theme.leading.body};
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }

  h1, h2, h3, h4 {
    font-weight: ${theme.weight.heavy};
    line-height: ${theme.leading.tight};
    text-wrap: balance;
  }

  h1 { font-size: ${theme.text.h1}; }
  h2 { font-size: ${theme.text.h2}; }
  h3 { font-size: ${theme.text.h3}; }
  h4 { font-size: ${theme.text.h4}; }

  p {
    max-width: 70ch;
    text-wrap: pretty;
  }

  small {
    font-size: ${theme.text.small};
  }

  strong, b {
    font-weight: ${theme.weight.bold};
  }

  ul, ol {
    padding-left: 1.5em;
  }

  li + li {
    margin-top: 4px;
  }

  li::marker {
    color: ${theme.color.blue};
    font-weight: ${theme.weight.heavy};
  }

  a {
    color: ${theme.color.blueDark};
    font-weight: ${theme.weight.bold};
    text-decoration-color: color-mix(in srgb, currentColor 45%, transparent);
    text-decoration-thickness: 1px;
    text-underline-offset: 0.125rem;
    transition:
      text-decoration-color 150ms ease,
      text-decoration-thickness 150ms ease,
      text-underline-offset 150ms ease;
  }

  a:hover,
  a:focus-visible {
    text-decoration-color: currentColor;
    text-decoration-thickness: 2px;
    text-underline-offset: 0.25rem;
  }

  @media (prefers-reduced-motion: reduce) {
    a {
      transition: none;
    }
  }

  code {
    padding: 2px 6px;
    border-radius: 6px;
    background: ${theme.color.surfaceAlt};
    font-family: ${theme.font.mono};
    font-size: 0.9em;
    overflow-wrap: anywhere;
  }
`;
