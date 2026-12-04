import type { Metadata } from "next";
import { AuthColumn } from "../_components/AuthColumn";
import { AuthIntro } from "../login/_components/AuthIntro";
import { ForgotPasswordForm } from "./_components/ForgotPasswordForm";

export const metadata: Metadata = { title: "Forgot password" };

export default function ForgotPasswordPage() {
  return (
    <AuthColumn>
      <AuthIntro title="Forgot your password?">
        Type your email and we'll send you a link to choose a new one.
      </AuthIntro>
      <ForgotPasswordForm />
    </AuthColumn>
  );
}
