import type { Metadata } from "next";
import styled from "styled-components";
import { Icon } from "@/components/ui/media/Icon";
import { Text } from "@/components/ui/typography/Text";
import { theme } from "@/lib/theme";
import { CreatePracticeForm } from "./_components/CreatePracticeForm";

export const metadata: Metadata = { title: "Create practice" };

export const ensureStatic = "navigation";

const Main = styled.main`
  display: grid;
  gap: 1rem;
  width: 100%;
  max-width: 27.5rem;
  margin: 0 auto;
  padding: 1rem;

  &:has(> form) {
    display: flex;
    flex-direction: column;
    contain: size;
  }

  @media (min-width: 64rem) {
    gap: 1.5rem;
    max-width: 90rem;
    padding: 1.5rem;
  }
`;

const Hero = styled.section`
  display: none;
  gap: 0.75rem;
  padding: 1.25rem;
  border: ${theme.border} solid ${theme.color.blueTint};
  border-radius: ${theme.radius.md};
  background: linear-gradient(135deg, ${theme.color.blueTint}, ${theme.color.surface} 70%);

  @media (min-width: 48rem) {
    display: grid;
  }

  @media (min-width: 64rem) {
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
    padding: 1rem 1.5rem;
  }
`;

const Eyebrow = styled(Text)`
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  justify-self: start;
  margin-bottom: 0.5rem;
  padding: 0.125rem 0.75rem;
  border-radius: ${theme.radius.pill};
  background: ${theme.color.surface};
  color: ${theme.color.blueDark};
`;

const Accent = styled.span`
  color: ${theme.color.blueDark};
`;

const Perks = styled.ul`
  display: grid;
  gap: 0.25rem;
  margin: 0;
  padding: 0;
  list-style: none;

  > li {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin: 0;
    font-size: ${theme.text.small};
    font-weight: ${theme.weight.bold};
  }

  @media (min-width: 80rem) {
    grid-auto-flow: column;
    gap: 1.5rem;
  }
`;

const PERKS = ["PDF, Word, PowerPoint or text", "Every answer shows its page", "Save them for later"];

export default function CreatePracticePage() {
  const hero = (
    <Hero aria-labelledby="create-hero">
      <div>
        <Eyebrow as="span" $variant="small" $weight="heavy">
          <Icon name="bolt" size="sm" filled />
          AI quiz maker
        </Eyebrow>
        <Text as="h2" id="create-hero" $variant="h3">
          Turn your notes into a <Accent>quiz</Accent> or <Accent>flashcards</Accent>
        </Text>
        <Text $variant="small" $tone="muted">
          Upload a file, pick the pages, and we write the questions or cards for you.
        </Text>
      </div>
      <Perks>
        {PERKS.map((perk) => (
          <li key={perk}>
            <Icon name="check_circle" size="sm" filled color="greenDark" />
            {perk}
          </li>
        ))}
      </Perks>
    </Hero>
  );

  return (
    <Main>
      <CreatePracticeForm hero={hero}>
        <Text $variant="small" $tone="muted">
          Your uploads are saved, so next time just pick one.
        </Text>
      </CreatePracticeForm>
    </Main>
  );
}
