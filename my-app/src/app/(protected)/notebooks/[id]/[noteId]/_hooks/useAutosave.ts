import { useEffect, useEffectEvent, useRef, useState } from "react";
import { ApiError, errorMessage } from "@/lib/api";
import { type NoteChange, useUpdateNote } from "../../../_hooks/useNotes";

const WAIT_MS = 1000;
const RETRY_MS = 5000;

export type SaveStatus = "saved" | "waiting" | "saving" | "failed";

export function useAutosave(id: string) {
  const update = useUpdateNote();
  const pending = useRef<NoteChange>({});
  const inFlight = useRef(false);
  const timer = useRef<number | undefined>(undefined);
  const [status, setStatus] = useState<SaveStatus>("saved");
  const [problem, setProblem] = useState<string>();

  const hasPending = () => Object.keys(pending.current).length > 0;

  function flush() {
    window.clearTimeout(timer.current);
    timer.current = undefined;
    if (inFlight.current || !hasPending()) return;
    const change = pending.current;
    pending.current = {};
    inFlight.current = true;
    setStatus("saving");
    update.mutate(
      { id, ...change },
      {
        onSuccess: () => {
          setProblem(undefined);
          setStatus(hasPending() ? "waiting" : "saved");
        },
        onError: (error) => {
          pending.current = { ...change, ...pending.current };
          setStatus("failed");
          const fields = error instanceof ApiError && error.status === 400 ? error.fields : undefined;
          setProblem(fields?.content?.[0] ?? fields?.title?.[0] ?? errorMessage(error));
          if (!fields) timer.current = window.setTimeout(flush, RETRY_MS);
        },
        onSettled: () => {
          inFlight.current = false;
          if (hasPending() && !timer.current) timer.current = window.setTimeout(flush, WAIT_MS);
        },
      },
    );
  }

  function queue(change: NoteChange) {
    pending.current = { ...pending.current, ...change };
    setStatus("waiting");
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      timer.current = undefined;
      flush();
    }, WAIT_MS);
  }

  const flushNow = useEffectEvent(flush);
  useEffect(() => () => flushNow(), []);

  useEffect(() => {
    if (status === "saved") return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [status]);

  return { queue, status, problem };
}
