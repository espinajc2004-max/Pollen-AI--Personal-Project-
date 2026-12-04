import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getJson, putJson } from "@/lib/api";
import type { TodoColor } from "../_components/todoColors";
import type { Day } from "../schema";

export type TodoCategory = { id: string; name: string; color: TodoColor };
export type Todo = {
  id: string;
  categoryId: string | null;
  description: string;
  done: boolean;
  day: Day | null;
};
export type HistoryItem = Todo & { status: "done" | "deleted"; at: string };
export type TodoList = {
  todos: Todo[];
  categories: TodoCategory[];
  history?: HistoryItem[];
};

const TODOS = ["schedule", "todos"] as const;

export const useTodos = () =>
  useQuery({
    queryKey: TODOS,
    queryFn: () => getJson<TodoList>("/schedule/todos"),
  });

export function useSaveTodos() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: TODOS,
    scope: { id: "schedule-todos" },
    mutationFn: (list: TodoList) => putJson<TodoList>("/schedule/todos", list),
    onMutate: async (list) => {
      await queryClient.cancelQueries({ queryKey: TODOS });
      const before = queryClient.getQueryData<TodoList>(TODOS);
      queryClient.setQueryData<TodoList>(TODOS, (old) => ({ ...old, ...list }));
      return { before };
    },
    onError: (_error, _list, result) => queryClient.setQueryData(TODOS, result?.before),
    onSettled: () => {
      if (queryClient.isMutating({ mutationKey: TODOS }) === 1)
        return queryClient.invalidateQueries({ queryKey: TODOS });
    },
  });
}

export function moveTask(todos: Todo[], id: string, day: Day | null, before: string | null): Todo[] {
  const task = todos.find((t) => t.id === id);
  if (!task || before === id) return todos;
  const rest = todos.filter((t) => t.id !== id);
  let at = before ? rest.findIndex((t) => t.id === before) : -1;
  if (at < 0) {
    const last = rest.findLastIndex((t) => t.day === day);
    at = last < 0 ? rest.length : last + 1;
  }
  rest.splice(at, 0, { ...task, day });
  return rest;
}
