"use client";

import type { JSONContent } from "@tiptap/core";
import { useState } from "react";
import styled from "styled-components";
import { Button } from "@/components/ui/actions/Button";
import { Checkbox } from "@/components/ui/forms/Checkbox";
import { Modal } from "@/components/ui/overlays/Modal";
import { Text } from "@/components/ui/typography/Text";
import { theme } from "@/lib/theme";
import type { NoteSummaryDraft, SummaryTopic } from "../../_hooks/useNotes";

const Overview = styled.div`
  display: grid;
  gap: 0.25rem;
  padding: 1rem;
  border-radius: ${theme.radius.sm};
  background: ${theme.color.blueTint};
`;

const Topics = styled.ul`
  display: grid;
  gap: 0.75rem;
  margin: 1rem 0 0;
  padding: 0;
  list-style: none;
`;

const Topic = styled.li`
  display: grid;
  gap: 0.25rem;
  padding: 0.75rem 1rem;
  border: ${theme.border} solid ${theme.color.border};
  border-radius: ${theme.radius.sm};
  box-shadow: 0 ${theme.edge} 0 ${theme.color.border};

  &:has(input:checked) {
    border-color: ${theme.color.blue};
    box-shadow: 0 ${theme.edge} 0 ${theme.color.blueDark};
    background: ${theme.color.blueTint};
  }
`;

const Preview = styled(Text)`
  display: -webkit-box;
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  padding-left: 2.5rem;
`;

const Problem = styled(Text)`
  margin-top: 1rem;
  color: ${theme.color.pinkDark};
`;

const plain = (node: JSONContent): string => node.text ?? (node.content ?? []).map(plain).join("");

function describe(topic: SummaryTopic) {
  const nodes = topic.content.content ?? [];
  const count = (types: string[]) => nodes.filter((n) => n.type && types.includes(n.type)).length;
  const parts = [
    [count(["heading"]), "heading"],
    [count(["paragraph"]), "paragraph"],
    [count(["bulletList", "orderedList"]), "list"],
    [count(["table"]), "table"],
  ] as const;
  const inside = parts.filter(([n]) => n > 0).map(([n, word]) => `${n} ${word}${n === 1 ? "" : "s"}`);
  const first = nodes.find((n) => n.type === "paragraph");
  return { inside: inside.join(" · "), first: first ? plain(first) : "" };
}

type Props = {
  draft: NoteSummaryDraft;
  open: boolean;
  saving: boolean;
  problem?: string;
  onClose: () => void;
  onSave: (topics: SummaryTopic[]) => void;
};

export function SummaryPreview({ draft, open, saving, problem, onClose, onSave }: Props) {
  const [kept, setKept] = useState(() => new Set(draft.topics.keys()));
  const count = kept.size;

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title="Your notes are ready"
      description="Untick a topic you don't need. Each topic becomes its own note."
      actions={
        <>
          <Button variant="secondary" onClick={onClose}>
            Not now
          </Button>
          <Button
            data-autofocus
            disabled={count === 0}
            loading={saving}
            onClick={() => onSave(draft.topics.filter((_, i) => kept.has(i)))}
          >
            {count === 0 ? "Pick a topic" : `Add ${count + 1} notes`}
          </Button>
        </>
      }
    >
      <Overview>
        <Text as="h3" $variant="h4">
          {draft.title}
        </Text>
        {draft.overview && <Text>{draft.overview}</Text>}
        <Text $variant="small" $tone="muted">
          This note goes on top, with the topics you keep under it.
        </Text>
      </Overview>
      <Topics aria-label="Topics">
        {draft.topics.map((topic, i) => {
          const { inside, first } = describe(topic);
          return (
            // biome-ignore lint/suspicious/noArrayIndexKey: the AI's topics have no id and never move
            <Topic key={i}>
              <Checkbox
                label={topic.title}
                hint={inside}
                checked={kept.has(i)}
                disabled={saving}
                onChange={(e) => {
                  const next = new Set(kept);
                  if (e.currentTarget.checked) next.add(i);
                  else next.delete(i);
                  setKept(next);
                }}
              />
              {first && (
                <Preview $variant="small" $tone="muted">
                  {first}
                </Preview>
              )}
            </Topic>
          );
        })}
      </Topics>
      {problem && (
        <Problem role="alert" $variant="small" $weight="bold">
          {problem}
        </Problem>
      )}
    </Modal>
  );
}
