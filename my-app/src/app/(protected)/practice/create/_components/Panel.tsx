import type { ReactNode } from "react";
import styled from "styled-components";
import { Text } from "@/components/ui/typography/Text";
import { theme } from "@/lib/theme";

export const Panel = styled.section`
  display: flex;
  flex-direction: column;
  height: 100%;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  border: ${theme.border} solid ${theme.color.border};
  border-radius: ${theme.radius.md};
  background: ${theme.color.surface};
  box-shadow: 0 ${theme.edge} 0 ${theme.color.border};
`;

export const PanelHead = styled.div`
  display: grid;
  gap: 0.25rem;
  padding: 1rem;
  border-bottom: ${theme.border} solid ${theme.color.border};
`;

export const PanelBody = styled.div`
  display: grid;
  flex: 1;
  align-content: start;
  gap: 1rem;
  min-height: 0;
  padding: 1rem;
  overflow-y: auto;
`;

export const PanelEmpty = styled.div`
  display: grid;
  place-items: center;
  align-content: center;
  gap: 0.5rem;
  min-height: 10rem;
  height: 100%;
  text-align: center;
`;

export function PanelTitle({ id, children }: { id: string; children: ReactNode }) {
  return (
    <Text as="h2" id={id} $variant="h4">
      {children}
    </Text>
  );
}
