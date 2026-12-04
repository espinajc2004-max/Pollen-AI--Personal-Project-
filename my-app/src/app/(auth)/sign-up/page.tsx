import type { Metadata } from "next";
import styled from "styled-components";
import { SignupForm } from "./_components/SignupForm";
import { SignupIntro } from "./_components/SignupIntro";

export const metadata: Metadata = { title: "Sign up" };

const Split = styled.div`
  display: grid;
  gap: 1.5rem;
  width: 100%;
  max-width: 27.5rem;

  @media (min-width: 48rem) {
    max-width: 40rem;
    align-self: center;
  }

  @media (min-width: 64rem) {
    max-width: 60rem;
    grid-template-columns: 1fr 1.5fr;
    align-items: start;
    gap: 4rem;
  }
`;

export default function SignupPage() {
  return (
    <Split>
      <SignupIntro />
      <SignupForm />
    </Split>
  );
}
