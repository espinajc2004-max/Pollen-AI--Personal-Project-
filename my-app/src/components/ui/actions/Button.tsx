import type { ComponentProps, CSSProperties } from "react";
import styled, { css } from "styled-components";
import { Spinner } from "@/components/ui/feedback/Spinner";
import { theme } from "@/lib/theme";

const Base = styled.button`
  --bg: ${theme.color.blueDark};
  --fg: ${theme.color.surface};
  --edge: ${theme.color.blueEdge};
  --line: transparent;

  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  min-height: 2.75rem;
  padding: 0.5rem 1.25rem;
  border: ${theme.border} solid var(--line);
  border-radius: ${theme.radius.sm};
  background: var(--bg);
  color: var(--fg);
  box-shadow: 0 ${theme.edge} 0 var(--edge);
  font: inherit;
  font-size: ${theme.text.body};
  font-weight: ${theme.weight.heavy};
  line-height: ${theme.leading.tight};
  cursor: pointer;
  transition:
    transform 80ms ease,
    box-shadow 80ms ease,
    filter 80ms ease;

  &:hover {
    filter: brightness(1.05);
  }

  &:active:not(:disabled) {
    transform: translateY(${theme.edge});
    box-shadow: none;
  }

  &:focus-visible {
    outline: 3px solid ${theme.color.blueDark};
    outline-offset: 4px;
  }

  &[data-variant="secondary"] {
    --bg: ${theme.color.surface};
    --fg: ${theme.color.blueDark};
    --edge: ${theme.color.border};
    --line: ${theme.color.border};
  }

  &[data-variant="reward"] {
    --bg: ${theme.color.gold};
    --fg: ${theme.color.ink};
    --edge: ${theme.color.goldDark};
  }

  &[data-variant="update"] {
    --bg: ${theme.color.yellow};
    --fg: ${theme.color.ink};
    --edge: ${theme.color.yellowEdge};
  }

  &[data-variant="delete"] {
    --bg: ${theme.color.pinkDark};
    --fg: ${theme.color.surface};
    --edge: ${theme.color.pinkEdge};
  }

  &[data-loading] {
    cursor: progress;
    filter: none;
  }

  &:disabled:not([data-loading]) {
    --bg: ${theme.color.disabled};
    --fg: ${theme.color.muted};
    --edge: ${theme.color.disabled};
    --line: transparent;
    box-shadow: none;
    cursor: not-allowed;
    filter: none;
    transform: none;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

export const ButtonFace = Base;

export const iconButtonStyles = css`
  display: grid;
  place-items: center;
  flex: none;
  width: 2.75rem;
  height: 2.75rem;
  border: 0;
  border-radius: ${theme.radius.sm};
  background: transparent;
  color: ${theme.color.muted};
  cursor: pointer;

  &:hover {
    background: ${theme.color.surfaceAlt};
    color: ${theme.color.ink};
  }

  &:focus-visible {
    outline: 3px solid ${theme.color.blueDark};
  }
`;

export type ButtonVariant = "create" | "update" | "delete" | "primary" | "secondary" | "reward";

export type ButtonColors = { bg?: string; fg?: string; edge?: string };

const HiddenLabel = styled.span`
  opacity: 0;
`;

const SpinnerSlot = styled.span`
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
`;

type ButtonProps = ComponentProps<"button"> & {
  variant?: ButtonVariant;
  colors?: ButtonColors;
  loading?: boolean;
};

export function Button({
  variant = "primary",
  colors,
  type = "button",
  style,
  disabled,
  loading,
  children,
  ...props
}: ButtonProps) {
  const vars = colors &&
    !disabled && {
      "--bg": colors.bg,
      "--fg": colors.fg,
      "--edge": colors.edge,
    };
  return (
    <Base
      data-variant={variant}
      data-loading={loading ? "" : undefined}
      aria-busy={loading || undefined}
      type={type}
      disabled={disabled || loading}
      style={{ ...(vars as CSSProperties), ...style }}
      {...props}
    >
      {loading ? (
        <>
          <HiddenLabel>{children}</HiddenLabel>
          <SpinnerSlot>
            <Spinner decorative />
          </SpinnerSlot>
        </>
      ) : (
        children
      )}
    </Base>
  );
}
