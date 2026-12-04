import { useMutation } from "@tanstack/react-query";
import { ApiError, postJson } from "@/lib/api";

export function useSignOut() {
  return useMutation({
    mutationFn: () =>
      postJson("/auth/sign-out").catch((error) => {
        if (!(error instanceof ApiError && error.errorCode === "NOT_SIGNED_IN")) throw error;
      }),
    onSuccess: () => window.location.replace("/login"),
  });
}
