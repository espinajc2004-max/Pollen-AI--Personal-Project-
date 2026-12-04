import { type ReactNode, useId } from "react";
import styled, { css } from "styled-components";
import { theme } from "@/lib/theme";

export type FieldProps = {
  label: string;
  hint?: string;
  error?: string;
  id?: string;
};

export type ControlA11y = {
  id: string;
  "aria-invalid"?: true;
  "aria-describedby"?: string;
  "aria-labelledby"?: string;
};

export const Fields = styled.fieldset<{ $gap?: string; $wideGap?: string }>`
  display: grid;
  gap: ${(p) => p.$gap ?? "1.5rem"};
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;

  @media (min-width: 48rem) {
    gap: ${(p) => p.$wideGap ?? p.$gap ?? "1.5rem"};
  }
`;

export const controlStyles = css`
  width: 100%;
  min-height: 48px;
  padding: 12px 16px;
  border: ${theme.border} solid ${theme.color.border};
  border-radius: ${theme.radius.md};
  background-color: ${theme.color.surfaceAlt};
  color: ${theme.color.ink};
  font-family: ${theme.font.body};
  font-size: ${theme.text.body};
  font-weight: ${theme.weight.semibold};
  line-height: ${theme.leading.tight};

  &::placeholder {
    color: ${theme.color.muted};
    font-weight: ${theme.weight.regular};
  }

  &:has(> option[value=""]:checked) {
    color: ${theme.color.muted};
    font-weight: ${theme.weight.regular};
  }

  &:focus-visible {
    border-color: ${theme.color.blue};
    background-color: ${theme.color.surface};
    outline: 3px solid ${theme.color.blueTint};
  }

  &[aria-invalid="true"] {
    border-color: ${theme.color.pink};
    background-color: ${theme.color.surface};
  }

  &[aria-invalid="true"]:focus-visible {
    outline-color: ${theme.color.pinkTint};
  }

  &:disabled {
    border-color: ${theme.color.disabled};
    background-color: ${theme.color.disabled};
    color: ${theme.color.muted};
    cursor: not-allowed;
  }
`;

const Wrap = styled.div`
  display: grid;
  gap: 8px;
`;

const InlineWrap = styled.div`
  display: grid;
  grid-template-columns: auto 1fr;
  align-items: start;
  gap: 12px;

  &:has(input:disabled) label {
    color: ${theme.color.muted};
    cursor: not-allowed;
  }
`;

const InlineText = styled.div`
  display: grid;
  gap: 4px;
  padding-top: 3px;

  label {
    cursor: pointer;
  }
`;

const Label = styled.label`
  color: ${theme.color.ink};
  font-weight: ${theme.weight.bold};
`;

const Hint = styled.p`
  color: ${theme.color.muted};
  font-size: ${theme.text.small};
`;

const ErrorText = styled.p`
  color: ${theme.color.pinkDark};
  font-size: ${theme.text.small};
  font-weight: ${theme.weight.bold};
`;

export function Field({
  label,
  hint,
  error,
  id,
  inline,
  group,
  children,
}: FieldProps & {
  inline?: boolean;
  group?: boolean;
  children: (control: ControlA11y) => ReactNode;
}) {
  const autoId = useId();
  const controlId = id ?? autoId;
  const labelId = `${controlId}-label`;
  const hintId = hint ? `${controlId}-hint` : undefined;
  const errorId = error ? `${controlId}-error` : undefined;

  const labelEl = group ? (
    <Label as="span" id={labelId}>
      {label}
    </Label>
  ) : (
    <Label htmlFor={controlId}>{label}</Label>
  );
  const control = children({
    id: controlId,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": [hintId, errorId].filter(Boolean).join(" ") || undefined,
    "aria-labelledby": group ? labelId : undefined,
  });
  const notes = (
    <>
      {hint && <Hint id={hintId}>{hint}</Hint>}
      {error && <ErrorText id={errorId}>{error}</ErrorText>}
    </>
  );

  if (inline) {
    return (
      <InlineWrap>
        {control}
        <InlineText>
          {labelEl}
          {notes}
        </InlineText>
      </InlineWrap>
    );
  }

  return (
    <Wrap>
      {labelEl}
      {control}
      {notes}
    </Wrap>
  );
}
