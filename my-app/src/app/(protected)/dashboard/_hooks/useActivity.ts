import { useQuery } from "@tanstack/react-query";
import { getJson } from "@/lib/api";
import type { Activity } from "../_components/activityDays";

export const useActivity = () =>
  useQuery({
    queryKey: ["activity"],
    queryFn: () => getJson<Activity>("/activity"),
  });
