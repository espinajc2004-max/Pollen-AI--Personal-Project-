"use client";

import type { ChangeEvent, ComponentProps, KeyboardEvent } from "react";
import styled from "styled-components";
import { controlStyles, Field, type FieldProps } from "./Field";

const Control = styled.input`
  ${controlStyles}
`;

const TEXT_MAX = 255;
const NUMBER_MAX = 15;
const TEXT_TYPES = ["text", "email", "password", "search", "tel", "url"];
const BLOCKED_KEYS = ["e", "E", "+"];

type InputProps = ComponentProps<"input"> &
  FieldProps & {
    decimals?: number;
  };

export function Input({
  label,
  hint,
  error,
  id,
  type = "text",
  maxLength,
  decimals = 2,
  step,
  onChange,
  onKeyDown,
  ...props
}: InputProps) {
  const isNumber = type === "number";
  const limit = maxLength ?? (isNumber ? NUMBER_MAX : TEXT_TYPES.includes(type) ? TEXT_MAX : undefined);

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (isNumber && (BLOCKED_KEYS.includes(e.key) || (decimals === 0 && e.key === "."))) {
      e.preventDefault();
    }
    onKeyDown?.(e);
  }

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const el = e.currentTarget;
    const decimalsCut =
      decimals === 0 ? el.value.replace(/\..*/, "") : el.value.replace(new RegExp(`(\\.\\d{${decimals}})\\d+`), "$1");
    const cut = decimalsCut.slice(0, limit);
    if (cut !== el.value) el.value = cut;
    onChange?.(e);
  }

  return (
    <Field label={label} hint={hint} error={error} id={id}>
      {(a11y) => (
        <Control
          {...a11y}
          {...props}
          type={type}
          maxLength={isNumber ? undefined : limit}
          step={step ?? (isNumber ? 10 ** -decimals : undefined)}
          onKeyDown={isNumber ? handleKeyDown : onKeyDown}
          onChange={isNumber ? handleChange : onChange}
        />
      )}
    </Field>
  );
}
