import type { ComponentProps } from "react";
import styled from "styled-components";
import { theme } from "@/lib/theme";
import { Field, type FieldProps } from "./Field";

const svg = (path: string, color: string) =>
  `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='%23${color}' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='${path}'/%3E%3C/svg%3E")`;
const check = "m3 8.5 3.5 3.5L13 4.5";
const cross = "M4 4l8 8M12 4l-8 8";

const Control = styled.input.attrs({ type: "checkbox" })`
  --on: ${theme.color.blue};
  --on-edge: ${theme.color.blueDark};
  --mark: ${svg(check, "FFFFFF")};
  --mark-disabled: ${svg(check, "6B6B6B")};

  appearance: none;
  flex-shrink: 0;
  width: 28px;
  height: 28px;
  margin: 0 0 2px;
  border: ${theme.border} solid ${theme.color.muted};
  border-radius: 8px;
  background: ${theme.color.surface} center / 18px no-repeat;
  box-shadow: 0 2px 0 ${theme.color.border};
  cursor: pointer;
  transition:
    background-color 80ms ease,
    border-color 80ms ease;

  &[data-variant="success"] {
    --on: ${theme.color.green};
    --on-edge: ${theme.color.greenDark};
  }

  &[data-variant="error"] {
    --on: ${theme.color.pink};
    --on-edge: ${theme.color.pinkDark};
    --mark: ${svg(cross, "FFFFFF")};
    --mark-disabled: ${svg(cross, "6B6B6B")};
  }

  &:checked {
    border-color: var(--on);
    background-color: var(--on);
    background-image: var(--mark);
    box-shadow: 0 2px 0 var(--on-edge);
  }

  &:focus-visible {
    outline: 3px solid ${theme.color.blueDark};
    outline-offset: 2px;
  }

  &[aria-invalid="true"]:enabled:not(:checked) {
    border-color: ${theme.color.pink};
    background-color: ${theme.color.pinkTint};
    box-shadow: 0 2px 0 ${theme.color.pinkDark};
  }

  &:disabled {
    border-color: ${theme.color.disabled};
    background-color: ${theme.color.disabled};
    box-shadow: none;
    cursor: not-allowed;
  }

  &:disabled:checked {
    background-image: var(--mark-disabled);
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

export type CheckboxVariant = "primary" | "success" | "error";

type CheckboxProps = Omit<ComponentProps<"input">, "type"> &
  FieldProps & {
    variant?: CheckboxVariant;
  };

export function Checkbox({ label, hint, error, id, variant = "primary", ...props }: CheckboxProps) {
  return (
    <Field label={label} hint={hint} error={error} id={id} inline>
      {(a11y) => <Control {...a11y} data-variant={variant} {...props} />}
    </Field>
  );
}
