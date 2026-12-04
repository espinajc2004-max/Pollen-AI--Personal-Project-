"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { type ChangePasswordValues, changePasswordSchema, PASSWORD_HINT } from "@/app/(auth)/schemas";
import { Fields } from "@/components/ui/forms/Field";
import { PasswordInput } from "@/components/ui/forms/PasswordInput";
import { ApiError, errorMessage } from "@/lib/api";
import { MAX_LENGTH } from "@/lib/constants";
import { zodResolver } from "@/lib/zodResolver";
import type { useChangePassword } from "../_hooks/useMe";

const FIELDS = ["currentPassword", "password", "confirmPassword"] as const;

type Props = {
  id: string;
  change: ReturnType<typeof useChangePassword>;
  onDone: (notice: string) => void;
};

export function ChangePasswordForm({ id, change, onDone }: Props) {
  const {
    register,
    handleSubmit,
    setError,
    setFocus,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    mode: "onSubmit",
    defaultValues: { currentPassword: "", password: "", confirmPassword: "" },
  });

  useEffect(() => setFocus("currentPassword"), [setFocus]);

  const clearPasswords = () => {
    for (const name of FIELDS) setValue(name, "");
  };

  const onValid = (values: ChangePasswordValues) =>
    change.mutateAsync(values).then(
      () => onDone("Password changed. Your other devices were logged out."),
      (error: Error) => {
        clearPasswords();
        if (error instanceof ApiError && error.fields) {
          for (const [name, messages] of Object.entries(error.fields)) {
            setError(name as keyof ChangePasswordValues, {
              message: messages[0],
            });
          }
        } else if (error instanceof ApiError && error.errorCode === "WRONG_PASSWORD") {
          setError("currentPassword", {
            message: "Your current password is wrong.",
          });
        } else if (error instanceof ApiError && error.errorCode === "SAME_PASSWORD") {
          setError("password", {
            message: "Choose a password different from your current one.",
          });
        } else {
          setError("currentPassword", { message: errorMessage(error) });
        }
      },
    );

  return (
    <form id={id} noValidate aria-busy={isSubmitting} onSubmit={handleSubmit(onValid, clearPasswords)}>
      <Fields $gap="1rem" disabled={isSubmitting}>
        <PasswordInput
          label="Current password"
          placeholder="Enter your current password"
          autoComplete="current-password"
          maxLength={MAX_LENGTH.password}
          error={errors.currentPassword?.message}
          {...register("currentPassword")}
        />
        <PasswordInput
          label="New password"
          placeholder="Enter your new password"
          hint={PASSWORD_HINT}
          autoComplete="new-password"
          maxLength={MAX_LENGTH.password}
          error={errors.password?.message}
          {...register("password")}
        />
        <PasswordInput
          label="Confirm new password"
          placeholder="Repeat your new password"
          autoComplete="new-password"
          maxLength={MAX_LENGTH.password}
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />
      </Fields>
    </form>
  );
}
