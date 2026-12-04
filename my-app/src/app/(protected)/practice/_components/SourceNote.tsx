import styled from "styled-components";
import { Icon } from "@/components/ui/media/Icon";
import { Text } from "@/components/ui/typography/Text";
import { theme } from "@/lib/theme";
import type { Question } from "../create/_hooks/useGeneratePractice";

const Figure = styled.figure`
  display: grid;
  gap: 0.25rem;
  margin: 0;
  padding: 0.75rem 1rem;
  border-left: 0.25rem solid ${theme.color.blue};
  border-radius: ${theme.radius.sm};
  background: ${theme.color.surface};
  color: ${theme.color.ink};
  text-align: left;
  overflow-wrap: anywhere;

  > figcaption {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  > blockquote {
    margin: 0;
  }
`;

export function SourceNote({ source }: { source: Question["source"] }) {
  return (
    <Figure>
      <Text as="figcaption" $variant="small" $tone="muted" $weight="bold">
        <Icon name="menu_book" size="sm" color="blueDark" />
        From {source.file} · page {source.page}
      </Text>
      <Text as="blockquote" $variant="small">
        “{source.quote}”
      </Text>
    </Figure>
  );
}
