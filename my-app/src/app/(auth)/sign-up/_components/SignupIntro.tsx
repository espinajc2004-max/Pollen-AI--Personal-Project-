import Link from "next/link";
import styled from "styled-components";
import { Icon, type IconName } from "@/components/ui/media/Icon";
import { Text } from "@/components/ui/typography/Text";
import { theme } from "@/lib/theme";

const Wrap = styled.div`
  display: grid;
  gap: 0.5rem;
`;

const Perks = styled.ul`
  display: none;

  @media (min-width: 64rem) {
    display: grid;
    gap: 1rem;
    margin-top: 1.5rem;
    padding: 0;
    list-style: none;
  }

  li {
    display: grid;
    grid-template-columns: auto 1fr;
    align-items: center;
    gap: 0.75rem;
  }
`;

const Badge = styled.span`
  display: grid;
  place-items: center;
  width: 2.5rem;
  height: 2.5rem;
  border-radius: ${theme.radius.sm};
  background: ${theme.color.blue};
  color: ${theme.color.surface};

  &[data-color="gold"] {
    background: ${theme.color.gold};
    color: ${theme.color.ink};
  }

  &[data-color="green"] {
    background: ${theme.color.green};
  }

  &[data-color="yellow"] {
    background: ${theme.color.yellow};
    color: ${theme.color.ink};
  }
`;

const perks: {
  icon: IconName;
  color: "blue" | "gold" | "green" | "yellow";
  text: string;
}[] = [
  {
    icon: "bolt",
    color: "blue",
    text: "Short lessons you can finish in 5 minutes",
  },
  {
    icon: "local_fire_department",
    color: "gold",
    text: "Keep a daily streak and earn XP",
  },
  {
    icon: "emoji_events",
    color: "green",
    text: "Track your progress in every course",
  },
  { icon: "quiz", color: "yellow", text: "Quick quizzes after every lesson" },
];

export function SignupIntro() {
  return (
    <Wrap>
      <Text as="h1">Create your account</Text>
      <Text $variant="lead" $tone="muted">
        Join Pollen and learn a little every day.
      </Text>
      <Text>
        Already have an account? <Link href="/login">Log in</Link>
      </Text>
      <Perks>
        {perks.map((perk) => (
          <li key={perk.icon}>
            <Badge data-color={perk.color}>
              <Icon name={perk.icon} filled />
            </Badge>
            <Text as="span" $weight="semibold">
              {perk.text}
            </Text>
          </li>
        ))}
      </Perks>
    </Wrap>
  );
}
