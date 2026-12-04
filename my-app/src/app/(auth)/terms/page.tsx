import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import styled from "styled-components";
import { Text } from "@/components/ui/typography/Text";
import { theme } from "@/lib/theme";

export const metadata: Metadata = { title: "Terms of Service" };

const UPDATED = "October 29, 2026";
const CONTACT = "[your support email]";

const Page = styled.article`
  display: grid;
  gap: 1.5rem;
  width: 100%;
  max-width: 45rem;

  @media (min-width: 48rem) {
    gap: 2rem;
    padding-top: 1rem;
  }
`;

const Intro = styled.header`
  display: grid;
  gap: 0.5rem;
  text-align: center;
`;

const Updated = styled(Text)`
  justify-self: center;
  padding: 0.25rem 0.75rem;
  border: ${theme.border} solid ${theme.color.border};
  border-radius: ${theme.radius.pill};
`;

const Section = styled.section`
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 0.25rem 1rem;
  padding: 1.25rem 1rem;
  border: ${theme.border} solid ${theme.color.border};
  border-radius: ${theme.radius.md};
  box-shadow: 0 ${theme.edge} 0 ${theme.color.border};

  > * {
    grid-column: 2;
  }

  > [aria-hidden] {
    grid-column: 1;
    grid-row: 1 / span 2;
  }

  ul {
    margin: 0;
  }

  @media (min-width: 48rem) {
    padding: 1.5rem;
  }
`;

const COLORS = ["blue", "green", "orange", "pink", "purple", "teal", "indigo", "red"] as const;

const Badge = styled.span<{ $color: (typeof COLORS)[number] }>`
  display: grid;
  place-items: center;
  width: 2.5rem;
  height: 2.5rem;
  border-radius: ${theme.radius.pill};
  background: ${(p) => theme.color[`${p.$color}Tint`]};
  color: ${(p) => theme.color[`${p.$color}Dark`]};
  font-weight: ${theme.weight.heavy};
`;

const Back = styled(Link)`
  display: inline-flex;
  align-items: center;
  justify-self: center;
  min-height: 2.75rem;
`;

const SECTIONS: { title: string; body: ReactNode }[] = [
  {
    title: "Using Pollen",
    body: (
      <Text>
        Pollen helps you study: practice tests, flashcards, notes and your class schedule. By making an account or using
        Pollen, you agree to these terms. If you don't agree, please don't use Pollen.
      </Text>
    ),
  },
  {
    title: "Your account",
    body: (
      <ul>
        <li>Use your real name and an email address you can open. We send account links there.</li>
        <li>Keep your password to yourself. You're responsible for what happens in your account.</li>
        <li>One account per person. Don't sign in to someone else's.</li>
        <li>If you're under 18, ask a parent or guardian before you sign up.</li>
      </ul>
    ),
  },
  {
    title: "Your files and notes",
    body: (
      <>
        <Text>
          What you upload or write (documents, photos of your schedule, notes) stays yours. You let us store it and work
          with it only to run Pollen for you, for example to read a PDF and make a practice test from it.
        </Text>
        <Text>Only upload things you're allowed to share, and nothing illegal or harmful.</Text>
      </>
    ),
  },
  {
    title: "AI-made content",
    body: (
      <>
        <Text>
          Pollen uses AI to make questions, flashcards and summaries from your files. To do that, the text of your files
          is sent to an AI service we use. AI can get things wrong, so always check against your own lessons.
        </Text>
        <Text>Pollen helps you study. It doesn't replace your teachers or your school's materials.</Text>
      </>
    ),
  },
  {
    title: "Play fair",
    body: (
      <ul>
        <li>Don't use Pollen to cheat on a test or assignment where your school doesn't allow it.</li>
        <li>Don't try to break into, overload or copy Pollen, or other people's accounts.</li>
        <li>Don't use Pollen to spam, bully or harm anyone.</li>
      </ul>
    ),
  },
  {
    title: "Changes and downtime",
    body: (
      <Text>
        We keep improving Pollen, so features can change or go away. We try to keep it running, but it may sometimes be
        down or lose data, so keep your own copy of anything important.
      </Text>
    ),
  },
  {
    title: "Ending your account",
    body: (
      <Text>
        You can stop using Pollen at any time, and ask us to delete your account at {CONTACT}. We may suspend or close
        an account that breaks these terms.
      </Text>
    ),
  },
  {
    title: "Updates to these terms",
    body: (
      <Text>
        If we change these terms, we'll update the date at the top. Using Pollen after a change means you accept the new
        terms. These terms follow the laws of the Philippines. Questions? Write to us at {CONTACT}.
      </Text>
    ),
  },
];

export default function TermsPage() {
  return (
    <Page>
      <Intro>
        <Text as="h1">Terms of Service</Text>
        <Text>The rules for using Pollen, in plain words.</Text>
        <Updated $variant="small" $tone="muted" $weight="bold">
          Last updated {UPDATED}
        </Updated>
      </Intro>
      {SECTIONS.map(({ title, body }, i) => (
        <Section key={title} aria-labelledby={`terms-${i}`}>
          <Badge $color={COLORS[i % COLORS.length]} aria-hidden>
            {i + 1}
          </Badge>
          <Text as="h2" id={`terms-${i}`} $variant="h4">
            {title}
          </Text>
          {body}
        </Section>
      ))}
      <Back href="/sign-up">Back to sign up</Back>
    </Page>
  );
}
