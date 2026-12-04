import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { postJson } from "@/lib/api";

type SignInBody = { email: string; password: string };

export function useSignIn() {
  const router = useRouter();
  return useMutation({
    mutationFn: (body: SignInBody) => postJson("/auth/sign-in", body),
    onSuccess: () => router.replace("/dashboard"),
  });
}
