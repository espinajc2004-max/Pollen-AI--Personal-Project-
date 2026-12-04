import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { deleteJson, getJson, patchJson, postJson } from "@/lib/api";
import type { NOTEBOOKS } from "@/lib/constants";

export type NotebookColor = (typeof NOTEBOOKS.colors)[number][0];
export type Notebook = {
  id: string;
  title: string;
  color: NotebookColor;
  categoryId: string | null;
  createdAt: string;
  updatedAt: string;
};
export type NotebookSummary = Notebook & { noteCount: number };
export type NotebookValues = {
  title: string;
  color: NotebookColor;
  categoryId: string | null;
};
export type Category = { id: string; name: string; createdAt: string };

export const NOTEBOOKS_KEY = ["notebooks"] as const;
const CATEGORIES_KEY = ["notebook-categories"] as const;
const notebookKey = (id: string) => ["notebooks", id];

const notebooksApi = {
  list: () => getJson<NotebookSummary[]>("/notebooks"),
  get: (id: string) => getJson<Notebook>(`/notebooks/${id}`),
  create: (values: NotebookValues) => postJson<Notebook>("/notebooks", values),
  update: ({ id, ...values }: NotebookValues & { id: string }) => patchJson<Notebook>(`/notebooks/${id}`, values),
  remove: (id: string) => deleteJson(`/notebooks/${id}`),
  categories: () => getJson<Category[]>("/notebook-categories"),
  createCategory: (name: string) => postJson<Category>("/notebook-categories", { name }),
  renameCategory: ({ id, name }: { id: string; name: string }) =>
    patchJson<Category>(`/notebook-categories/${id}`, { name }),
  removeCategory: (id: string) => deleteJson(`/notebook-categories/${id}`),
};

export const useNotebooks = () => useQuery({ queryKey: NOTEBOOKS_KEY, queryFn: notebooksApi.list });

export const useNotebook = (id: string) =>
  useQuery({
    queryKey: notebookKey(id),
    queryFn: () => notebooksApi.get(id),
    retry: false,
    throwOnError: false,
  });

export function useCreateNotebook() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: notebooksApi.create,
    onSuccess: (notebook) => {
      queryClient.setQueryData(notebookKey(notebook.id), notebook);
      return queryClient.invalidateQueries({
        queryKey: NOTEBOOKS_KEY,
        exact: true,
      });
    },
  });
}

export function useUpdateNotebook() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: notebooksApi.update,
    onSuccess: (notebook) => {
      queryClient.setQueryData(notebookKey(notebook.id), notebook);
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: NOTEBOOKS_KEY, exact: true }),
        queryClient.invalidateQueries({ queryKey: ["notes"] }),
      ]);
    },
  });
}

export function useDeleteNotebook() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: notebooksApi.remove,
    onSuccess: (_, id) => {
      queryClient.removeQueries({ queryKey: notebookKey(id) });
      return queryClient.invalidateQueries({
        queryKey: NOTEBOOKS_KEY,
        exact: true,
      });
    },
  });
}

export const useCategories = () => useQuery({ queryKey: CATEGORIES_KEY, queryFn: notebooksApi.categories });

function useCategoryChange<T>(mutationFn: (input: T) => Promise<unknown>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: CATEGORIES_KEY }),
        queryClient.invalidateQueries({ queryKey: NOTEBOOKS_KEY }),
      ]),
  });
}
export const useCreateCategory = () => useCategoryChange(notebooksApi.createCategory);
export const useRenameCategory = () => useCategoryChange(notebooksApi.renameCategory);
export const useDeleteCategory = () => useCategoryChange(notebooksApi.removeCategory);
