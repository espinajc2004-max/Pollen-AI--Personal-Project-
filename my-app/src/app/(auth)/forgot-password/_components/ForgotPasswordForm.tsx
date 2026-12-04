"use client";

import Link from "next/link";
import { useForm } from "react-hook-form";
import styled from "styled-components";
import { Button } from "@/components/ui/actions/Button";
import { Fields } from "@/components/ui/forms/Field";
import { Input } from "@/components/ui/forms/Input";
import { Icon } from "@/components/ui/media/Icon";
import { Text } from "@/components/ui/typography/Text";
import { ApiError, errorMessage } from "@/lib/api";
import { MAX_LENGTH } from "@/lib/constants";
import { theme } from "@/lib/theme";
import { zodResolver } from "@/lib/zodResolver";
import { type ForgotPasswordValues, forgotPasswordSchema } from "../../schemas";
import { useForgotPassword } from "../_hooks/useForgotPassword";

const Submit = styled(Button)`
  width: 100%;
`;

const Sent = styled.div`
  display: grid;
  gap: 0.75rem;
  padding: 1.25rem;
  border: ${theme.border} solid ${theme.color.blue};
  border-radius: ${theme.radius.md};
  background: ${theme.color.blueTint};
  box-shadow: 0 ${theme.edge} 0 ${theme.color.blueDark};
`;

const SentTitle = styled(Text)`
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const Back = styled(Link)`
  display: inline-flex;
  align-items: center;
  justify-self: center;
  min-height: 2.75rem;
`;

export function ForgotPasswordForm() {
  const forgot = useForgotPassword();
  const {
    register,
    handleSubmit,
    setError,
    getValues,
    formState: { errors },
  } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    mode: "onSubmit",
    defaultValues: { email: "" },
  });

  const onValid = (values: ForgotPasswordValues) =>
    forgot.mutate(values, {
      onError: (error) => {
        const message = error instanceof ApiError && error.fields?.email?.[0];
        setError("email", { message: message || errorMessage(error) });
      },
    });

  if (forgot.isSuccess) {
    return (
      <Sent role="status">
        <SentTitle as="h2" $variant="h4">
          <Icon name="mail" filled color="blueDark" />
          Check your email
        </SentTitle>
        <Text>
          If <strong>{getValues("email")}</strong> has an account, we sent it a link to choose a new password. The link
          works once, for 1 hour. Not there? Check your spam folder.
        </Text>
        <Back href="/login">Back to log in</Back>
      </Sent>
    );
  }

  return (
    <form noValidate aria-busy={forgot.isPending} onSubmit={handleSubmit(onValid)}>
      <Fields disabled={forgot.isPending}>
        <Input
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="Enter your email address"
          maxLength={MAX_LENGTH.email}
          error={errors.email?.message}
          {...register("email")}
        />
        <Submit type="submit" loading={forgot.isPending}>
          <Icon name="mail" />
          Send reset link
        </Submit>
        <Back href="/login">Back to log in</Back>
      </Fields>
    </form>
  );
}
