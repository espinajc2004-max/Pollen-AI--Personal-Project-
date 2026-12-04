import styled, { css } from "styled-components";
import { theme } from "@/lib/theme";

export type TextVariant = "display" | "h1" | "h2" | "h3" | "h4" | "lead" | "body" | "small";
export type TextTone = "ink" | "muted";
export type TextWeight = keyof typeof theme.weight;

type TextProps = {
  $variant?: TextVariant;
  $tone?: TextTone;
  $weight?: TextWeight;
};

const heading = (size: string) => css`
  font-size: ${size};
  font-weight: ${theme.weight.heavy};
  line-height: ${theme.leading.tight};
  text-wrap: balance;
`;

const variants: Record<TextVariant, ReturnType<typeof css>> = {
  display: heading(theme.text.display),
  h1: heading(theme.text.h1),
  h2: heading(theme.text.h2),
  h3: heading(theme.text.h3),
  h4: heading(theme.text.h4),
  lead: css`font-size: ${theme.text.lead};`,
  body: css`font-size: ${theme.text.body};`,
  small: css`font-size: ${theme.text.small};`,
};

export const Text = styled.p<TextProps>`
  ${(p) => p.$variant && variants[p.$variant]}
  ${(p) => p.$tone && `color: ${theme.color[p.$tone]};`}
  ${(p) => p.$weight && `font-weight: ${theme.weight[p.$weight]};`}
`;
