import type { Metadata } from "next";
import { AuthColumn } from "../_components/AuthColumn";
import { AuthIntro } from "../login/_components/AuthIntro";
import { ResetPasswordForm } from "./_components/ResetPasswordForm";

export const metadata: Metadata = { title: "Choose a new password" };

export default function ResetPasswordPage() {
  return (
    <AuthColumn>
      <AuthIntro title="Choose a new password">
        After this, you're logged in here and logged out everywhere else.
      </AuthIntro>
      <ResetPasswordForm />
    </AuthColumn>
  );
}
