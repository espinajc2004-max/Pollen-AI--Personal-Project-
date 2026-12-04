"use client";

import Link from "next/link";
import { useForm } from "react-hook-form";
import styled from "styled-components";
import { Button } from "@/components/ui/actions/Button";
import { Checkbox } from "@/components/ui/forms/Checkbox";
import { Fields } from "@/components/ui/forms/Field";
import { Input } from "@/components/ui/forms/Input";
import { PasswordInput } from "@/components/ui/forms/PasswordInput";
import { Text } from "@/components/ui/typography/Text";
import { ApiError, errorMessage } from "@/lib/api";
import { MAX_LENGTH } from "@/lib/constants";
import { zodResolver } from "@/lib/zodResolver";
import { PASSWORD_HINT, type SignupValues, signupSchema } from "../../schemas";
import { useSignUp } from "../_hooks/useSignUp";

const Pair = styled.div`
  display: grid;
  gap: 1.5rem;
  align-items: start;

  @media (min-width: 48rem) {
    grid-template-columns: 1fr 1fr;
    gap: 1rem;
  }
`;

const Policy = styled.div`
  display: grid;
  gap: 0.25rem;

  @media (min-width: 48rem) {
    gap: 0;
  }
`;

const PolicyLinks = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0 1rem;
  margin-left: 2.5rem;

  > a {
    display: inline-flex;
    align-items: center;
    min-height: 2.75rem;
  }

  @media (min-width: 48rem) {
    > a {
      min-height: 2rem;
    }
  }
`;

const Submit = styled(Button)`
  width: 100%;
`;

export function SignupForm() {
  const signUp = useSignUp();
  const {
    register,
    handleSubmit,
    setValue,
    setError,
    formState: { errors },
  } = useForm<SignupValues>({
    resolver: zodResolver(signupSchema),
    mode: "onSubmit",
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      confirmPassword: "",
      privacy: false,
    },
  });

  const clearPasswords = () => {
    setValue("password", "");
    setValue("confirmPassword", "");
  };

  const busy = signUp.isPending || signUp.isSuccess;

  const onValid = ({ firstName, lastName, email, password }: SignupValues) =>
    signUp.mutate(
      { firstName, lastName, email, password },
      {
        onError: (error) => {
          clearPasswords();
          if (error instanceof ApiError && error.fields) {
            for (const [name, messages] of Object.entries(error.fields)) {
              setError(name as keyof SignupValues, { message: messages[0] });
            }
            return;
          }
          const taken = error instanceof ApiError && error.errorCode === "EMAIL_TAKEN";
          setError("email", {
            message: taken ? "An account with this email already exists. Log in instead." : errorMessage(error),
          });
        },
      },
    );

  return (
    <form noValidate aria-busy={busy} onSubmit={handleSubmit(onValid, clearPasswords)}>
      <Fields $wideGap="1rem" disabled={busy}>
        <Pair>
          <Input
            label="First name"
            placeholder="Enter your first name"
            autoComplete="given-name"
            maxLength={MAX_LENGTH.name}
            error={errors.firstName?.message}
            {...register("firstName")}
          />
          <Input
            label="Last name"
            placeholder="Enter your last name"
            autoComplete="family-name"
            maxLength={MAX_LENGTH.name}
            error={errors.lastName?.message}
            {...register("lastName")}
          />
        </Pair>
        <Input
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="Enter your email address"
          maxLength={MAX_LENGTH.email}
          error={errors.email?.message}
          {...register("email")}
        />
        <Pair>
          <PasswordInput
            label="Password"
            placeholder="Enter your password"
            hint={PASSWORD_HINT}
            autoComplete="new-password"
            maxLength={MAX_LENGTH.password}
            error={errors.password?.message}
            {...register("password")}
          />
          <PasswordInput
            label="Confirm password"
            placeholder="Repeat your password"
            autoComplete="new-password"
            maxLength={MAX_LENGTH.password}
            error={errors.confirmPassword?.message}
            {...register("confirmPassword")}
          />
        </Pair>
        <Policy>
          <Checkbox
            label="I agree to the Terms of Service and Privacy Policy"
            error={errors.privacy?.message}
            {...register("privacy")}
          />
          <PolicyLinks>
            <Text as={Link} href="/terms" $variant="small">
              Terms of Service
            </Text>
            <Text as={Link} href="/privacy" $variant="small">
              Privacy Policy
            </Text>
          </PolicyLinks>
        </Policy>
        <Submit type="submit" loading={busy}>
          Create account
        </Submit>
      </Fields>
    </form>
  );
}
