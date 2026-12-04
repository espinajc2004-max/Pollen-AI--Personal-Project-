import { type PointerEvent, useState } from "react";
import styled from "styled-components";
import { Skeleton } from "@/components/ui/feedback/Skeleton";
import { Icon } from "@/components/ui/media/Icon";
import { Text } from "@/components/ui/typography/Text";
import { theme } from "@/lib/theme";
import { type Activity, buildGraph, type Cell, describe, formatDay, level, monthOf, weekdayOf } from "./activityDays";
import { CardLoading, DashboardCard } from "./DashboardCard";

const PHONE_WEEKS = 17;
const SIDE_WEEKS = 26;

const Parts = styled.div`
  position: relative;
  display: grid;
  gap: 1.25rem;

  @media (min-width: 64rem) {
    grid-template-columns: auto minmax(12rem, 1fr);
    align-items: end;
  }
`;

const Graph = styled.div`
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  column-gap: 0.25rem;
`;

const DayNames = styled.div`
  display: grid;
  grid-template-rows: 1rem repeat(7, minmax(0, 1fr));
  gap: 2px;
  color: ${theme.color.muted};
  font-size: 0.625rem;
  font-weight: ${theme.weight.bold};
  line-height: 1;

  > span {
    display: flex;
    align-items: center;
  }
`;

const Weeks = styled.div`
  display: grid;
  grid-auto-flow: column;
  grid-template-rows: 1rem repeat(7, auto);
  grid-auto-columns: minmax(0, 0.875rem);
  gap: 2px;

  > [data-far],
  > [data-mid] {
    display: none;
  }

  @media (min-width: 48rem) {
    > [data-far],
    > [data-mid] {
      display: block;
    }
  }

  @media (min-width: 80rem) {
    > [data-far] {
      display: none;
    }
  }
`;

const Month = styled.span`
  overflow: visible;
  color: ${theme.color.muted};
  font-size: 0.625rem;
  font-weight: ${theme.weight.bold};
  line-height: 1rem;
  white-space: nowrap;
`;

const Square = styled.span`
  aspect-ratio: 1;
  border-radius: 2px;
  background: ${theme.color.border};

  &[data-level="1"] {
    background: color-mix(in srgb, ${theme.color.green} 35%, ${theme.color.surface});
  }
  &[data-level="2"] {
    background: color-mix(in srgb, ${theme.color.green} 65%, ${theme.color.surface});
  }
  &[data-level="3"] {
    background: ${theme.color.green};
  }
  &[data-level="4"] {
    background: ${theme.color.greenDark};
  }
  &[data-future] {
    background: transparent;
  }
  &[data-hover] {
    outline: 2px solid ${theme.color.ink};
    outline-offset: 1px;
  }
`;

const Legend = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 2px;
  margin-top: 0.5rem;
  color: ${theme.color.muted};
  font-size: ${theme.text.small};
  font-weight: ${theme.weight.bold};

  > ${Square} {
    width: 0.75rem;
  }

  > span:first-child {
    margin-right: 0.25rem;
  }

  > span:last-child {
    margin-left: 0.25rem;
  }
`;

const Week = styled.div`
  display: grid;
  gap: 0.5rem;
`;

const Bars = styled.ol`
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 2px;
  height: 5.5rem;
  margin: 0;
  padding: 0;
  border-bottom: 1px solid ${theme.color.border};
  list-style: none;
`;

const Slot = styled.li`
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  align-items: center;
  gap: 0.125rem;
  margin: 0;
  color: ${theme.color.ink};
  font-size: ${theme.text.small};
  font-weight: ${theme.weight.heavy};
`;

const Bar = styled.span`
  width: min(100%, 1.5rem);
  height: var(--h);
  border-radius: 4px 4px 0 0;
  background: ${theme.color.blue};

  [data-hover] > & {
    background: ${theme.color.blueDark};
  }
`;

const Days = styled.ol`
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 2px;
  margin: 0;
  padding: 0;
  color: ${theme.color.muted};
  font-size: 0.75rem;
  font-weight: ${theme.weight.bold};
  list-style: none;
  text-align: center;

  > [data-today] {
    color: ${theme.color.ink};
    font-weight: ${theme.weight.heavy};
  }
`;

const Tip = styled.div`
  position: absolute;
  z-index: 2;
  padding: 0.375rem 0.625rem;
  border-radius: ${theme.radius.sm};
  background: ${theme.color.ink};
  color: ${theme.color.surface};
  font-size: ${theme.text.small};
  line-height: ${theme.leading.tight};
  white-space: nowrap;
  pointer-events: none;
  transform: translate(-50%, calc(-100% - 0.5rem));

  > strong {
    display: block;
    font-weight: ${theme.weight.heavy};
  }
`;

const Streak = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.25rem 0.75rem 0.25rem 0.5rem;
  border: ${theme.border} solid ${theme.color.gold};
  border-radius: ${theme.radius.pill};
  background: ${theme.color.goldTint};
  color: ${theme.color.ink};
  font-size: ${theme.text.small};
  font-weight: ${theme.weight.heavy};
  white-space: nowrap;
`;

const VisuallyHidden = styled.div`
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
`;

type Tooltip = { day: string; text: string; x: number; y: number };

export function ActivityCard({ activity }: { activity: Activity | undefined }) {
  const graph = activity && buildGraph(activity);
  return (
    <DashboardCard
      area="activity"
      title="Your activity"
      icon="local_fire_department"
      tone="gold"
      aside={
        graph && (
          <Streak>
            <Icon name="local_fire_department" size="sm" color="orange" filled />
            {graph.streak ? `${graph.streak}-day streak` : "Start a streak today!"}
          </Streak>
        )
      }
    >
      {graph && activity ? <Content graph={graph} today={activity.today} /> : <Loading />}
    </DashboardCard>
  );
}

function Loading() {
  return (
    <CardLoading>
      <Skeleton height="7rem" radius="md" />
    </CardLoading>
  );
}

function Content({ graph, today }: { graph: ReturnType<typeof buildGraph>; today: string }) {
  const [tip, setTip] = useState<Tooltip | null>(null);
  const cells = new Map([...graph.weeks.flat(), ...graph.lastWeek].map((c) => [c.day, c]));
  const best = Math.max(1, ...graph.lastWeek.map((c) => c.total));
  const weekTotal = graph.lastWeek.reduce((sum, c) => sum + c.total, 0);

  const show = (e: PointerEvent<HTMLElement>) => {
    const target = (e.target as HTMLElement).closest<HTMLElement>("[data-day]");
    const cell = target && cells.get(target.dataset.day ?? "");
    if (!target || !cell || cell.future) return setTip(null);
    const box = e.currentTarget.closest<HTMLElement>("[data-parts]")?.getBoundingClientRect();
    const mark = target.getBoundingClientRect();
    if (!box) return;
    setTip({
      day: cell.day,
      text: describe(cell),
      x: mark.left + mark.width / 2 - box.left,
      y: mark.top - box.top,
    });
  };
  const hide = () => setTip(null);

  return (
    <Parts data-parts="">
      <div>
        <Graph role="img" aria-label={`${graph.activeDays} active days in the last year, ${graph.streak}-day streak`}>
          <DayNames aria-hidden="true">
            <span />
            {["Mon", "", "Wed", "", "Fri", "", ""].map((name, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: fixed rows
              <span key={i}>{name}</span>
            ))}
          </DayNames>
          <Weeks aria-hidden="true" onPointerOver={show} onPointerLeave={hide}>
            {graph.weeks.map((week, w) => {
              const back = graph.weeks.length - 1 - w;
              const age = {
                "data-far": back >= SIDE_WEEKS ? "" : undefined,
                "data-mid": back >= PHONE_WEEKS && back < SIDE_WEEKS ? "" : undefined,
              };
              const newMonth = w > 0 && monthOf(week[0].day) !== monthOf(graph.weeks[w - 1][0].day);
              return [
                <Month key={`m-${week[0].day}`} {...age}>
                  {newMonth && back > 0 ? monthOf(week[0].day) : ""}
                </Month>,
                ...week.map((cell) => (
                  <Square
                    key={cell.day}
                    data-day={cell.day}
                    data-level={level(cell.total)}
                    {...age}
                    data-future={cell.future ? "" : undefined}
                    data-hover={tip?.day === cell.day ? "" : undefined}
                  />
                )),
              ];
            })}
          </Weeks>
        </Graph>
        <Legend aria-hidden="true">
          <span>Less</span>
          {[0, 1, 2, 3, 4].map((n) => (
            <Square key={n} data-level={n} />
          ))}
          <span>More</span>
        </Legend>
        <VisuallyHidden>
          <ul aria-label="Active days">
            {graph.weeks
              .flat()
              .filter((c) => c.total > 0)
              .map((c) => (
                <li key={c.day}>
                  {formatDay(c.day)}: {describe(c)}
                </li>
              ))}
          </ul>
        </VisuallyHidden>
      </div>

      <Week>
        <Text as="h3" $variant="small" $tone="muted" $weight="heavy">
          Last 7 days · {weekTotal} {weekTotal === 1 ? "thing" : "things"} done
        </Text>
        <Bars aria-hidden="true" onPointerOver={show} onPointerLeave={hide}>
          {graph.lastWeek.map((cell: Cell) => (
            <Slot key={cell.day} data-day={cell.day} data-hover={tip?.day === cell.day ? "" : undefined}>
              {cell.total > 0 && <span>{cell.total}</span>}
              <Bar style={{ "--h": `${(cell.total / best) * 80}%` } as Record<string, string>} />
            </Slot>
          ))}
        </Bars>
        <Days aria-hidden="true">
          {graph.lastWeek.map((cell) => (
            <li key={cell.day} data-today={cell.day === today ? "" : undefined}>
              {weekdayOf(cell.day)}
            </li>
          ))}
        </Days>
        <VisuallyHidden>
          <table>
            <caption>Last 7 days</caption>
            <tbody>
              {graph.lastWeek.map((cell) => (
                <tr key={cell.day}>
                  <th scope="row">{formatDay(cell.day)}</th>
                  <td>{describe(cell)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </VisuallyHidden>
      </Week>

      {tip && (
        <Tip style={{ left: tip.x, top: tip.y }} aria-hidden="true">
          <strong>{tip.text}</strong>
          {formatDay(tip.day)}
        </Tip>
      )}
    </Parts>
  );
}
