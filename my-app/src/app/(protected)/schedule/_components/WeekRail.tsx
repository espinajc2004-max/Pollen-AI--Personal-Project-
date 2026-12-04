import styled from "styled-components";
import { Button } from "@/components/ui/actions/Button";
import { Icon } from "@/components/ui/media/Icon";
import { Text } from "@/components/ui/typography/Text";
import { theme } from "@/lib/theme";
import { clashes, type ScheduleClass } from "../schema";
import { WeekStats } from "./WeekStats";

const Rail = styled.aside`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem;
  border: ${theme.border} solid ${theme.color.blueTint};
  border-radius: ${theme.radius.md};
  background: ${theme.color.blueTint};

  @media (min-width: 64rem) {
    flex-direction: column;
    flex-wrap: nowrap;
    align-items: stretch;
    min-height: 0;
    overflow-y: auto;
  }
`;

const Title = styled.div`
  display: flex;
  flex: 1 1 100%;
  align-items: center;
  gap: 0.75rem;

  @media (min-width: 64rem) {
    flex: none;
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }
`;

const Badge = styled.span`
  display: grid;
  flex: none;
  place-items: center;
  width: 2.75rem;
  height: 2.75rem;
  border-radius: ${theme.radius.pill};
  box-shadow: 0 ${theme.edge} 0 ${theme.color.blueEdge};
  background: ${theme.color.blueDark};
  color: ${theme.color.surface};
`;

const Accent = styled.span`
  color: ${theme.color.blueDark};
`;

const Overlap = styled.p`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin: 0;
  padding: 0.5rem 0.75rem;
  border: ${theme.border} solid ${theme.color.gold};
  border-radius: ${theme.radius.sm};
  background: ${theme.color.goldTint};
  color: ${theme.color.ink};
  font-size: ${theme.text.small};
  font-weight: ${theme.weight.bold};
`;

const Actions = styled.div`
  display: grid;
  flex: 1 1 100%;
  grid-template-columns: repeat(auto-fit, minmax(8.5rem, 1fr));
  gap: 0.5rem;

  > button {
    padding-inline: 0.5rem;
    white-space: nowrap;
  }

  @media (min-width: 48rem) {
    display: flex;
    flex: none;
  }

  @media (min-width: 64rem) {
    flex-direction: column;
    margin-top: auto;
  }
`;

type Props = {
  classes: ScheduleClass[];
  onEdit: () => void;
  onUpload: () => void;
};

export function WeekRail({ classes, onEdit, onUpload }: Props) {
  const overlaps = clashes(classes).length;
  return (
    <Rail aria-labelledby="week-title">
      <Title>
        <Badge>
          <Icon name="calendar_month" filled />
        </Badge>
        <div>
          <Text as="h2" id="week-title" $variant="h4">
            Your <Accent>school week</Accent>
          </Text>
          <Text $variant="small" $tone="muted">
            {classes.length} classes, all in one place
          </Text>
        </div>
      </Title>
      <WeekStats classes={classes} />
      {overlaps > 0 && (
        <Overlap>
          <Icon name="warning" size="sm" filled color="goldDark" />
          {overlaps === 1 ? "2 classes overlap" : `${overlaps} pairs of classes overlap`} (dashed)
        </Overlap>
      )}
      <Actions>
        <Button variant="update" onClick={onEdit}>
          <Icon name="edit" size="sm" />
          Edit classes
        </Button>
        <Button variant="secondary" onClick={onUpload}>
          <Icon name="upload" size="sm" />
          New schedule
        </Button>
      </Actions>
    </Rail>
  );
}
