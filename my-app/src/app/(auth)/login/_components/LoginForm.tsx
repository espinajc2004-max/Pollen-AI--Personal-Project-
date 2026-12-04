"use client";

import Link from "next/link";
import { useRef } from "react";
import { useForm } from "react-hook-form";
import styled from "styled-components";
import { Button } from "@/components/ui/actions/Button";
import { toast } from "@/components/ui/feedback/Toast";
import { Checkbox } from "@/components/ui/forms/Checkbox";
import { Fields } from "@/components/ui/forms/Field";
import { Input } from "@/components/ui/forms/Input";
import { PasswordInput } from "@/components/ui/forms/PasswordInput";
import { Icon } from "@/components/ui/media/Icon";
import { ApiError, errorMessage } from "@/lib/api";
import { MAX_LENGTH } from "@/lib/constants";
import { zodResolver } from "@/lib/zodResolver";
import { type LoginValues, loginSchema } from "../../schemas";
import { useSignIn } from "../_hooks/useSignIn";

const Submit = styled(Button)`
  width: 100%;
`;

const Options = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;

  > a {
    display: inline-flex;
    align-items: center;
    min-height: 2.75rem;
  }
`;

export function LoginForm() {
  const signIn = useSignIn();
  const {
    register,
    handleSubmit,
    setValue,
    setError,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    mode: "onSubmit",
    defaultValues: { email: "", password: "", remember: true },
  });

  const clearPassword = () => setValue("password", "");

  const busy = signIn.isPending || signIn.isSuccess;

  const failToast = useRef<number | undefined>(undefined);

  const onValid = ({ email, password }: LoginValues) => {
    if (failToast.current !== undefined) toast.dismiss(failToast.current);
    signIn.mutate(
      { email, password },
      {
        onError: (error) => {
          clearPassword();
          let message: string;
          if (error instanceof ApiError && error.fields) {
            for (const [name, messages] of Object.entries(error.fields)) {
              setError(name as keyof LoginValues, { message: messages[0] });
            }
            message = "Check the fields marked in red.";
          } else {
            const wrong = error instanceof ApiError && error.errorCode === "INVALID_CREDENTIALS";
            message = wrong ? "Wrong email or password." : errorMessage(error);
            setError("password", { message });
          }
          failToast.current = toast.error("Log in failed", message, {
            position: "top-right",
          });
        },
      },
    );
  };

  return (
    <form noValidate aria-busy={busy} onSubmit={handleSubmit(onValid, clearPassword)}>
      <Fields $wideGap="1.25rem" disabled={busy}>
        <Input
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="Enter your email address"
          maxLength={MAX_LENGTH.email}
          error={errors.email?.message}
          {...register("email")}
        />
        <PasswordInput
          label="Password"
          autoComplete="current-password"
          placeholder="Enter your password"
          maxLength={MAX_LENGTH.password}
          error={errors.password?.message}
          {...register("password")}
        />
        <Submit type="submit" loading={busy}>
          <Icon name="lock" />
          Log in
        </Submit>
        <Options>
          <Checkbox label="Remember me" {...register("remember")} />
          <Link href="/forgot-password">Trouble logging in?</Link>
        </Options>
      </Fields>
    </form>
  );
}
