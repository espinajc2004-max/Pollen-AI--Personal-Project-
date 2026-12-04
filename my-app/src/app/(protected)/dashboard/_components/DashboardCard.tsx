import Link from "next/link";
import type { ReactNode } from "react";
import styled from "styled-components";
import { Icon, type IconName } from "@/components/ui/media/Icon";
import { Text } from "@/components/ui/typography/Text";
import { theme } from "@/lib/theme";

const Card = styled.section`
  display: grid;
  grid-template-rows: auto 1fr;
  min-width: 0;
  border: ${theme.border} solid ${theme.color.border};
  border-radius: ${theme.radius.md};
  box-shadow: 0 ${theme.edge} 0 ${theme.color.border};
  background: ${theme.color.surface};
`;

const Head = styled.header`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-width: 0;
  padding: 0.25rem 0.5rem 0.25rem 1rem;
  border-bottom: ${theme.border} solid ${theme.color.border};
  border-radius: calc(${theme.radius.md} - ${theme.border}) calc(${theme.radius.md} - ${theme.border}) 0 0;
  background: var(--tint);

  > h2 {
    flex: 1;
    min-width: 0;
  }
`;

const Badge = styled.span`
  display: grid;
  flex: none;
  place-items: center;
  width: 2.5rem;
  height: 2.5rem;
  border-radius: ${theme.radius.pill};
  background: var(--fill);
  color: var(--text);
`;

const More = styled(Link)`
  display: inline-flex;
  align-items: center;
  min-height: 2.75rem;
  padding: 0 0.5rem;
  border-radius: ${theme.radius.sm};
  color: ${theme.color.blueDark};
  font-size: ${theme.text.small};
  font-weight: ${theme.weight.heavy};
  text-decoration: none;

  &:hover {
    background: ${theme.color.surface};
  }

  &:focus-visible {
    outline: 3px solid ${theme.color.blueDark};
  }
`;

const Body = styled.div`
  display: grid;
  align-content: start;
  gap: 0.75rem;
  min-width: 0;
  padding: 0.75rem 1rem 1rem;

  @media (min-width: 80rem) {
    &[data-scroll] {
      position: relative;
      min-height: 6rem;
    }

    &[data-scroll] > * {
      position: absolute;
      inset: 0.75rem 1rem 1rem;
      overflow-y: auto;
      scrollbar-width: thin;
    }
  }
`;

const TONES = {
  blue: {
    tint: theme.color.blueTint,
    fill: theme.color.blue,
    text: theme.color.surface,
  },
  green: {
    tint: theme.color.greenTint,
    fill: theme.color.green,
    text: theme.color.surface,
  },
  pink: {
    tint: theme.color.pinkTint,
    fill: theme.color.pink,
    text: theme.color.surface,
  },
  gold: {
    tint: theme.color.goldTint,
    fill: theme.color.gold,
    text: theme.color.ink,
  },
};

type DashboardCardProps = {
  area: "next" | "todos" | "practice" | "notes" | "activity";
  title: string;
  icon: IconName;
  tone: keyof typeof TONES;
  more?: { href: string; label: string };
  aside?: ReactNode;
  scroll?: boolean;
  children: ReactNode;
};

export function DashboardCard({ area, title, icon, tone, more, aside, scroll, children }: DashboardCardProps) {
  const id = `card-${icon}`;
  return (
    <Card aria-labelledby={id} style={{ gridArea: area }}>
      <Head style={{ "--tint": TONES[tone].tint } as Record<string, string>}>
        <Badge
          style={
            {
              "--fill": TONES[tone].fill,
              "--text": TONES[tone].text,
            } as Record<string, string>
          }
        >
          <Icon name={icon} filled />
        </Badge>
        <Text as="h2" $variant="h4" id={id}>
          {title}
        </Text>
        {more && <More href={more.href}>{more.label}</More>}
        {aside}
      </Head>
      <Body data-scroll={scroll || undefined}>{children}</Body>
    </Card>
  );
}

export const CardEmpty = styled.div`
  display: grid;
  align-content: center;
  justify-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0;
  text-align: center;

  > a {
    margin-top: 0.5rem;
    text-decoration: none;
  }
`;

export const CardLoading = styled.div`
  display: grid;
  align-content: start;
  gap: 0.75rem;
`;
