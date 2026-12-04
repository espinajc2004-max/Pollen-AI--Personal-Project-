import styled from "styled-components";
import { Icon } from "@/components/ui/media/Icon";
import { Text } from "@/components/ui/typography/Text";
import { theme } from "@/lib/theme";
import { DAYS, type Day } from "../schema";

const DayHead = styled.div`
  display: grid;
  place-items: center;
  padding-bottom: 0.75rem;
`;

const DayChip = styled.div`
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.25rem 0.375rem;
  max-width: 100%;
  min-height: 2.75rem;
  padding: 0.25rem 0.5rem;
  border: ${theme.border} solid ${theme.color.border};
  border-radius: ${theme.radius.md};
  box-shadow: 0 2px 0 ${theme.color.border};
  background: ${theme.color.surface};
  color: ${theme.color.ink};

  &[data-today] {
    border-color: ${theme.color.blueDark};
    box-shadow: 0 2px 0 ${theme.color.blueEdge};
    background: ${theme.color.blueDark};
    color: ${theme.color.surface};
  }
`;

const TodayTag = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.125rem;
  padding: 0 0.5rem;
  border-radius: ${theme.radius.pill};
  background: ${theme.color.gold};
  color: ${theme.color.ink};
  font-size: ${theme.text.small};
  font-weight: ${theme.weight.heavy};
`;

export function DayHeader({ day, isToday, off }: { day: Day; isToday: boolean; off: boolean }) {
  return (
    <DayHead data-off={off || undefined}>
      <DayChip data-today={isToday || undefined}>
        <Text as="h2" id={`day-${day}`} $variant="body" $weight="heavy">
          {DAYS[day]}
        </Text>
        {isToday && (
          <TodayTag>
            <Icon name="star" size="sm" filled />
            Today
          </TodayTag>
        )}
      </DayChip>
    </DayHead>
  );
}
