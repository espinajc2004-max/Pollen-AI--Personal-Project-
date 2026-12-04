import { useMutation } from "@tanstack/react-query";
import { postJson } from "@/lib/api";

export const useForgotPassword = () =>
  useMutation({
    mutationFn: (body: { email: string }) => postJson("/auth/password/forgot", body),
  });
