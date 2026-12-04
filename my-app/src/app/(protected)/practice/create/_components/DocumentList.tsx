import styled from "styled-components";
import { extension, formatSize } from "@/components/ui/forms/FileDrop";
import { Icon } from "@/components/ui/media/Icon";
import { Text } from "@/components/ui/typography/Text";
import { DOCUMENTS } from "@/lib/constants";
import { theme } from "@/lib/theme";
import type { SavedDocument } from "../_hooks/useDocuments";
import { rise } from "./motion";

const Group = styled.fieldset`
  display: grid;
  gap: 0.5rem;
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;

  > legend {
    margin-bottom: 0.5rem;
    padding: 0;
  }

  @media (min-width: 64rem) {
    grid-template-columns: repeat(auto-fill, minmax(15rem, 1fr));
    gap: 1rem;
  }
`;

const Row = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.75rem 0.25rem 0.75rem 0.75rem;
  border: ${theme.border} solid ${theme.color.border};
  border-radius: ${theme.radius.md};
  background: ${theme.color.surface};
  box-shadow: 0 ${theme.edge} 0 ${theme.color.border};
  transition:
    background 150ms ease,
    border-color 150ms ease,
    box-shadow 150ms ease;
  ${rise}

  &:hover {
    background: ${theme.color.surfaceAlt};
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }

  &:has(input:checked) {
    border-color: ${theme.color.blue};
    background: ${theme.color.blueTint};
    box-shadow: 0 ${theme.edge} 0 ${theme.color.blue};
  }

  &:has(input:focus-visible) {
    outline: 3px solid ${theme.color.blueDark};
    outline-offset: 2px;
  }

  @media (min-width: 64rem) {
    display: grid;
    grid-template-columns: auto 1fr auto auto;
    grid-template-areas:
      "radio . preview remove"
      "badge badge badge badge"
      "name name name name";
    align-content: start;
    align-items: center;
    gap: 0.75rem 0.25rem;
    min-height: 13rem;
    padding: 0.75rem 0.5rem 1.25rem 1rem;
  }
`;

const Radio = styled.input.attrs({ type: "radio" })`
  appearance: none;
  flex: none;
  width: 1.5rem;
  height: 1.5rem;
  margin: 0;
  border: ${theme.border} solid ${theme.color.muted};
  border-radius: ${theme.radius.pill};
  background: ${theme.color.surface};
  cursor: pointer;
  transition:
    background 150ms ease,
    box-shadow 150ms ease;

  &:checked {
    border-color: ${theme.color.blue};
    background: ${theme.color.blue};
    box-shadow: inset 0 0 0 4px ${theme.color.surface};
  }

  &:not(:checked) {
    box-shadow: inset 0 0 0 12px ${theme.color.surface};
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }

  &:focus-visible {
    outline: none;
  }

  @media (min-width: 64rem) {
    grid-area: radio;
  }
`;

const Label = styled.label`
  display: flex;
  flex: 1;
  align-items: center;
  gap: 0.75rem;
  min-width: 0;
  cursor: pointer;

  &::after {
    content: "";
    position: absolute;
    inset: 0;
  }

  @media (min-width: 64rem) {
    display: contents;
  }
`;

const Badge = styled.span`
  --main: ${theme.color.blue};
  --tint: ${theme.color.blueTint};
  --dark: ${theme.color.blueDark};
  --fg: ${theme.color.blueDark};

  display: grid;
  place-items: center;
  flex: none;
  justify-self: start;
  min-width: 3rem;
  height: 3rem;
  padding: 0 0.5rem;
  border: ${theme.border} solid var(--main);
  border-radius: ${theme.radius.sm};
  background: var(--tint);
  box-shadow: 0 2px 0 var(--dark);
  color: var(--fg);
  font-size: ${theme.text.small};
  font-weight: ${theme.weight.heavy};

  &[data-type="PDF"] {
    --main: ${theme.color.pink};
    --tint: ${theme.color.pinkTint};
    --dark: ${theme.color.pinkDark};
    --fg: ${theme.color.pinkDark};
  }

  &[data-type="TXT"] {
    --main: ${theme.color.green};
    --tint: ${theme.color.greenTint};
    --dark: ${theme.color.greenDark};
    --fg: ${theme.color.greenDark};
  }

  &[data-type="PPTX"],
  &[data-type="PPT"] {
    --main: ${theme.color.gold};
    --tint: ${theme.color.goldTint};
    --dark: ${theme.color.goldDark};
    --fg: ${theme.color.ink};
  }

  @media (min-width: 64rem) {
    grid-area: badge;
    box-shadow: 0 ${theme.edge} 0 var(--dark);
  }
`;

const Name = styled.span`
  display: grid;
  min-width: 0;

  > span:first-child {
    overflow: hidden;
    color: ${theme.color.ink};
    font-weight: ${theme.weight.bold};
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  @media (min-width: 64rem) {
    grid-area: name;
    gap: 0.5rem;
    padding-right: 0.5rem;

    > span:first-child {
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
      font-size: ${theme.text.lead};
      font-weight: ${theme.weight.heavy};
      line-height: ${theme.leading.tight};
      overflow-wrap: anywhere;
      white-space: normal;
    }

    > span:last-child {
      justify-self: start;
      padding: 0.125rem 0.5rem;
      border-radius: ${theme.radius.pill};
      background: ${theme.color.surfaceAlt};
    }
  }
`;

const Action = styled.button`
  position: relative;
  z-index: 1;
  display: grid;
  place-items: center;
  flex: none;
  width: 2.75rem;
  height: 2.75rem;
  border: 0;
  border-radius: ${theme.radius.sm};
  background: transparent;
  color: ${theme.color.muted};
  cursor: pointer;

  &:hover {
    background: ${theme.color.blueTint};
    color: ${theme.color.blueDark};
  }

  &[data-danger]:hover {
    background: ${theme.color.pinkTint};
    color: ${theme.color.pinkDark};
  }

  &:focus-visible {
    outline: 3px solid ${theme.color.blueDark};
  }

  @media (min-width: 64rem) {
    grid-area: preview;

    &[data-danger] {
      grid-area: remove;
    }
  }
`;

type DocumentListProps = {
  docs: SavedDocument[];
  selectedId?: string;
  onSelect: (doc: SavedDocument) => void;
  onPreview: (doc: SavedDocument) => void;
  onRemove: (doc: SavedDocument) => void;
};

export function DocumentList({ docs, selectedId, onSelect, onPreview, onRemove }: DocumentListProps) {
  return (
    <Group>
      <Text as="legend" $variant="lead" $weight="heavy">
        Your documents ({docs.length} of {DOCUMENTS.maxFiles})
      </Text>
      {docs.map((doc) => {
        const type = extension(doc.name);
        return (
          <Row key={doc.id}>
            <Label>
              <Radio name="document" checked={doc.id === selectedId} onChange={() => onSelect(doc)} />
              <Badge aria-hidden="true" data-type={type}>
                {type}
              </Badge>
              <Name>
                <span title={doc.name}>{doc.name}</span>
                <Text as="span" $variant="small" $tone="muted">
                  {formatSize(doc.size)}
                </Text>
              </Name>
            </Label>
            <Action type="button" aria-label={`Preview ${doc.name}`} onClick={() => onPreview(doc)}>
              <Icon name="visibility" size="sm" />
            </Action>
            <Action type="button" data-danger aria-label={`Delete ${doc.name}`} onClick={() => onRemove(doc)}>
              <Icon name="delete" size="sm" />
            </Action>
          </Row>
        );
      })}
    </Group>
  );
}
