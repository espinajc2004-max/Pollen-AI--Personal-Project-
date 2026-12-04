import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ChangePasswordValues, ProfileValues } from "@/app/(auth)/schemas";
import { ApiError, getJson, patchJson, postJson } from "@/lib/api";

export type Me = {
  firstName: string;
  lastName: string | null;
  email: string;
  emailVerified: boolean;
};

export const ME = ["me"];

export const useMe = () =>
  useQuery({
    queryKey: ME,
    queryFn: () => getJson<Me>("/auth/me"),
    staleTime: Number.POSITIVE_INFINITY,
  });

export const fullName = (me: Me) => [me.firstName, me.lastName].filter(Boolean).join(" ");
export const initials = (me: Me) =>
  [me.firstName, me.lastName]
    .map((part) => part?.[0] ?? "")
    .join("")
    .toUpperCase();

export function useUpdateMe() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: ProfileValues) => patchJson<Me>("/auth/me", body),
    onSuccess: (me) => queryClient.setQueryData(ME, me),
  });
}

export function useResendVerification() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => postJson("/auth/email/verification"),
    onError: (error) => {
      if (error instanceof ApiError && error.errorCode === "EMAIL_ALREADY_VERIFIED") {
        queryClient.invalidateQueries({ queryKey: ME });
      }
    },
  });
}

export const useChangePassword = () =>
  useMutation({
    mutationFn: ({ currentPassword, password }: ChangePasswordValues) =>
      postJson("/auth/password", { currentPassword, password }),
  });
