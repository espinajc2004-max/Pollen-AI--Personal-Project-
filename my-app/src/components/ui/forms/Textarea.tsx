import type { ComponentProps } from "react";
import styled from "styled-components";
import { theme } from "@/lib/theme";
import { controlStyles, Field, type FieldProps } from "./Field";

const Control = styled.textarea`
  ${controlStyles}
  min-height: 120px;
  line-height: ${theme.leading.body};
  resize: vertical;
`;

const TEXTAREA_MAX = 2000;

export function Textarea({
  label,
  hint,
  error,
  id,
  maxLength = TEXTAREA_MAX,
  ...props
}: ComponentProps<"textarea"> & FieldProps) {
  return (
    <Field label={label} hint={hint} error={error} id={id}>
      {(a11y) => <Control {...a11y} {...props} maxLength={maxLength} />}
    </Field>
  );
}
