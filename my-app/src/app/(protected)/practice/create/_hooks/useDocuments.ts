import { useIsMutating, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { ApiError, deleteJson, errorMessage, getFile, getJson, postForm } from "@/lib/api";
import { DOCUMENTS } from "@/lib/constants";

export type SavedDocument = {
  id: string;
  name: string;
  type: string;
  size: number;
  createdAt: string;
};

const LIST = ["documents"] as const;
const UPLOAD = ["documents", "upload"] as const;
const fileKey = (id: string) => ["document-file", id];

const problemOf = (error: Error) => (error instanceof ApiError && error.fields?.files?.[0]) || errorMessage(error);

export function useDocuments(onFile: (file?: File) => void) {
  const queryClient = useQueryClient();
  const list = useQuery({
    queryKey: LIST,
    queryFn: () => getJson<SavedDocument[]>("/documents"),
    throwOnError: false,
  });
  const docs = list.data ?? [];
  const [pickedId, setPickedId] = useState<string>();
  const [problem, setProblem] = useState<string>();
  const latest = useRef<string | undefined>(undefined);
  const refresh = () => queryClient.invalidateQueries({ queryKey: LIST });

  const upload = useMutation({
    mutationKey: UPLOAD,
    mutationFn: (file: File) => {
      const form = new FormData();
      form.append("files", file);
      return postForm<SavedDocument>("/documents", form);
    },
    onSuccess: (doc, file) => queryClient.setQueryData(fileKey(doc.id), file),
    onError: (error) => setProblem(problemOf(error)),
    onSettled: refresh,
  });
  const uploading = useIsMutating({ mutationKey: UPLOAD });

  const remove = useMutation({
    mutationFn: (doc: SavedDocument) => deleteJson(`/documents/${doc.id}`),
    onSuccess: (_, doc) => {
      queryClient.removeQueries({ queryKey: fileKey(doc.id) });
      if (latest.current === doc.id) pick();
    },
    onError: (error) => setProblem(problemOf(error)),
    onSettled: refresh,
  });

  function add(picked: File[]) {
    const fresh = picked.filter((f) => !docs.some((d) => d.name === f.name && d.size === f.size));
    const room = DOCUMENTS.maxFiles - docs.length - uploading;
    setProblem(
      fresh.length > room ? `Keep up to ${DOCUMENTS.maxFiles} documents. Remove one to add another.` : undefined,
    );
    for (const file of fresh.slice(0, Math.max(room, 0))) upload.mutate(file);
  }

  function withFile(doc: SavedDocument, use: (file: File) => void) {
    queryClient
      .fetchQuery({
        queryKey: fileKey(doc.id),
        queryFn: () => getFile(`/documents/${doc.id}/file`, doc.name, doc.type),
        staleTime: Number.POSITIVE_INFINITY,
      })
      .then(use, () => setProblem(`Couldn't open "${doc.name}". Try again.`));
  }

  function pick(doc?: SavedDocument) {
    latest.current = doc?.id;
    setPickedId(doc?.id);
    setProblem(undefined);
    onFile(undefined);
    if (doc)
      withFile(doc, (file) => {
        if (latest.current === doc.id) onFile(file);
      });
  }

  return {
    docs,
    loading: list.isPending,
    pickedId,
    uploading,
    problem: problem ?? (list.isError ? "Couldn't load your saved documents. Refresh to try again." : undefined),
    add,
    pick,
    withFile,
    remove: remove.mutate,
  };
}
