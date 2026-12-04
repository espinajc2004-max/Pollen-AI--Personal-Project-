import type { ReactNode } from "react";
import styled from "styled-components";
import { Skeleton } from "@/components/ui/feedback/Skeleton";
import { Icon, type IconName } from "@/components/ui/media/Icon";
import { Text } from "@/components/ui/typography/Text";
import { theme } from "@/lib/theme";

const Hero = styled.section`
  grid-area: hero;
  display: grid;
  grid-template-areas: "words" "chips" "actions";
  gap: 1rem;
  padding: 1rem;
  border: ${theme.border} solid ${theme.color.blueDark};
  border-radius: ${theme.radius.md};
  box-shadow: 0 ${theme.edge} 0 ${theme.color.blueEdge};
  background: ${theme.color.blueDark};
  color: ${theme.color.surface};

  @media (min-width: 48rem) {
    grid-template-columns: auto minmax(0, 1fr);
    grid-template-areas: "badge words" "chips chips" "actions actions";
    align-items: center;
    column-gap: 1.25rem;
    padding: 1rem 1.25rem;
  }

  @media (min-width: 64rem) {
    grid-template-columns: auto minmax(0, 1fr) auto;
    grid-template-areas: "badge words actions" "chips chips chips";
  }

  @media (min-width: 80rem) {
    grid-template-columns: minmax(0, 1fr);
    grid-template-areas: "words" "chips";
    align-content: center;
  }
`;

const Badge = styled.span`
  display: none;

  @media (min-width: 48rem) and (max-width: 79.99rem) {
    grid-area: badge;
    display: grid;
    place-items: center;
    width: 4rem;
    height: 4rem;
    border-radius: ${theme.radius.pill};
    background: ${theme.color.gold};
    color: ${theme.color.ink};
  }
`;

const Words = styled.div`
  grid-area: words;
  display: grid;
  gap: 0.25rem;
  min-width: 0;
`;

const Name = styled.span`
  color: ${theme.color.gold};
`;

const Chips = styled.ul`
  grid-area: chips;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.5rem;
  margin: 0;
  padding: 0;
  list-style: none;

  @media (min-width: 48rem) {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }

  @media (min-width: 80rem) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
`;

const Actions = styled.div`
  grid-area: actions;

  @media (min-width: 80rem) {
    display: none;
  }
`;

const Chip = styled.li`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-width: 0;
  margin: 0;
  padding: 0.25rem 0.75rem 0.25rem 0.25rem;
  border: ${theme.border} solid ${theme.color.surface};
  border-radius: ${theme.radius.pill};
  box-shadow: 0 ${theme.edge} 0 ${theme.color.blueEdge};
  background: ${theme.color.surface};
  color: ${theme.color.ink};
  font-size: ${theme.text.small};
  font-weight: ${theme.weight.bold};

  > span:last-child {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
`;

const Dot = styled.span`
  display: grid;
  flex: none;
  place-items: center;
  width: 2rem;
  height: 2rem;
  border-radius: ${theme.radius.pill};
  background: var(--fill);
  color: var(--text);

  @media (min-width: 80rem) {
    width: 1.5rem;
    height: 1.5rem;
  }
`;

const Cheer = styled.span`
  @media (min-width: 80rem) {
    display: none;
  }
`;

const Count = styled.strong`
  font-size: ${theme.text.body};
  font-weight: ${theme.weight.heavy};
`;

export type HeroStat = {
  icon: IconName;
  fill: string;
  text: string;
  count: number | undefined;
  word: [one: string, many: string];
};

type DashboardHeroProps = {
  firstName: string | undefined;
  now: Date | null;
  stats: HeroStat[];
  actions: ReactNode;
};

const dateLine = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
});

function greeting(now: Date | null) {
  if (!now) return "Hi";
  const hour = now.getHours();
  return hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
}

export function DashboardHero({ firstName, now, stats, actions }: DashboardHeroProps) {
  return (
    <Hero aria-labelledby="dashboard-hello">
      <Badge aria-hidden="true">
        <Icon name="school" size="lg" filled />
      </Badge>
      <Words>
        <Text as="h2" $variant="h3" id="dashboard-hello">
          {greeting(now)}
          {firstName && (
            <>
              , <Name>{firstName}</Name>
            </>
          )}
          !
        </Text>
        <Text $weight="bold">
          {now && dateLine.format(now)}
          <Cheer>{now ? " · " : ""}Let's make today count.</Cheer>
        </Text>
      </Words>
      <Chips>
        {stats.map((stat) => (
          <Chip key={stat.icon}>
            <Dot aria-hidden="true" style={{ "--fill": stat.fill, "--text": stat.text } as Record<string, string>}>
              <Icon name={stat.icon} size="sm" filled />
            </Dot>
            {stat.count === undefined ? (
              <Skeleton width="5rem" />
            ) : (
              <span>
                <Count>{stat.count}</Count> {stat.count === 1 ? stat.word[0] : stat.word[1]}
              </span>
            )}
          </Chip>
        ))}
      </Chips>
      <Actions>{actions}</Actions>
    </Hero>
  );
}
