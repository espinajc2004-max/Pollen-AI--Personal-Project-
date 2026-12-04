import styled from "styled-components";
import { Icon } from "@/components/ui/media/Icon";
import { Text } from "@/components/ui/typography/Text";
import { theme } from "@/lib/theme";
import { DAYS, formatTime, type ScheduleClass } from "../schema";

const Warning = styled.div`
  display: flex;
  gap: 0.5rem;
  padding: 0.75rem 1rem;
  border: ${theme.border} solid ${theme.color.gold};
  border-radius: ${theme.radius.sm};
  background: ${theme.color.goldTint};
  color: ${theme.color.ink};

  ul {
    margin: 0.25rem 0 0;
    padding-left: 1.25rem;
  }
`;

const describe = (c: ScheduleClass) => c.code || c.subject || "A class";

type Props = {
  classes: ScheduleClass[];
  overlaps: [number, number][];
};

export function OverlapWarning({ classes, overlaps }: Props) {
  if (overlaps.length === 0) return null;
  return (
    <Warning role="status">
      <Icon name="warning" filled color="goldDark" />
      <div>
        <Text $weight="bold">
          {overlaps.length === 1 ? "2 classes overlap" : `${overlaps.length} pairs of classes overlap`}
        </Text>
        <ul>
          {overlaps.map(([a, b]) => (
            <li key={`${a}-${b}`}>
              {describe(classes[a])} and {describe(classes[b])} on {DAYS[classes[a].day]} (
              {formatTime(classes[a].start)}–{formatTime(classes[a].end)})
            </li>
          ))}
        </ul>
      </div>
    </Warning>
  );
}
