import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getJson, postForm, putJson } from "@/lib/api";
import type { ScheduleClass } from "../schema";

export type Schedule = { classes: ScheduleClass[]; updatedAt: string | null };

const SCHEDULE = ["schedule"] as const;

export const useSchedule = () =>
  useQuery({
    queryKey: SCHEDULE,
    queryFn: () => getJson<Schedule>("/schedule"),
  });

export const useReadSchedule = () =>
  useMutation({
    mutationFn: (file: File) => {
      const form = new FormData();
      form.append("files", file);
      return postForm<{ classes: ScheduleClass[] }>("/schedule/read", form);
    },
  });

export function useSaveSchedule() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (classes: ScheduleClass[]) => putJson<Schedule>("/schedule", { classes }),
    onSuccess: (saved) => queryClient.setQueryData(SCHEDULE, saved),
  });
}
