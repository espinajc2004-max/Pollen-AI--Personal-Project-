import { type QueryClient, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { JSONContent } from "@tiptap/core";
import { deleteJson, getJson, patchJson, postForm, postJson, putJson } from "@/lib/api";
import { NOTEBOOKS_KEY, type NotebookColor } from "./useNotebooks";

export type NoteSummary = {
  id: string;
  parentId: string | null;
  color: NotebookColor | null;
  title: string;
  preview: string;
  createdAt: string;
  updatedAt: string;
};
export type Note = {
  id: string;
  parentId: string | null;
  color: NotebookColor | null;
  title: string;
  content: JSONContent;
  createdAt: string;
  updatedAt: string;
  notebook: { id: string; title: string; color: NotebookColor };
};
export type NoteChange = {
  title?: string;
  content?: JSONContent;
  color?: NotebookColor | null;
};
export type ArchivedNote = {
  id: string;
  title: string;
  createdAt: string;
  archivedAt: string;
};
export type SummaryTopic = { title: string; content: JSONContent };
export type NoteSummaryDraft = {
  title: string;
  overview: string;
  topics: SummaryTopic[];
};

const listKey = (notebookId: string) => ["notes-list", notebookId];
const archivedKey = (notebookId: string) => ["notes-archived", notebookId];
const noteKey = (id: string) => ["notes", id];
const inBook = (notebookId: string) => `?notebookId=${encodeURIComponent(notebookId)}`;

export const notesApi = {
  list: (notebookId: string) => getJson<NoteSummary[]>(`/notes${inBook(notebookId)}`),
  get: (id: string) => getJson<Note>(`/notes/${id}`),
  create: (input: { notebookId: string; parentId?: string }) => postJson<Note>("/notes", input),
  update: ({ id, ...change }: NoteChange & { id: string }) =>
    patchJson<{
      id: string;
      title: string;
      color: NotebookColor | null;
      updatedAt: string;
    }>(`/notes/${id}`, change),
  remove: (id: string) => deleteJson(`/notes/${id}`),
  reorder: (ids: string[]) => putJson("/notes/order", { ids }),
  archived: (notebookId: string) => getJson<ArchivedNote[]>(`/notes/archived${inBook(notebookId)}`),
  archive: (id: string) => postJson<{ id: string; archivedAt: string }>(`/notes/${id}/archive`, {}),
  restore: (id: string) => postJson<{ id: string; archivedAt: null }>(`/notes/${id}/restore`, {}),
  summarize: (file: File) => {
    const form = new FormData();
    form.append("files", file);
    return postForm<NoteSummaryDraft>("/notes/summarize", form);
  },
  saveSummary: (body: NoteSummaryDraft & { notebookId: string }) => postJson<{ id: string }>("/notes/summary", body),
};

const refetchLists = (queryClient: QueryClient) =>
  Promise.all([
    queryClient.invalidateQueries({ queryKey: ["notes-list"] }),
    queryClient.invalidateQueries({ queryKey: ["notes-archived"] }),
    queryClient.invalidateQueries({ queryKey: NOTEBOOKS_KEY, exact: true }),
  ]);

export const useNotes = (notebookId: string) =>
  useQuery({
    queryKey: listKey(notebookId),
    queryFn: () => notesApi.list(notebookId),
  });

export const useArchivedNotes = (notebookId: string, enabled: boolean) =>
  useQuery({
    queryKey: archivedKey(notebookId),
    queryFn: () => notesApi.archived(notebookId),
    enabled,
  });

function useMove(mutationFn: (id: string) => Promise<unknown>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => refetchLists(queryClient),
  });
}
export const useArchiveNote = () => useMove(notesApi.archive);
export const useRestoreNote = () => useMove(notesApi.restore);

export const useNote = (id: string) =>
  useQuery({
    queryKey: noteKey(id),
    queryFn: () => notesApi.get(id),
    staleTime: Number.POSITIVE_INFINITY,
    retry: false,
    throwOnError: false,
  });

export function useCreateNote() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: notesApi.create,
    onSuccess: (note) => {
      queryClient.setQueryData(noteKey(note.id), note);
      return refetchLists(queryClient);
    },
  });
}

export function useUpdateNote() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: notesApi.update,
    onSuccess: (saved, { id, ...change }) => {
      queryClient.setQueryData<Note>(
        noteKey(id),
        (old) =>
          old && {
            ...old,
            ...change,
            title: saved.title,
            updatedAt: saved.updatedAt,
          },
      );
      return queryClient.invalidateQueries({ queryKey: ["notes-list"] });
    },
  });
}

export const useSummarize = () => useMutation({ mutationFn: notesApi.summarize });

export function useSaveSummary() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: notesApi.saveSummary,
    onSuccess: () => refetchLists(queryClient),
  });
}

export function useTypedTitle(notebookId: string) {
  const queryClient = useQueryClient();
  return (id: string, title: string) =>
    queryClient.setQueryData<NoteSummary[]>(listKey(notebookId), (old) =>
      old?.map((n) => (n.id === id ? { ...n, title } : n)),
    );
}

export function useDeleteNote() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: notesApi.remove,
    onSuccess: (_, id) => {
      queryClient.removeQueries({ queryKey: noteKey(id) });
      return refetchLists(queryClient);
    },
  });
}

function inOrder(list: NoteSummary[], ids: string[]) {
  const moved = new Set(ids);
  const byId = new Map(list.map((n) => [n.id, n]));
  let next = 0;
  return list.map((n) => (moved.has(n.id) ? (byId.get(ids[next++]) ?? n) : n));
}

export function useReorderNotes(notebookId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: notesApi.reorder,
    onMutate: async (ids) => {
      await queryClient.cancelQueries({ queryKey: listKey(notebookId) });
      const before = queryClient.getQueryData<NoteSummary[]>(listKey(notebookId));
      queryClient.setQueryData<NoteSummary[]>(listKey(notebookId), (old) => old && inOrder(old, ids));
      return { before };
    },
    onError: (_error, _ids, result) => queryClient.setQueryData(listKey(notebookId), result?.before),
    onSettled: () => queryClient.invalidateQueries({ queryKey: listKey(notebookId) }),
  });
}

export function shownColour(notes: NoteSummary[] | undefined, id: string | null): NotebookColor | null {
  const byId = new Map(notes?.map((n) => [n.id, n]));
  for (let n = id ? byId.get(id) : undefined, hops = 0; n && hops < byId.size; hops++) {
    if (n.color) return n.color;
    n = n.parentId ? byId.get(n.parentId) : undefined;
  }
  return null;
}
