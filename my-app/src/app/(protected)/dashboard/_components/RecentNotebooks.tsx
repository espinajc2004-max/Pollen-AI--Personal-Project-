import Link from "next/link";
import styled from "styled-components";
import { ButtonFace } from "@/components/ui/actions/Button";
import { Skeleton } from "@/components/ui/feedback/Skeleton";
import { Icon } from "@/components/ui/media/Icon";
import { Text } from "@/components/ui/typography/Text";
import { theme } from "@/lib/theme";
import { notebookVars } from "../../notebooks/_components/notebookColors";
import type { NotebookSummary } from "../../notebooks/_hooks/useNotebooks";
import { CardEmpty, CardLoading, DashboardCard } from "./DashboardCard";

const SHOWN = 2;

const List = styled.ul`
  display: grid;
  gap: 0.5rem;
  margin: 0;
  padding: 0;
  list-style: none;
`;

const Book = styled(Link)`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-height: 3.5rem;
  padding: 0.5rem 0.75rem 0.5rem 0.5rem;
  border: ${theme.border} solid ${theme.color.border};
  border-radius: ${theme.radius.md};
  box-shadow: 0 2px 0 ${theme.color.border};
  background: ${theme.color.surface};
  color: ${theme.color.ink};
  text-decoration: none;

  &:hover {
    border-color: var(--nb-fill);
    background: var(--nb-tint);
  }

  &:focus-visible {
    outline: 3px solid ${theme.color.blueDark};
    outline-offset: 2px;
  }
`;

const Cover = styled.span`
  display: grid;
  flex: none;
  place-items: center;
  width: 2.5rem;
  height: 2.5rem;
  border-radius: ${theme.radius.sm};
  box-shadow: 0 2px 0 var(--nb-edge);
  background: var(--nb-fill);
  color: var(--nb-icon);
`;

const Words = styled.span`
  display: grid;
  flex: 1;
  min-width: 0;

  > strong {
    overflow: hidden;
    font-weight: ${theme.weight.heavy};
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  > span {
    color: ${theme.color.muted};
    font-size: ${theme.text.small};
    font-weight: ${theme.weight.bold};
  }
`;

export function RecentNotebooks({ notebooks }: { notebooks: NotebookSummary[] | undefined }) {
  return (
    <DashboardCard
      area="notes"
      title="Notebooks"
      icon="book_2"
      tone="gold"
      more={{ href: "/notebooks", label: "See all" }}
    >
      <Content notebooks={notebooks} />
    </DashboardCard>
  );
}

function Content({ notebooks }: { notebooks: NotebookSummary[] | undefined }) {
  if (!notebooks) {
    return (
      <CardLoading>
        <Skeleton height="3.5rem" radius="md" />
        <Skeleton height="3.5rem" radius="md" />
        <Skeleton height="3.5rem" radius="md" />
      </CardLoading>
    );
  }

  if (notebooks.length === 0) {
    return (
      <CardEmpty>
        <Icon name="book_2" size="xl" color="goldDark" />
        <Text $weight="bold">No notebooks yet</Text>
        <Text $variant="small" $tone="muted">
          Make one for each subject and keep your notes in one place.
        </Text>
        <ButtonFace as={Link} href="/notebooks">
          Start a notebook
        </ButtonFace>
      </CardEmpty>
    );
  }

  return (
    <List>
      {notebooks.slice(0, SHOWN).map((book) => (
        <li key={book.id} style={notebookVars(book.color)}>
          <Book href={`/notebooks/${book.id}`}>
            <Cover aria-hidden="true">
              <Icon name="book_2" size="sm" filled />
            </Cover>
            <Words>
              <strong>{book.title}</strong>
              <span>
                {book.noteCount} {book.noteCount === 1 ? "note" : "notes"}
              </span>
            </Words>
            <Icon name="chevron_right" color="muted" />
          </Book>
        </li>
      ))}
    </List>
  );
}
