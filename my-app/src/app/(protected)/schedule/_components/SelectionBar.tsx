import styled, { keyframes } from "styled-components";
import { Button } from "@/components/ui/actions/Button";
import { Icon } from "@/components/ui/media/Icon";
import { Text } from "@/components/ui/typography/Text";
import { theme } from "@/lib/theme";

const rise = keyframes`
  from {
    opacity: 0;
    translate: -50% 1rem;
  }
`;

const Bar = styled.div`
  position: fixed;
  bottom: 6.5rem;
  left: 50%;
  z-index: 25;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  width: max-content;
  max-width: calc(100vw - 2rem);
  padding: 0.5rem 0.5rem 0.5rem 1rem;
  border: ${theme.border} solid ${theme.color.blueDark};
  border-radius: ${theme.radius.md};
  box-shadow:
    0 ${theme.edge} 0 ${theme.color.blueEdge},
    0 0.75rem 2rem color-mix(in srgb, ${theme.color.ink} 20%, transparent);
  background: ${theme.color.surface};
  translate: -50% 0;
  animation: ${rise} 220ms cubic-bezier(0.2, 0.8, 0.2, 1);

  @media (min-width: 48rem) {
    bottom: 3rem;
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const Count = styled(Text)`
  margin-right: 0.25rem;
`;

const Close = styled.button`
  display: grid;
  place-items: center;
  width: 2.75rem;
  height: 2.75rem;
  padding: 0;
  border: 0;
  border-radius: ${theme.radius.pill};
  background: transparent;
  color: ${theme.color.ink};
  cursor: pointer;

  &:hover {
    background: ${theme.color.surfaceAlt};
  }

  &:focus-visible {
    outline: 3px solid ${theme.color.blueDark};
  }
`;

type Props = {
  count: number;
  onFinish: () => void;
  onDelete: () => void;
  onClose: () => void;
};

export function SelectionBar({ count, onFinish, onDelete, onClose }: Props) {
  return (
    <Bar
      role="region"
      aria-label="Ticked tasks"
      onKeyDown={(e) => {
        if (e.key === "Escape") onClose();
      }}
    >
      <Count $weight="heavy" aria-live="polite">
        {count} selected
      </Count>
      <Button variant="delete" onClick={onDelete}>
        <Icon name="delete" size="sm" />
        Delete
      </Button>
      <Button variant="create" onClick={onFinish}>
        <Icon name="check" size="sm" />
        Finish
      </Button>
      <Close type="button" aria-label="Untick all" title="Close" onClick={onClose}>
        <Icon name="close" />
      </Close>
    </Bar>
  );
}
