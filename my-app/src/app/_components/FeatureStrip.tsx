import type { CSSProperties, ReactNode } from "react";
import styled, { keyframes } from "styled-components";
import { Icon, type IconName } from "@/components/ui/media/Icon";
import { Text } from "@/components/ui/typography/Text";
import { theme } from "@/lib/theme";
import { Container } from "./Container";
import { CardsPreview, NotebookPreview, QuizPreview, SchedulePreview, TodoPreview } from "./FeaturePreviews";
import { SmoothLink } from "./SmoothLink";

const LINE = encodeURIComponent(theme.color.blueTint);

const slide = keyframes`
  to { translate: 0 -2rem; }
`;

const Band = styled.section`
  position: relative;
  isolation: isolate;
  overflow: hidden;
  border-block: ${theme.border} solid ${theme.color.border};
  background: ${theme.color.surface};

  &::before,
  &::after {
    content: "";
    position: absolute;
    z-index: -1;
  }

  &::before {
    inset: 0 0 -2rem;
    background: url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='2' height='32'><rect y='30' width='2' height='2' fill='${LINE}'/></svg>");

    @media (prefers-reduced-motion: no-preference) {
      animation: ${slide} 6s linear infinite;
    }
  }

  @media (min-width: 48rem) {
    &::after {
      inset-block: 0;
      left: 2.5rem;
      border-left: ${theme.border} solid ${theme.color.pinkTint};
    }
  }
`;

const Inner = styled(Container)`
  display: grid;
  gap: 2rem;
  padding-block: 2.5rem;

  @media (min-width: 64rem) {
    padding-block: 3.5rem;
  }
`;

const Head = styled.div`
  display: grid;
  justify-items: center;
  gap: 0.5rem;
  text-align: center;

  em {
    color: ${theme.color.blueDark};
    font-style: normal;
  }
`;

const Grid = styled.ul`
  display: grid;
  gap: 1rem;
  padding: 0;
  list-style: none;

  li + li {
    margin-top: 0;
  }

  @media (min-width: 40rem) {
    grid-template-columns: repeat(2, 1fr);

    li:first-child {
      grid-column: span 2;
    }
  }

  @media (min-width: 64rem) {
    grid-template-columns: repeat(6, 1fr);
    gap: 1.5rem;

    li {
      grid-column: span 2;
    }

    li:nth-child(-n + 2) {
      grid-column: span 3;
    }
  }
`;

const Stage = styled.div`
  display: grid;
  place-items: center;
  min-height: 10rem;
  padding: 1rem;
  overflow: hidden;
  border-radius: ${theme.radius.sm};
  background: var(--tint);
`;

const Tile = styled.span`
  display: grid;
  place-items: center;
  width: 2.75rem;
  height: 2.75rem;
  border-radius: ${theme.radius.sm};
  background: var(--fill);
  box-shadow: 0 ${theme.edge} 0 var(--dark);
  color: var(--on);
`;

const Arrow = styled.span`
  display: grid;
  place-items: center;
  width: 2.25rem;
  height: 2.25rem;
  border: ${theme.border} solid ${theme.color.border};
  border-radius: ${theme.radius.pill};
  color: ${theme.color.muted};
`;

const Card = styled(SmoothLink)`
  display: grid;
  grid-template-rows: 1fr auto;
  gap: 0.75rem;
  height: 100%;
  padding: 0.5rem 0.5rem 0.75rem;
  border: ${theme.border} solid ${theme.color.border};
  border-radius: ${theme.radius.md};
  background: ${theme.color.surface};
  box-shadow: 0 ${theme.edge} 0 ${theme.color.border};
  color: ${theme.color.ink};
  text-decoration: none;

  @media (prefers-reduced-motion: no-preference) {
    transition:
      translate 150ms ease,
      border-color 150ms ease,
      box-shadow 150ms ease;
  }

  &:hover {
    translate: 0 -0.25rem;
    border-color: var(--fill);
    box-shadow: 0 ${theme.edge} 0 var(--dark);
  }

  &:hover ${Arrow} {
    border-color: var(--fill);
    background: var(--fill);
    color: var(--on);
  }

  &:active {
    translate: 0 ${theme.edge};
    box-shadow: none;
  }
`;

const Body = styled.div`
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: 0.75rem;
  padding-inline: 0.25rem;
`;

const Words = styled.div`
  display: grid;
  gap: 0.125rem;
`;

const Title = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
`;

const Ai = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.125rem;
  padding: 0 0.5rem 0 0.25rem;
  border: ${theme.border} solid ${theme.color.goldDark};
  border-radius: ${theme.radius.pill};
  background: ${theme.color.gold};
  font-size: ${theme.text.small};
  font-weight: ${theme.weight.heavy};
`;

type Color = "blue" | "green" | "pink" | "purple" | "orange";

const ITEMS: {
  label: string;
  note: string;
  icon: IconName;
  color: Color;
  href: string;
  ai?: boolean;
  preview: ReactNode;
}[] = [
  {
    label: "Quizzes",
    note: "AI writes them from your PDF",
    icon: "quiz",
    color: "green",
    href: "#practice",
    ai: true,
    preview: <QuizPreview />,
  },
  {
    label: "Flashcards",
    note: "Flip, remember, repeat",
    icon: "style",
    color: "blue",
    href: "#practice",
    ai: true,
    preview: <CardsPreview />,
  },
  {
    label: "Notebooks",
    note: "A note for every topic",
    icon: "book_2",
    color: "purple",
    href: "#notebooks",
    ai: true,
    preview: <NotebookPreview />,
  },
  {
    label: "Class schedule",
    note: "Read from a photo",
    icon: "calendar_month",
    color: "pink",
    href: "#schedule",
    ai: true,
    preview: <SchedulePreview />,
  },
  {
    label: "To-dos",
    note: "Plan your week",
    icon: "checklist",
    color: "orange",
    href: "#schedule",
    preview: <TodoPreview />,
  },
];

export function FeatureStrip() {
  return (
    <Band aria-labelledby="inside-title">
      <Inner>
        <Head>
          <Text as="h2" id="inside-title" $variant="h2">
            Everything for school, in <em>one app</em>
          </Text>
          <Text $tone="muted">Upload a lesson once. Pollen turns it into quizzes, flashcards and notes.</Text>
        </Head>
        <Grid>
          {ITEMS.map(({ label, note, icon, color, href, ai, preview }) => (
            <li key={label}>
              <Card
                href={href}
                style={
                  {
                    "--fill": theme.color[color],
                    "--tint": theme.color[`${color}Tint` as const],
                    "--dark": theme.color[`${color}Dark` as const],
                    "--on": color === "orange" ? theme.color.ink : theme.color.surface,
                  } as CSSProperties
                }
              >
                <Stage>{preview}</Stage>
                <Body>
                  <Tile>
                    <Icon name={icon} size="md" filled />
                  </Tile>
                  <Words>
                    <Title>
                      <Text as="h3" $variant="h4">
                        {label}
                      </Text>
                      {ai && (
                        <Ai>
                          <Icon name="bolt" size="sm" filled />
                          AI
                        </Ai>
                      )}
                    </Title>
                    <Text as="span" $variant="small" $tone="muted">
                      {note}
                    </Text>
                  </Words>
                  <Arrow>
                    <Icon name="arrow_forward" size="sm" />
                  </Arrow>
                </Body>
              </Card>
            </li>
          ))}
        </Grid>
      </Inner>
    </Band>
  );
}
