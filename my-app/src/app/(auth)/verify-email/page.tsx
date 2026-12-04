import type { Metadata } from "next";
import { AuthColumn } from "../_components/AuthColumn";
import { AuthIntro } from "../login/_components/AuthIntro";
import { VerifyEmailCard } from "./_components/VerifyEmailCard";

export const metadata: Metadata = { title: "Confirm your email" };

export default function VerifyEmailPage() {
  return (
    <AuthColumn>
      <AuthIntro title="Confirm your email">One tap and your account is verified.</AuthIntro>
      <VerifyEmailCard />
    </AuthColumn>
  );
}
