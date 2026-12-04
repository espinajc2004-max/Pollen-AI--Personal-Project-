"use client";

import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import styled from "styled-components";
import { Button } from "@/components/ui/actions/Button";
import { Fields } from "@/components/ui/forms/Field";
import { PasswordInput } from "@/components/ui/forms/PasswordInput";
import { Icon } from "@/components/ui/media/Icon";
import { Text } from "@/components/ui/typography/Text";
import { ApiError, errorMessage } from "@/lib/api";
import { MAX_LENGTH } from "@/lib/constants";
import { theme } from "@/lib/theme";
import { zodResolver } from "@/lib/zodResolver";
import { PASSWORD_HINT, type ResetPasswordValues, resetPasswordSchema } from "../../schemas";
import { useResetPassword } from "../_hooks/useResetPassword";

const Submit = styled(Button)`
  width: 100%;
`;

const Dead = styled.div`
  display: grid;
  gap: 0.5rem;
  padding: 1rem;
  border: ${theme.border} solid ${theme.color.pink};
  border-radius: ${theme.radius.md};
  background: ${theme.color.pinkTint};
`;

const DeadTitle = styled(Text)`
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

export function ResetPasswordForm() {
  const reset = useResetPassword();
  const [deadLink, setDeadLink] = useState(false);
  const {
    register,
    handleSubmit,
    setValue,
    setError,
    formState: { errors },
  } = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    mode: "onSubmit",
    defaultValues: { password: "", confirmPassword: "" },
  });

  const clearPasswords = () => {
    setValue("password", "");
    setValue("confirmPassword", "");
  };

  const busy = reset.isPending || reset.isSuccess;

  const onValid = ({ password }: ResetPasswordValues) => {
    setDeadLink(false);
    const token = new URLSearchParams(window.location.search).get("token") ?? "";
    reset.mutate(
      { token, password },
      {
        onError: (error) => {
          clearPasswords();
          if (error instanceof ApiError && (error.errorCode === "INVALID_LINK" || error.fields?.token)) {
            setDeadLink(true);
          } else if (error instanceof ApiError && error.fields?.password) {
            setError("password", { message: error.fields.password[0] });
          } else {
            setError("password", { message: errorMessage(error) });
          }
        },
      },
    );
  };

  return (
    <form noValidate aria-busy={busy} onSubmit={handleSubmit(onValid, clearPasswords)}>
      <Fields disabled={busy}>
        {deadLink && (
          <Dead role="alert">
            <DeadTitle $weight="bold">
              <Icon name="error" filled color="pinkDark" />
              This link has expired or was already used.
            </DeadTitle>
            <Text>
              Reset links work once, for 1 hour. <Link href="/forgot-password">Send a new link</Link>
            </Text>
          </Dead>
        )}
        <PasswordInput
          label="New password"
          autoComplete="new-password"
          placeholder="Enter your new password"
          hint={PASSWORD_HINT}
          maxLength={MAX_LENGTH.password}
          error={errors.password?.message}
          {...register("password")}
        />
        <PasswordInput
          label="Confirm new password"
          autoComplete="new-password"
          placeholder="Repeat your new password"
          maxLength={MAX_LENGTH.password}
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />
        <Submit type="submit" loading={busy}>
          <Icon name="lock" />
          Save new password
        </Submit>
      </Fields>
    </form>
  );
}
