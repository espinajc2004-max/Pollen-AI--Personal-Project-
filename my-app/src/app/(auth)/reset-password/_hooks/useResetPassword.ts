import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { postJson } from "@/lib/api";

export function useResetPassword() {
  const router = useRouter();
  return useMutation({
    mutationFn: (body: { token: string; password: string }) => postJson("/auth/password/reset", body),
    onSuccess: () => router.replace("/dashboard"),
  });
}
