import type { CSSProperties } from "react";
import styled from "styled-components";
import { Icon } from "@/components/ui/media/Icon";
import { Text } from "@/components/ui/typography/Text";
import { theme } from "@/lib/theme";

const Paper = styled.div`
  display: grid;
  gap: 0.5rem;
  width: min(100%, 15rem);
  padding: 0.75rem;
  border: ${theme.border} solid ${theme.color.border};
  border-radius: ${theme.radius.sm};
  background: ${theme.color.surface};
  text-align: left;
`;

const Bar = styled.span`
  display: block;
  height: 0.5rem;
  border-radius: ${theme.radius.pill};
  background: ${theme.color.border};
`;

const motion = `
  @media (prefers-reduced-motion: no-preference) {
    transition: translate 200ms ease, rotate 200ms ease, scale 200ms ease;
  }
`;

const Option = styled.span`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.25rem 0.5rem;
  border: ${theme.border} solid ${theme.color.border};
  border-radius: ${theme.radius.sm};
  font-size: ${theme.text.small};
  font-weight: ${theme.weight.bold};

  &[data-right] {
    border-color: ${theme.color.green};
    background: ${theme.color.greenTint};
    color: ${theme.color.greenDark};
    ${motion}

    a:hover & {
      scale: 1.05;
    }
  }
`;

export function QuizPreview() {
  return (
    <Paper aria-hidden>
      <Text as="span" $variant="small" $weight="heavy">
        Plants make food by…
      </Text>
      <Option>Respiration</Option>
      <Option data-right>
        Photosynthesis <Icon name="check_circle" size="sm" filled />
      </Option>
    </Paper>
  );
}

const Stack = styled.div`
  display: grid;
  width: min(100%, 12rem);
  aspect-ratio: 3 / 2;

  > * {
    grid-area: 1 / 1;
    border-radius: ${theme.radius.sm};
    ${motion}
  }
`;

const Back = styled.span`
  border: ${theme.border} solid ${theme.color.blue};
  background: ${theme.color.surface};
  rotate: var(--r);

  a:hover & {
    rotate: calc(var(--r) * 2);
  }
`;

const Front = styled.span`
  position: relative;
  display: grid;
  place-content: center;
  border: ${theme.border} solid ${theme.color.blue};
  background: ${theme.color.surface};
  box-shadow: 0 ${theme.edge} 0 ${theme.color.blueDark};
  color: ${theme.color.blueDark};
  text-align: center;

  a:hover & {
    translate: 0 -0.25rem;
  }
`;

export function CardsPreview() {
  return (
    <Stack aria-hidden>
      <Back style={{ "--r": "-8deg" } as CSSProperties} />
      <Back style={{ "--r": "6deg" } as CSSProperties} />
      <Front>
        <Text as="span" $weight="heavy">
          Mitochondria
        </Text>
        <Text as="span" $variant="small" $tone="muted">
          Tap to flip
        </Text>
      </Front>
    </Stack>
  );
}

const Page = styled(Paper)`
  border-left: 0.5rem solid ${theme.color.purple};
  ${motion}

  a:hover & {
    rotate: -2deg;
  }
`;

const Check = styled.span`
  display: flex;
  align-items: center;
  gap: 0.5rem;

  ${Bar} {
    flex: 1;
  }
`;

const Ring = styled.span`
  flex: none;
  width: 1.25rem;
  height: 1.25rem;
  border: ${theme.border} solid ${theme.color.orangeDark};
  border-radius: ${theme.radius.pill};
`;

export function NotebookPreview() {
  return (
    <Page aria-hidden>
      <Text as="span" $variant="small" $weight="heavy">
        Photosynthesis
      </Text>
      <Bar style={{ width: "90%" }} />
      <Bar style={{ width: "70%" }} />
      <Check>
        <Icon name="check_circle" size="sm" color="purple" filled />
        <Bar />
      </Check>
    </Page>
  );
}

const Week = styled.div`
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  grid-template-rows: auto repeat(4, 1.25rem);
  gap: 0.25rem;
  width: min(100%, 15rem);
  padding: 0.5rem;
  border: ${theme.border} solid ${theme.color.border};
  border-radius: ${theme.radius.sm};
  background: ${theme.color.surface};
  font-size: ${theme.text.small};
  font-weight: ${theme.weight.heavy};
  text-align: center;
`;

const Class = styled.span`
  border-radius: 0.25rem;
  background: var(--c);
  ${motion}

  a:hover & {
    scale: 1.08;
  }
`;

const CLASSES: [color: keyof typeof theme.color, column: number, row: string][] = [
  ["pink", 1, "2 / 4"],
  ["blue", 2, "3 / 5"],
  ["green", 3, "2 / 3"],
  ["gold", 4, "2 / 4"],
  ["purple", 5, "4 / 6"],
  ["green", 1, "5 / 6"],
];

export function SchedulePreview() {
  return (
    <Week aria-hidden>
      {["M", "T", "W", "T", "F"].map((day, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: fixed list, two days share a letter
        <span key={i}>{day}</span>
      ))}
      {CLASSES.map(([color, column, row]) => (
        <Class
          key={`${column}-${row}`}
          style={
            {
              "--c": theme.color[color],
              gridColumn: column,
              gridRow: row,
            } as CSSProperties
          }
        />
      ))}
    </Week>
  );
}

const Todo = styled(Check)`
  font-size: ${theme.text.small};
  font-weight: ${theme.weight.bold};
  color: ${theme.color.ink};

  &[data-done] {
    color: ${theme.color.muted};
    text-decoration: line-through;
  }
`;

const TODOS: [label: string, done: boolean][] = [
  ["Read chapter 3", true],
  ["Bio flashcards", true],
  ["Math homework", false],
];

export function TodoPreview() {
  return (
    <Paper aria-hidden>
      {TODOS.map(([label, done]) => (
        <Todo key={label} data-done={done || undefined}>
          {done ? <Icon name="check_circle" size="sm" color="orangeDark" filled /> : <Ring />}
          {label}
        </Todo>
      ))}
    </Paper>
  );
}
