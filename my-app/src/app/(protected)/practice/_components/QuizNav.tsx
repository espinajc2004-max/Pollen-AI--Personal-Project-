import styled from "styled-components";
import { theme } from "@/lib/theme";

const List = styled.ol`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(2.75rem, 1fr));
  gap: 0.5rem;
  margin: 0;
  padding: 0;
  list-style: none;

  > li {
    margin: 0;
  }

  button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.125rem;
    width: 100%;
    min-width: 2.75rem;
    height: 2.75rem;
    padding: 0 0.5rem;
    border: ${theme.border} solid ${theme.color.border};
    border-radius: ${theme.radius.sm};
    background: ${theme.color.surface};
    color: ${theme.color.ink};
    font: inherit;
    font-weight: ${theme.weight.bold};
    cursor: pointer;

    &[data-answered] {
      border-color: ${theme.color.blueTint};
      background: ${theme.color.blueTint};
      color: ${theme.color.blueDark};
    }

    &[data-result="right"] {
      border-color: ${theme.color.greenTint};
      background: ${theme.color.greenTint};
      color: ${theme.color.greenDark};
    }

    &[data-result="wrong"] {
      border-color: ${theme.color.pinkTint};
      background: ${theme.color.pinkTint};
      color: ${theme.color.pinkDark};
    }

    &[aria-current="step"] {
      border-color: currentColor;
      box-shadow: 0 0 0 ${theme.border} currentColor;
    }

    &:focus-visible {
      outline: 3px solid ${theme.color.blueDark};
      outline-offset: 2px;
    }
  }
`;

type QuizNavProps = {
  answers: string[];
  current: number;
  onJump: (index: number) => void;
  results?: (boolean | undefined)[];
};

export function QuizNav({ answers, current, onJump, results }: QuizNavProps) {
  return (
    <nav aria-label="Questions">
      <List>
        {answers.map((answer, i) => {
          const mark = results?.[i];
          const result = mark === undefined ? undefined : mark ? "right" : "wrong";
          const state = result ?? (answer.trim() ? "answered" : "");
          return (
            // biome-ignore lint/suspicious/noArrayIndexKey: the list never reorders, so the position is stable
            <li key={i}>
              <button
                type="button"
                aria-label={`Question ${i + 1}${state && `, ${state}`}`}
                aria-current={i === current ? "step" : undefined}
                data-answered={!result && answer.trim() ? "" : undefined}
                data-result={result}
                onClick={() => onJump(i)}
              >
                {i + 1}
                {result && <span aria-hidden="true">{result === "right" ? "✓" : "✕"}</span>}
              </button>
            </li>
          );
        })}
      </List>
    </nav>
  );
}
