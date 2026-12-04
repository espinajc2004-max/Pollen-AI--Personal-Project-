import { useEffect, useEffectEvent, useState } from "react";
import styled from "styled-components";
import { Icon } from "@/components/ui/media/Icon";
import { theme } from "@/lib/theme";

const Chip = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  flex: none;
  padding: 0.25rem 0.75rem;
  border-radius: ${theme.radius.pill};
  background: ${theme.color.blueTint};
  color: ${theme.color.blueDark};
  font-weight: ${theme.weight.heavy};
  font-variant-numeric: tabular-nums;

  &[data-low] {
    background: ${theme.color.pinkTint};
    color: ${theme.color.pinkDark};
  }
`;

export const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

type QuizTimerProps = {
  seconds: number;
  running: boolean;
  onExpire: () => void;
};

export function QuizTimer({ seconds, running, onExpire }: QuizTimerProps) {
  const [left, setLeft] = useState(seconds);

  const onTick = useEffectEvent(() => {
    if (left <= 0) return;
    setLeft(left - 1);
    if (left === 1) onExpire();
  });

  useEffect(() => {
    if (!running) return;
    const id = setInterval(onTick, 1000);
    return () => clearInterval(id);
  }, [running]);

  return (
    <Chip role="timer" aria-label={`Time left ${clock(left)}`} data-low={left <= 10 ? "" : undefined}>
      <Icon name="timer" size="sm" />
      {clock(left)}
    </Chip>
  );
}
