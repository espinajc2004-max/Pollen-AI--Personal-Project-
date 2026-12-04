import styled from "styled-components";
import { Button } from "@/components/ui/actions/Button";
import { Icon } from "@/components/ui/media/Icon";
import { Text } from "@/components/ui/typography/Text";
import { theme } from "@/lib/theme";
import { clock } from "./QuizTimer";

const Toggle = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  flex: none;
  min-height: 2.75rem;
  padding: 0 0.75rem;
  border: ${theme.border} solid ${theme.color.border};
  border-radius: ${theme.radius.pill};
  background: ${theme.color.surface};
  color: ${theme.color.ink};
  font: inherit;
  font-weight: ${theme.weight.heavy};
  font-variant-numeric: tabular-nums;
  cursor: pointer;

  &:hover {
    background: ${theme.color.surfaceAlt};
  }

  &:focus-visible {
    outline: 3px solid ${theme.color.blueDark};
  }

  &[data-paused] {
    border-color: ${theme.color.blue};
    background: ${theme.color.blueTint};
    color: ${theme.color.blueDark};
  }
`;

type StudyClockProps = {
  seconds: number;
  paused: boolean;
  onPause: () => void;
  onResume: () => void;
};

export function StudyClock({ seconds, paused, onPause, onResume }: StudyClockProps) {
  return (
    <Toggle
      type="button"
      data-paused={paused ? "" : undefined}
      aria-label={paused ? `Resume, paused at ${clock(seconds)}` : `Pause, ${clock(seconds)} studied`}
      onClick={paused ? onResume : onPause}
    >
      <Icon name={paused ? "play_arrow" : "pause"} size="sm" />
      {clock(seconds)}
    </Toggle>
  );
}

const Card = styled.div`
  display: grid;
  justify-items: center;
  gap: 0.75rem;
  padding: 2.5rem 1rem;
  border: ${theme.border} solid ${theme.color.border};
  border-radius: ${theme.radius.md};
  background: ${theme.color.surface};
  box-shadow: 0 ${theme.edge} 0 ${theme.color.border};
  text-align: center;
`;

const Badge = styled.span`
  display: grid;
  place-items: center;
  width: 5rem;
  height: 5rem;
  border-radius: ${theme.radius.pill};
  background: ${theme.color.blueTint};
`;

export function PausedCard({ seconds, onResume }: { seconds: number; onResume: () => void }) {
  return (
    <Card>
      <Badge>
        <Icon name="pause" size="xl" color="blueDark" />
      </Badge>
      <Text as="h2" $variant="h3">
        Paused
      </Text>
      <Text $tone="muted">Your time stopped at {clock(seconds)}. Take a break, then pick up where you left off.</Text>
      <Button onClick={onResume}>
        <Icon name="play_arrow" size="sm" />
        Resume
      </Button>
    </Card>
  );
}
