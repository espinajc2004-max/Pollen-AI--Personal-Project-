import type { ComponentProps } from "react";
import styled from "styled-components";
import { theme } from "@/lib/theme";
import { controlStyles, Field, type FieldProps } from "./Field";

const Control = styled.select`
  ${controlStyles}
  appearance: none;
  padding-right: 48px;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' fill='none' stroke='%236B6B6B' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m3 6 5 5 5-5'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 16px center;
  cursor: pointer;

  option {
    color: ${theme.color.ink};
    font-weight: ${theme.weight.semibold};
  }

  option:disabled {
    color: ${theme.color.muted};
    font-weight: ${theme.weight.regular};
  }

  @supports (appearance: base-select) {
    &,
    &::picker(select) {
      appearance: base-select;
    }

    &:open {
      border-color: ${theme.color.blue};
      background-color: ${theme.color.surface};
    }

    &::picker-icon {
      display: none;
    }

    &::picker(select) {
      position-try-order: normal;
      max-height: 320px;
      margin-top: 8px;
      font-family: ${theme.font.body};
      padding: 8px;
      border: ${theme.border} solid ${theme.color.border};
      border-radius: ${theme.radius.md};
      background: ${theme.color.surface};
      box-shadow: 0 ${theme.edge} 0 ${theme.color.border};
    }

    option {
      gap: 8px;
      padding: 10px 12px;
      border-radius: ${theme.radius.sm};
      cursor: pointer;
    }

    option:hover,
    option:focus-visible {
      outline: none;
      background: ${theme.color.surfaceAlt};
    }

    option:checked {
      background: ${theme.color.blueTint};
      color: ${theme.color.blueDark};
    }

    option::checkmark {
      color: ${theme.color.blueDark};
    }

    option:disabled {
      cursor: default;
    }

    optgroup {
      padding-top: 8px;
      color: ${theme.color.muted};
      font-size: ${theme.text.small};
      font-weight: ${theme.weight.heavy};
      text-transform: uppercase;
      letter-spacing: 0.06em;
    }

    optgroup option {
      font-size: ${theme.text.body};
      text-transform: none;
      letter-spacing: normal;
    }
  }
`;

type SelectProps = ComponentProps<"select"> &
  FieldProps & {
    placeholder?: string;
  };

export function Select({ label, hint, error, id, placeholder, children, ...props }: SelectProps) {
  const startEmpty = placeholder && props.value === undefined && props.defaultValue === undefined;

  return (
    <Field label={label} hint={hint} error={error} id={id}>
      {(a11y) => (
        <Control {...a11y} defaultValue={startEmpty ? "" : undefined} {...props}>
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {children}
        </Control>
      )}
    </Field>
  );
}
