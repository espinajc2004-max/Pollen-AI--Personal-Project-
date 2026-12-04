import { type ReactNode, useId } from "react";
import styled from "styled-components";
import { Button, type ButtonVariant } from "@/components/ui/actions/Button";
import { theme } from "@/lib/theme";

const Panel = styled.div`
  width: max-content;
  max-width: min(320px, calc(100vw - 32px));
  padding: 16px;
  border: ${theme.border} solid ${theme.color.border};
  border-radius: ${theme.radius.md};
  background: ${theme.color.surface};
  color: ${theme.color.ink};
  box-shadow: 0 ${theme.edge} 0 ${theme.color.border};

  @supports (position-area: bottom) {
    inset: auto;
    margin: 8px 0;
    position-area: bottom span-right;
    position-try-fallbacks: flip-block, flip-inline;
  }
`;

const Title = styled.p`
  margin-bottom: 4px;
  font-weight: ${theme.weight.heavy};
`;

type PopoverProps = {
  label: ReactNode;
  variant?: ButtonVariant;
  title?: string;
  children: ReactNode;
};

export function Popover({ label, variant = "secondary", title, children }: PopoverProps) {
  const id = useId();
  const anchor = `--popover-${id.replace(/[^\w-]/g, "")}`;

  return (
    <>
      <Button variant={variant} popoverTarget={id} style={{ anchorName: anchor }}>
        {label}
      </Button>
      <Panel id={id} popover="auto" style={{ positionAnchor: anchor }}>
        {title && <Title>{title}</Title>}
        {children}
      </Panel>
    </>
  );
}
