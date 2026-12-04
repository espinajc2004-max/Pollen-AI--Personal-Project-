"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { type ProfileValues, profileSchema } from "@/app/(auth)/schemas";
import { Fields } from "@/components/ui/forms/Field";
import { Input } from "@/components/ui/forms/Input";
import { ApiError, errorMessage } from "@/lib/api";
import { MAX_LENGTH } from "@/lib/constants";
import { zodResolver } from "@/lib/zodResolver";
import type { Me, useUpdateMe } from "../_hooks/useMe";

type Props = {
  id: string;
  me: Me;
  update: ReturnType<typeof useUpdateMe>;
  onDone: (notice: string) => void;
};

export function EditProfileForm({ id, me, update, onDone }: Props) {
  const {
    register,
    handleSubmit,
    setError,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    mode: "onSubmit",
    defaultValues: { firstName: me.firstName, lastName: me.lastName ?? "" },
  });

  useEffect(() => setFocus("firstName"), [setFocus]);

  const onValid = (values: ProfileValues) =>
    update.mutateAsync(values).then(
      () => onDone("Profile saved."),
      (error: Error) => {
        if (error instanceof ApiError && error.fields) {
          for (const [name, messages] of Object.entries(error.fields)) {
            setError(name as keyof ProfileValues, { message: messages[0] });
          }
          return;
        }
        setError("firstName", { message: errorMessage(error) });
      },
    );

  return (
    <form id={id} noValidate aria-busy={isSubmitting} onSubmit={handleSubmit(onValid)}>
      <Fields $gap="1rem" disabled={isSubmitting}>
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
      </Fields>
    </form>
  );
}
