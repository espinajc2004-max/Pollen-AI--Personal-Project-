import type { CSSProperties } from "react";
import styled from "styled-components";
import { Skeleton } from "@/components/ui/feedback/Skeleton";
import { theme } from "@/lib/theme";

const Rail = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem;
  border-radius: ${theme.radius.md};
  background: ${theme.color.blueTint};

  @media (min-width: 64rem) {
    flex-direction: column;
    flex-wrap: nowrap;
    align-items: stretch;
    min-height: 0;
  }
`;

const Title = styled.div`
  display: grid;
  flex: 1;
  gap: 0.5rem;

  @media (min-width: 64rem) {
    flex: none;
  }
`;

const Stats = styled.div`
  display: grid;
  flex: 1 1 100%;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.5rem;

  @media (min-width: 48rem) {
    grid-template-columns: repeat(4, 9rem);
  }

  @media (min-width: 64rem) {
    flex: none;
    grid-template-columns: minmax(0, 1fr);
  }
`;

const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;

  @media (min-width: 64rem) {
    flex-direction: column;
    margin-top: auto;
  }
`;

const HOURS = 10;

const Calendar = styled.div`
  display: grid;
  grid-template-columns: 3.5rem repeat(5, minmax(0, 1fr));
  grid-template-rows: auto minmax(${HOURS * 3.5}rem, 1fr);
  gap: 0.75rem 0.25rem;
  padding: 0.75rem 0.75rem 0.75rem 0;
  border: ${theme.border} solid ${theme.color.border};
  border-radius: ${theme.radius.md};
  box-shadow: 0 ${theme.edge} 0 ${theme.color.border};
  background: ${theme.color.surface};

  @media (min-width: 64rem) {
    grid-template-rows: auto minmax(${HOURS * 2.5}rem, 1fr);
    min-height: 0;
  }
`;

const Hours = styled.div`
  position: relative;

  > * {
    position: absolute;
    top: calc(var(--at) / ${HOURS} * 100% + 0.25rem);
    right: 0.5rem;
  }
`;

const Day = styled.div`
  position: relative;
  min-width: 0;
  border-radius: ${theme.radius.sm};
  background: linear-gradient(to bottom, ${theme.color.surfaceAlt} 50%, ${theme.color.surface} 50%) 0 0 / 100%
    calc(200% / ${HOURS});

  > * {
    position: absolute;
    top: calc(var(--at) / ${HOURS} * 100%);
    height: calc(var(--len) / ${HOURS} * 100%);
    left: 0.25rem;
    right: 0.25rem;
  }
`;

const DAYS = [
  [
    [0, 1.5],
    [2, 2],
    [6, 1.5],
  ],
  [
    [1, 2],
    [4.5, 1.5],
    [7.5, 1.5],
  ],
  [
    [0, 1.5],
    [3, 1.5],
    [5.5, 2],
  ],
  [
    [1.5, 2],
    [5, 1.5],
  ],
  [
    [0.5, 1.5],
    [3, 2],
    [7, 1.5],
  ],
];

const VisuallyHidden = styled.span`
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
`;

export function ScheduleSkeleton() {
  return (
    <>
      <VisuallyHidden role="status">Loading your schedule</VisuallyHidden>
      <Rail>
        <Skeleton width="2.75rem" height="2.75rem" radius="pill" />
        <Title>
          <Skeleton width="9rem" height="1.25rem" />
          <Skeleton width="11rem" />
        </Title>
        <Stats>
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} height="2.5rem" radius="pill" />
          ))}
        </Stats>
        <Actions>
          <Skeleton width="10rem" height="2.75rem" />
          <Skeleton width="10rem" height="2.75rem" />
        </Actions>
      </Rail>
      <Calendar>
        <div />
        {DAYS.map((_, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: fixed list that never reorders
          <Skeleton key={i} height="2.75rem" radius="md" />
        ))}
        <Hours>
          {Array.from({ length: HOURS }, (_, hour) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: fixed hour rows that never reorder
            <span key={hour} style={{ "--at": hour } as CSSProperties}>
              <Skeleton width="2rem" />
            </span>
          ))}
        </Hours>
        {DAYS.map((blocks, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: fixed list that never reorders
          <Day key={i}>
            {blocks.map(([at, length]) => (
              <span key={at} style={{ "--at": at, "--len": length } as CSSProperties}>
                <Skeleton height="100%" radius="md" />
              </span>
            ))}
          </Day>
        ))}
      </Calendar>
    </>
  );
}
