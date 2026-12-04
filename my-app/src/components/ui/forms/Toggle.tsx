import type { ComponentProps } from "react";
import styled from "styled-components";
import { theme } from "@/lib/theme";
import { Field, type FieldProps } from "./Field";

const Control = styled.input.attrs({ type: "checkbox", role: "switch" })`
  --knob: ${theme.color.muted};

  appearance: none;
  position: relative;
  flex-shrink: 0;
  width: 52px;
  height: 32px;
  margin: 0;
  border: ${theme.border} solid ${theme.color.muted};
  border-radius: ${theme.radius.pill};
  background: ${theme.color.surface};
  cursor: pointer;
  transition:
    background-color 120ms ease,
    border-color 120ms ease;

  &::before {
    content: "";
    position: absolute;
    top: 4px;
    left: 4px;
    width: 20px;
    height: 20px;
    border-radius: ${theme.radius.pill};
    background: var(--knob);
    transition: transform 120ms ease;
  }

  &:checked {
    --knob: ${theme.color.surface};
    border-color: ${theme.color.blue};
    background: ${theme.color.blue};
  }

  &:checked::before {
    transform: translateX(20px);
  }

  &:focus-visible {
    outline: 3px solid ${theme.color.blueDark};
    outline-offset: 2px;
  }

  &[aria-invalid="true"] {
    border-color: ${theme.color.pink};
  }

  &:disabled {
    --knob: ${theme.color.surface};
    border-color: ${theme.color.disabled};
    background: ${theme.color.disabled};
    cursor: not-allowed;
  }

  @media (prefers-reduced-motion: reduce) {
    &,
    &::before {
      transition: none;
    }
  }
`;

export function Toggle({
  label,
  hint,
  error,
  id,
  ...props
}: Omit<ComponentProps<"input">, "type" | "role"> & FieldProps) {
  return (
    <Field label={label} hint={hint} error={error} id={id} inline>
      {(a11y) => <Control {...a11y} {...props} />}
    </Field>
  );
}
