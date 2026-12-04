"use client";

import { Activity, useState } from "react";
import styled, { keyframes } from "styled-components";
import { useSchedule } from "../_hooks/useSchedule";
import { useToday } from "../_hooks/useToday";
import { useTodos } from "../_hooks/useTodos";
import type { ScheduleClass } from "../schema";
import { ClassEditor } from "./ClassEditor";
import { ScheduleSkeleton } from "./ScheduleSkeleton";
import { TaskBoard } from "./TaskBoard";
import { TodayClasses } from "./TodayClasses";
import { UploadSchedule } from "./UploadSchedule";
import { type View, ViewSwitch } from "./ViewSwitch";
import { WeekGrid } from "./WeekGrid";
import { WeekRail } from "./WeekRail";

const enter = keyframes`
  from {
    opacity: 0;
    translate: var(--from) 0;
  }
`;

const Week = styled.div`
  --from: -2rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  min-width: 0;

  &[data-view="todos"] {
    --from: 2rem;
  }

  &[data-enter] {
    animation: ${enter} 320ms cubic-bezier(0.2, 0.8, 0.2, 1);
  }

  @media (prefers-reduced-motion: reduce) {
    &[data-enter] {
      animation: none;
    }
  }

  @media (min-width: 64rem) {
    display: grid;
    flex: 1;
    grid-template-columns: 14rem minmax(0, 1fr);
    gap: 1rem;
    min-height: 0;

    &[data-view="todos"] {
      grid-template-columns: 19rem minmax(0, 1fr);
    }
  }
`;

const Calendar = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  min-width: 0;
  min-height: 0;
`;

type Step = { name: "week" } | { name: "upload" } | { name: "edit"; classes: ScheduleClass[]; fromUpload: boolean };

export function ScheduleView() {
  const { data, isPending } = useSchedule();
  const todos = useTodos();
  const [view, setView] = useState<View>("schedule");
  const [switched, setSwitched] = useState(false);
  const show = (next: View) => {
    if (next === view) return;
    setView(next);
    setSwitched(true);
  };
  const [step, setStep] = useState<Step>({ name: "week" });
  const today = useToday();
  const toWeek = () => setStep({ name: "week" });

  if (isPending) {
    return (
      <Week data-fit>
        <ScheduleSkeleton />
      </Week>
    );
  }
  const saved = data?.classes ?? [];

  if (step.name === "edit") {
    return <ClassEditor initial={step.classes} fromUpload={step.fromUpload} onDone={toWeek} />;
  }
  if (step.name === "upload" || saved.length === 0) {
    return (
      <UploadSchedule
        onRead={(classes) => setStep({ name: "edit", classes, fromUpload: true })}
        onCancel={saved.length > 0 ? toWeek : undefined}
      />
    );
  }

  return (
    <>
      <ViewSwitch view={view} onChange={show} left={todos.data?.todos.filter((t) => !t.done).length ?? 0} />
      <Activity mode={view === "schedule" ? "visible" : "hidden"}>
        <Week data-fit data-view="schedule" data-enter={switched || undefined}>
          <WeekRail
            classes={saved}
            onEdit={() => setStep({ name: "edit", classes: saved, fromUpload: false })}
            onUpload={() => setStep({ name: "upload" })}
          />
          <Calendar>
            {today && <TodayClasses classes={saved} today={today} />}
            <WeekGrid classes={saved} />
          </Calendar>
        </Week>
      </Activity>
      <Activity mode={view === "todos" ? "visible" : "hidden"}>
        <Week data-fit data-view="todos" data-enter={switched || undefined}>
          <TaskBoard />
        </Week>
      </Activity>
    </>
  );
}
