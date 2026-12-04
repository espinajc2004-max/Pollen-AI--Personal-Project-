import type { Metadata } from "next";
import Link from "next/link";
import { AuthColumn } from "../_components/AuthColumn";
import { AuthIntro } from "./_components/AuthIntro";
import { LoginForm } from "./_components/LoginForm";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <AuthColumn>
      <AuthIntro title="Welcome">
        New to Pollen? <Link href="/sign-up">Sign up</Link>
      </AuthIntro>
      <LoginForm />
    </AuthColumn>
  );
}
