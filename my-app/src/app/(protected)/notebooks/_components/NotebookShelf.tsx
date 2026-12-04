"use client";

import { useState } from "react";
import styled from "styled-components";
import { Button } from "@/components/ui/actions/Button";
import { Icon } from "@/components/ui/media/Icon";
import { Pagination } from "@/components/ui/navigation/Pagination";
import { Modal } from "@/components/ui/overlays/Modal";
import { Text } from "@/components/ui/typography/Text";
import { errorMessage } from "@/lib/api";
import { NOTEBOOK_CATEGORIES, NOTEBOOKS } from "@/lib/constants";
import { theme } from "@/lib/theme";
import {
  type Category,
  type NotebookSummary,
  useCategories,
  useDeleteCategory,
  useNotebooks,
} from "../_hooks/useNotebooks";
import { CategoryModal } from "./CategoryModal";
import { CategoryPanel, type CategoryView } from "./CategoryPanel";
import { DeleteNotebookModal } from "./DeleteNotebookModal";
import { NotebookModal } from "./NotebookModal";
import { NotebookRow } from "./NotebookRow";
import { NotebookTable, tableColumns } from "./NotebookTable";
import { NotebookTableSkeleton } from "./NotebookTableSkeleton";

const PAGE_SIZE = 8;

const Layout = styled.div`
  display: grid;
  gap: 1.25rem;

  @media (min-width: 64rem) {
    grid-template-columns: minmax(0, 1fr) 20rem;
    align-items: start;
    gap: 2rem;

    > aside {
      grid-column: 2;
      grid-row: 1;
    }
  }
`;

const Main = styled.section`
  display: grid;
  gap: 1rem;
  min-width: 0;

  @media (min-width: 64rem) {
    grid-column: 1;
    grid-row: 1;
  }
`;

const Head = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;

  > div {
    display: grid;
    gap: 0.125rem;
    min-width: 0;
  }

  > div > h2 {
    overflow-wrap: anywhere;
  }

  button {
    box-shadow: none;
  }

  button:active:not(:disabled) {
    transform: none;
  }
`;

const Problem = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
  color: ${theme.color.pinkDark};
`;

const EmptyCell = styled.td`
  && {
    height: 6rem;
    color: ${theme.color.muted};
    text-align: center;
  }
`;

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

export function NotebookShelf() {
  const notebooks = useNotebooks();
  const categories = useCategories();
  const removeCategory = useDeleteCategory();
  const [view, setView] = useState<CategoryView>("all");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [newIn, setNewIn] = useState<string | null | undefined>(undefined);
  const [editing, setEditing] = useState<NotebookSummary | null>(null);
  const [deletingNotebook, setDeletingNotebook] = useState<NotebookSummary | null>(null);
  const [categoryOpen, setCategoryOpen] = useState<{
    category?: Category;
  } | null>(null);
  const [deleting, setDeleting] = useState<Category | null>(null);

  const error = notebooks.error ?? categories.error;
  const loaded = notebooks.data && categories.data;
  const all = notebooks.data ?? [];
  const cats = categories.data ?? [];
  const full = all.length >= NOTEBOOKS.maxNotebooks;
  const categoriesFull = cats.length >= NOTEBOOK_CATEGORIES.maxCategories;

  const nameOf = new Map(cats.map((c) => [c.id, c.name]));
  const inNone = (n: NotebookSummary) => !n.categoryId || !nameOf.has(n.categoryId);
  const byCategory = new Map<string, number>();
  for (const n of all) if (n.categoryId) byCategory.set(n.categoryId, (byCategory.get(n.categoryId) ?? 0) + 1);

  const current = view === "all" || view === "none" || nameOf.has(view) ? view : "all";
  const search = query.trim().toLowerCase();
  const shown = search
    ? all.filter((n) => n.title.toLowerCase().includes(search))
    : current === "all"
      ? all
      : all.filter((n) => (current === "none" ? inNone(n) : n.categoryId === current));
  const withCategory = search !== "" || current === "all";
  const title = search
    ? `Results for "${query.trim()}"`
    : current === "all"
      ? "All notebooks"
      : current === "none"
        ? "No category"
        : (nameOf.get(current) ?? "");

  const pageCount = Math.max(1, Math.ceil(shown.length / PAGE_SIZE));
  if (loaded && page > pageCount) setPage(pageCount);
  const start = (Math.min(page, pageCount) - 1) * PAGE_SIZE;
  const rows = shown.slice(start, start + PAGE_SIZE);

  const changeView = (next: CategoryView) => {
    setView(next);
    setQuery("");
    setPage(1);
  };

  return (
    <Layout>
      <CategoryPanel
        categories={cats}
        counts={{
          all: all.length,
          none: all.filter(inNone).length,
          byCategory,
        }}
        view={search ? "" : current}
        onView={changeView}
        query={query}
        onQuery={(next) => {
          setQuery(next);
          setPage(1);
        }}
        searchDisabled={!all.length}
        categoriesFull={!loaded || categoriesFull}
        onNewCategory={() => setCategoryOpen({})}
        onRename={(category) => setCategoryOpen({ category })}
        onDelete={setDeleting}
      />

      <Main aria-labelledby="notebooks-view">
        <Head>
          <div>
            <Text as="h2" id="notebooks-view" $variant="h4">
              {loaded ? title : "Notebooks"}
            </Text>
            {loaded && (
              <Text $variant="small" $tone="muted">
                {plural(shown.length, "notebook")} ·{" "}
                {plural(
                  shown.reduce((sum, n) => sum + n.noteCount, 0),
                  "note",
                )}
                {full && ` · That's the most (${NOTEBOOKS.maxNotebooks}). Delete one to make a new one.`}
              </Text>
            )}
          </div>
          <Button
            disabled={!loaded || full}
            onClick={() => setNewIn(current === "all" || current === "none" ? null : current)}
          >
            <Icon name="add" size="sm" />
            New notebook
          </Button>
        </Head>

        {(notebooks.isPending || categories.isPending) && !error && <NotebookTableSkeleton />}
        {error && (
          <Problem role="alert">
            <Text $weight="bold">Couldn't load your notebooks. {errorMessage(error)}</Text>
            <Button
              variant="secondary"
              onClick={() => {
                notebooks.refetch();
                categories.refetch();
              }}
            >
              Try again
            </Button>
          </Problem>
        )}
        {loaded && (
          <NotebookTable
            withCategory={withCategory}
            footer={
              pageCount > 1 && (
                <>
                  <Text $variant="small" $tone="muted">
                    {start + 1}–{Math.min(start + PAGE_SIZE, shown.length)} of {shown.length}
                  </Text>
                  <Pagination
                    page={Math.min(page, pageCount)}
                    pageCount={pageCount}
                    label="Notebook pages"
                    onPageChange={setPage}
                  />
                </>
              )
            }
          >
            {rows.map((notebook) => (
              <NotebookRow
                key={notebook.id}
                notebook={notebook}
                category={
                  withCategory ? (notebook.categoryId && nameOf.get(notebook.categoryId)) || "No category" : undefined
                }
                onEdit={() => setEditing(notebook)}
                onDelete={() => setDeletingNotebook(notebook)}
              />
            ))}
            {rows.length === 0 && (
              <tr>
                <EmptyCell colSpan={tableColumns(withCategory)} role="status">
                  {search
                    ? `No notebook called "${query.trim()}". Check the spelling or clear the search.`
                    : current === "all"
                      ? "No notebooks yet. Make one for each subject."
                      : `No notebooks in ${title} yet.`}
                </EmptyCell>
              </tr>
            )}
          </NotebookTable>
        )}
      </Main>

      <NotebookModal open={newIn !== undefined} categoryId={newIn} onClose={() => setNewIn(undefined)} />
      <NotebookModal open={editing !== null} notebook={editing ?? undefined} onClose={() => setEditing(null)} />
      <DeleteNotebookModal
        key={deletingNotebook?.id}
        notebook={deletingNotebook}
        onClose={() => setDeletingNotebook(null)}
      />
      <CategoryModal
        open={categoryOpen !== null}
        category={categoryOpen?.category}
        onClose={() => setCategoryOpen(null)}
      />
      <Modal
        open={deleting !== null}
        onClose={() => setDeleting(null)}
        size="sm"
        title={`Delete "${deleting?.name ?? ""}"?`}
        description="Only the category goes. Its notebooks and notes stay, under No category."
        actions={
          <>
            <Button variant="secondary" onClick={() => setDeleting(null)}>
              Cancel
            </Button>
            <Button
              variant="delete"
              loading={removeCategory.isPending}
              onClick={() =>
                deleting &&
                removeCategory.mutate(deleting.id, {
                  onSuccess: () => setDeleting(null),
                })
              }
            >
              Delete category
            </Button>
          </>
        }
      >
        {removeCategory.error && (
          <Problem role="alert">
            <Text $variant="small" $weight="bold">
              Couldn't delete it. {errorMessage(removeCategory.error)}
            </Text>
          </Problem>
        )}
      </Modal>
    </Layout>
  );
}
