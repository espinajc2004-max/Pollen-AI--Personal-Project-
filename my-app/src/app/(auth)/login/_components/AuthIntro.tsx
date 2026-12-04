import type { ReactNode } from "react";
import styled from "styled-components";
import { Text } from "@/components/ui/typography/Text";

const Wrap = styled.div`
  display: grid;
  gap: 0.5rem;
  text-align: center;
`;

export function AuthIntro({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Wrap>
      <Text as="h1">{title}</Text>
      <Text>{children}</Text>
    </Wrap>
  );
}
