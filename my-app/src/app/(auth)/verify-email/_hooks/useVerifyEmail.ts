import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ME } from "@/app/(protected)/_hooks/useMe";
import { postJson } from "@/lib/api";

export function useVerifyEmail() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (token: string) => postJson("/auth/email/verify", { token }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ME }),
  });
}
