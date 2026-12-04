import styled from "styled-components";
import { Icon } from "@/components/ui/media/Icon";
import { theme } from "@/lib/theme";

const List = styled.ol`
  display: flex;
  gap: 0.5rem;
  margin: 0;
  padding: 0;
  list-style: none;

  > li {
    flex: 1;
    min-width: 0;
    margin: 0;
  }
`;

const Item = styled.button`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
  width: 100%;
  min-height: 2.75rem;
  padding: 0.25rem;
  border: 0;
  border-bottom: 3px solid ${theme.color.border};
  background: none;
  color: ${theme.color.muted};
  font: inherit;
  font-size: ${theme.text.small};
  font-weight: ${theme.weight.heavy};
  line-height: ${theme.leading.tight};
  text-align: center;

  &:is(button) {
    cursor: pointer;
  }

  &:is(button):hover {
    color: ${theme.color.ink};
  }

  &:focus-visible {
    outline: 3px solid ${theme.color.blueDark};
    outline-offset: 2px;
  }

  &[aria-current="step"] {
    border-bottom-color: ${theme.color.blue};
    color: ${theme.color.blueDark};
  }

  &[data-done] {
    border-bottom-color: ${theme.color.green};
    color: ${theme.color.greenDark};
  }

  @media (min-width: 48rem) {
    flex-direction: row;
    justify-content: center;
    gap: 0.5rem;
  }
`;

const StepNumber = styled.span`
  display: grid;
  place-items: center;
  flex: none;
  width: 1.75rem;
  height: 1.75rem;
  border-radius: ${theme.radius.pill};
  background: ${theme.color.surfaceAlt};

  [aria-current="step"] > & {
    background: ${theme.color.blueTint};
  }

  [data-done] > & {
    background: ${theme.color.greenTint};
  }
`;

const VisuallyHidden = styled.span`
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
`;

export function Steps({ labels, current, onGo }: { labels: string[]; current: number; onGo: (step: number) => void }) {
  return (
    <nav aria-label="Steps">
      <List>
        {labels.map((label, i) => (
          <li key={label}>
            <Item
              as={i < current ? "button" : "span"}
              type={i < current ? "button" : undefined}
              aria-current={i === current ? "step" : undefined}
              data-done={i < current ? "" : undefined}
              onClick={i < current ? () => onGo(i) : undefined}
            >
              <StepNumber aria-hidden="true">{i < current ? <Icon name="check" size="sm" /> : i + 1}</StepNumber>
              {label}
              {i < current && <VisuallyHidden>, done</VisuallyHidden>}
            </Item>
          </li>
        ))}
      </List>
    </nav>
  );
}
