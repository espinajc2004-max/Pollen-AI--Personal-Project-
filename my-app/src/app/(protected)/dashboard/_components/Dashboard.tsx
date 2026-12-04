"use client";

import type { ReactNode } from "react";
import styled from "styled-components";
import { theme } from "@/lib/theme";
import { useMe } from "../../_hooks/useMe";
import { useNotebooks } from "../../notebooks/_hooks/useNotebooks";
import { usePractices } from "../../practice/_hooks/usePractices";
import { useSchedule } from "../../schedule/_hooks/useSchedule";
import { useSaveTodos, useTodos } from "../../schedule/_hooks/useTodos";
import { DAYS, type Day } from "../../schedule/schema";
import { useActivity } from "../_hooks/useActivity";
import { useNow } from "../_hooks/useNow";
import { ActivityCard } from "./ActivityCard";
import { DashboardHero, type HeroStat } from "./DashboardHero";
import { KeepPracticing } from "./KeepPracticing";
import { RecentNotebooks } from "./RecentNotebooks";
import { TodayTodos } from "./TodayTodos";
import { UpNext } from "./UpNext";

const Grid = styled.div`
  display: grid;
  grid-template-areas: "hero" "next" "todos" "practice" "notes" "activity";
  gap: 1rem;

  @media (min-width: 48rem) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-template-areas: "hero hero" "next todos" "practice notes" "activity activity";
    gap: 1.25rem;
  }

  @media (min-width: 64rem) {
    grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr) minmax(0, 1fr);
    grid-template-rows: auto 1fr 1fr auto;
    grid-template-areas: "hero hero hero" "next todos practice" "next todos notes" "activity activity activity";
  }

  @media (min-width: 80rem) {
    grid-template-columns: minmax(0, 1.35fr) repeat(3, minmax(0, 1fr));
    gap: 1rem;
    grid-template-rows: auto 1fr;
    grid-template-areas: "hero activity activity activity" "next todos practice notes";
  }
`;

const dayOf = (now: Date) => (Object.keys(DAYS) as Day[])[(now.getDay() + 6) % 7];

export function Dashboard({ actions }: { actions: ReactNode }) {
  const me = useMe();
  const schedule = useSchedule();
  const todos = useTodos();
  const saveTodos = useSaveTodos();
  const practices = usePractices();
  const notebooks = useNotebooks();
  const activity = useActivity();
  const now = useNow();
  const today = now && dayOf(now);

  const stats: HeroStat[] = [
    {
      icon: "calendar_month",
      fill: theme.color.blueTint,
      text: theme.color.blueDark,
      count: schedule.data && today ? schedule.data.classes.filter((c) => c.day === today).length : undefined,
      word: ["class today", "classes today"],
    },
    {
      icon: "checklist",
      fill: theme.color.greenTint,
      text: theme.color.greenDark,
      count: todos.data && today ? todos.data.todos.filter((t) => t.day === today).length : undefined,
      word: ["to-do today", "to-dos today"],
    },
    {
      icon: "emoji_events",
      fill: theme.color.pinkTint,
      text: theme.color.pinkDark,
      count: practices.data?.filter((p) => p.attempts > 0).length,
      word: ["quiz done", "quizzes done"],
    },
    {
      icon: "book_2",
      fill: theme.color.goldTint,
      text: theme.color.ink,
      count: notebooks.data?.length,
      word: ["notebook", "notebooks"],
    },
  ];

  return (
    <Grid>
      <DashboardHero firstName={now ? me.data?.firstName : undefined} now={now} stats={stats} actions={actions} />
      <UpNext classes={schedule.data?.classes} today={today} now={now} />
      <TodayTodos list={todos.data} today={today} onSave={saveTodos.mutate} saveError={saveTodos.error} />
      <KeepPracticing practices={practices.data} />
      <RecentNotebooks notebooks={notebooks.data} />
      <ActivityCard activity={activity.data} />
    </Grid>
  );
}
