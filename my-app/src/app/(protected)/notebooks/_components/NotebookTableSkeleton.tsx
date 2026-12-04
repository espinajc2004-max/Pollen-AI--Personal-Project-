import styled from "styled-components";
import { Skeleton } from "@/components/ui/feedback/Skeleton";
import { theme } from "@/lib/theme";
import { Card } from "./NotebookTable";

const Band = styled.div`
  height: 2.5rem;
  border-bottom: 1px solid ${theme.color.border};
  background: ${theme.color.surfaceAlt};
`;

const Row = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  height: 3.5rem;
  padding: 0 1rem;
  border-bottom: 1px solid ${theme.color.border};

  &:last-child {
    border-bottom: 0;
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

export function NotebookTableSkeleton() {
  return (
    <Card>
      <VisuallyHidden role="status">Loading your notebooks</VisuallyHidden>
      <Band />
      {["12rem", "9rem", "14rem", "10rem"].map((width) => (
        <Row key={width}>
          <Skeleton width="2rem" height="2rem" radius="sm" />
          <Skeleton width={width} height="1rem" />
        </Row>
      ))}
    </Card>
  );
}
