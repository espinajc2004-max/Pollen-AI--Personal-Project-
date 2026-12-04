import type { CSSProperties } from "react";
import styled from "styled-components";
import { Icon } from "@/components/ui/media/Icon";
import { theme } from "@/lib/theme";
import { formatTime, type ScheduleClass } from "../schema";
import { toMinutes } from "./calendarLayout";
import { colorVars, type SubjectColor } from "./subjectColors";

function timeRange(start: string, end: string) {
  const [from, to] = [formatTime(start), formatTime(end)];
  return from.slice(-2) === to.slice(-2) ? `${from.slice(0, -3)}–${to}` : `${from}–${to}`;
}

const Block = styled.li`
  position: absolute;
  top: calc(var(--top) / var(--hours) * 100% + 0.125rem);
  left: calc(var(--lane) / var(--lanes) * 100% + 0.125rem);
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-content: start;
  gap: 0.125rem;
  width: calc(100% / var(--lanes) - 0.25rem);
  height: calc(var(--length) / var(--hours) * 100% - 0.5rem);
  margin: 0;
  padding: 0.375rem 0.5rem;
  overflow: hidden;
  border: ${theme.border} solid var(--line);
  border-radius: ${theme.radius.sm};
  box-shadow: 0 ${theme.edge} 0 var(--edge);
  background: var(--fill);
  color: ${theme.color.ink};
  font-size: ${theme.text.small};
  line-height: ${theme.leading.tight};
  overflow-wrap: break-word;
  container-type: size;

  @container (max-height: 8.5rem) {
    > [data-extra="teacher"] {
      display: none;
    }
  }

  @container (max-height: 4.5rem) {
    > strong {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    > [data-extra] {
      display: none;
    }
  }

  &[data-clash] {
    padding-right: 1.5rem;
    border-style: dashed;
  }

  &[data-narrow] {
    padding: 0.25rem;
  }
`;

const ClashIcon = styled.span`
  position: absolute;
  top: 0.25rem;
  right: 0.25rem;
`;

const Time = styled.span`
  overflow-x: clip;
  color: var(--text);
  font-weight: ${theme.weight.heavy};
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const Subject = styled.strong`
  font-weight: ${theme.weight.heavy};
`;

const Code = styled(Subject)`
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const ScreenReaderOnly = styled.span`
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
`;

const Muted = styled.span`
  color: ${theme.color.muted};
`;

type Props = {
  c: ScheduleClass;
  clash: boolean;
  color: SubjectColor;
  firstHour: number;
  lane: number;
  lanes: number;
};

export function ClassBlock({ c, clash, color, firstHour, lane, lanes }: Props) {
  const narrow = lanes > 1;
  return (
    <Block
      data-clash={clash || undefined}
      data-narrow={narrow || undefined}
      style={
        {
          ...colorVars(color),
          "--top": (toMinutes(c.start) - firstHour * 60) / 60,
          "--length": (toMinutes(c.end) - toMinutes(c.start)) / 60,
          "--lane": lane,
          "--lanes": lanes,
        } as CSSProperties
      }
    >
      {clash && !narrow && (
        <ClashIcon>
          <Icon name="warning" size="sm" filled color="goldDark" label="Overlaps another class" />
        </ClashIcon>
      )}
      {narrow && c.code ? (
        <>
          <Code title={c.subject} aria-hidden>
            {c.code}
          </Code>
          <Time aria-hidden>{formatTime(c.start).slice(0, -3)}</Time>
          <ScreenReaderOnly>
            {[timeRange(c.start, c.end), c.subject, c.code, c.room, c.teacher, clash && "overlaps another class"]
              .filter(Boolean)
              .join(", ")}
          </ScreenReaderOnly>
        </>
      ) : (
        <>
          <Time>{timeRange(c.start, c.end)}</Time>
          <Subject>{c.subject}</Subject>
        </>
      )}
      {!narrow && (c.code || c.room) && <Muted data-extra>{[c.code, c.room].filter(Boolean).join(" · ")}</Muted>}
      {!narrow && c.teacher && <Muted data-extra="teacher">{c.teacher}</Muted>}
    </Block>
  );
}
