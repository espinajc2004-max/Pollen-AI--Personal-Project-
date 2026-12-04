import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { postJson } from "@/lib/api";

type SignUpBody = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
};

export function useSignUp() {
  const router = useRouter();
  return useMutation({
    mutationFn: (body: SignUpBody) => postJson("/auth/sign-up", body),
    onSuccess: () => router.replace("/dashboard"),
  });
}
