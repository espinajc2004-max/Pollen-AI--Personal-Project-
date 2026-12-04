import type { CSSProperties } from "react";
import styled from "styled-components";
import { Icon } from "@/components/ui/media/Icon";
import { Tabs } from "@/components/ui/navigation/Tabs";
import { Modal } from "@/components/ui/overlays/Modal";
import { Text } from "@/components/ui/typography/Text";
import { theme } from "@/lib/theme";
import type { HistoryItem, TodoCategory } from "../_hooks/useTodos";
import { DAYS } from "../schema";
import { colorVars } from "./subjectColors";
import { categoryOf } from "./todoColors";

const List = styled.ul`
  display: grid;
  gap: 0.5rem;
  margin: 0;
  padding: 0;
  list-style: none;
`;

const Item = styled.li`
  display: grid;
  gap: 0.375rem;
  margin: 0;
  padding: 0.5rem 0.75rem;
  border: ${theme.border} solid ${theme.color.border};
  border-left: 0.375rem solid var(--line);
  border-radius: ${theme.radius.md};
  background: ${theme.color.surface};
`;

const Meta = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.25rem 0.5rem;
`;

const Tag = styled.span`
  max-width: 100%;
  overflow: hidden;
  padding: 0 0.5rem;
  border: ${theme.border} solid var(--line);
  border-radius: ${theme.radius.pill};
  background: var(--fill);
  color: var(--text);
  font-size: ${theme.text.small};
  font-weight: ${theme.weight.heavy};
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const Description = styled(Text)`
  overflow-wrap: anywhere;

  ${Item}[data-status="done"] & {
    color: ${theme.color.muted};
    text-decoration: line-through;
  }
`;

const Actions = styled.div`
  display: flex;
  gap: 0.5rem;
`;

const Small = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  min-height: 2.75rem;
  padding: 0 0.75rem;
  border: ${theme.border} solid ${theme.color.border};
  border-radius: ${theme.radius.pill};
  background: ${theme.color.surface};
  color: ${theme.color.blueDark};
  font: inherit;
  font-size: ${theme.text.small};
  font-weight: ${theme.weight.heavy};
  cursor: pointer;

  &:hover {
    background: ${theme.color.blueTint};
  }

  &[data-danger] {
    color: ${theme.color.pinkDark};
  }

  &[data-danger]:hover {
    background: ${theme.color.pinkTint};
  }

  &:focus-visible {
    outline: 3px solid ${theme.color.blueDark};
  }
`;

const Empty = styled.div`
  display: grid;
  justify-items: center;
  gap: 0.25rem;
  padding: 2rem 1rem;
  border: ${theme.border} dashed ${theme.color.border};
  border-radius: ${theme.radius.md};
  text-align: center;
`;

const when = new Intl.DateTimeFormat("en", {
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

type Props = {
  open: boolean;
  onClose: () => void;
  history: HistoryItem[];
  categories: TodoCategory[];
  onRestore: (item: HistoryItem) => void;
  onForget: (item: HistoryItem) => void;
};

export function HistoryDrawer({ open, onClose, history, categories, onRestore, onForget }: Props) {
  const list = (status: HistoryItem["status"]) => {
    const items = history.filter((h) => h.status === status);
    if (items.length === 0) {
      return (
        <Empty>
          <Icon name={status === "done" ? "check_circle" : "delete"} size="lg" color="muted" />
          <Text $weight="bold">{status === "done" ? "Nothing finished yet" : "Nothing deleted"}</Text>
          <Text $variant="small" $tone="muted">
            {status === "done"
              ? "Tick a task and press Finish. It shows up here."
              : "Deleted tasks wait here, in case you need them back."}
          </Text>
        </Empty>
      );
    }
    return (
      <List>
        {items.map((h) => {
          const { category, color } = categoryOf(categories, h.categoryId);
          return (
            <Item key={h.id} data-status={h.status} style={colorVars(color) as CSSProperties}>
              <Meta>
                {category && <Tag>{category.name}</Tag>}
                <Text as="span" $variant="small" $tone="muted">
                  {status === "done" ? "Finished" : "Deleted"} {when.format(new Date(h.at))}
                  {h.day && ` · ${DAYS[h.day]}`}
                </Text>
              </Meta>
              <Description $weight="bold">{h.description}</Description>
              <Actions>
                <Small type="button" onClick={() => onRestore(h)} aria-label={`Restore ${h.description}`}>
                  <Icon name="undo" size="sm" />
                  Restore
                </Small>
                <Small
                  type="button"
                  data-danger
                  onClick={() => onForget(h)}
                  aria-label={`Delete ${h.description} forever`}
                >
                  <Icon name="delete_forever" size="sm" />
                  Delete forever
                </Small>
              </Actions>
            </Item>
          );
        })}
      </List>
    );
  };
  const count = (status: HistoryItem["status"]) => history.filter((h) => h.status === status).length;

  return (
    <Modal
      open={open}
      onClose={onClose}
      drawer
      title="History"
      description="Finished and deleted tasks. Restore one to put it back where it was."
    >
      <Tabs
        label="History"
        items={[
          {
            id: "done",
            label: `Finished (${count("done")})`,
            content: list("done"),
          },
          {
            id: "deleted",
            label: `Deleted (${count("deleted")})`,
            content: list("deleted"),
          },
        ]}
      />
    </Modal>
  );
}
