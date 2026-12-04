"use client";

import { type ComponentProps, useState } from "react";
import styled from "styled-components";
import { Icon } from "@/components/ui/media/Icon";
import { theme } from "@/lib/theme";
import { controlStyles, Field, type FieldProps } from "./Field";

const Wrap = styled.div`
  position: relative;
`;

const Control = styled.input`
  ${controlStyles}
  padding-right: 3.5rem;
`;

const Toggle = styled.button`
  position: absolute;
  top: 0.25rem;
  right: 0.25rem;
  display: grid;
  place-items: center;
  width: 2.5rem;
  height: 2.5rem;
  border: 0;
  border-radius: ${theme.radius.sm};
  background: none;
  color: ${theme.color.muted};
  cursor: pointer;

  &:hover {
    background: ${theme.color.blueTint};
    color: ${theme.color.blueDark};
  }

  &:focus-visible {
    outline: 3px solid ${theme.color.blueDark};
  }
`;

type PasswordInputProps = Omit<ComponentProps<"input">, "type"> & FieldProps;

export function PasswordInput({ label, hint, error, id, maxLength = 255, ...props }: PasswordInputProps) {
  const [visible, setVisible] = useState(false);
  return (
    <Field label={label} hint={hint} error={error} id={id}>
      {(a11y) => (
        <Wrap>
          <Control {...a11y} {...props} type={visible ? "text" : "password"} maxLength={maxLength} />
          <Toggle type="button" aria-label="Show password" aria-pressed={visible} onClick={() => setVisible(!visible)}>
            <Icon name={visible ? "visibility_off" : "visibility"} size="sm" />
          </Toggle>
        </Wrap>
      )}
    </Field>
  );
}
