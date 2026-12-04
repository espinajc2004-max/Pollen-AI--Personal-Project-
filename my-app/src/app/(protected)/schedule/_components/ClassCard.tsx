import type { CSSProperties } from "react";
import { useFormContext, useFormState } from "react-hook-form";
import styled from "styled-components";
import { Input } from "@/components/ui/forms/Input";
import { Select } from "@/components/ui/forms/Select";
import { Icon } from "@/components/ui/media/Icon";
import { Text } from "@/components/ui/typography/Text";
import { SCHEDULE } from "@/lib/constants";
import { theme } from "@/lib/theme";
import { DAYS, type ScheduleValues } from "../schema";
import { colorVars, type SubjectColor } from "./subjectColors";

const Card = styled.fieldset`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;
  min-width: 0;
  margin: 0;
  padding: 1rem;
  border: ${theme.border} solid ${theme.color.border};
  border-top: 0.5rem solid var(--line);
  border-radius: ${theme.radius.md};
  box-shadow: 0 ${theme.edge} 0 ${theme.color.border};
  background: ${theme.color.surface};

  &[data-clash] {
    border-color: ${theme.color.gold};
    border-top-color: var(--line);
    background: ${theme.color.goldTint};
  }

  > legend {
    float: left;
    display: flex;
    grid-column: 1 / -1;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    padding: 0;
  }

  > * {
    min-width: 0;
  }

  > .wide {
    grid-column: 1 / -1;
  }

  @media (min-width: 48rem) {
    grid-template-columns: repeat(4, minmax(0, 1fr));

    > .half {
      grid-column: span 2;
    }
  }
`;

const ClassNumber = styled.span`
  display: inline-grid;
  place-items: center;
  width: 2rem;
  height: 2rem;
  margin-right: 0.5rem;
  border-radius: ${theme.radius.pill};
  background: var(--edge);
  color: ${theme.color.surface};
  font-size: ${theme.text.small};
  font-weight: ${theme.weight.heavy};
`;

const RemoveButton = styled.button`
  display: grid;
  place-items: center;
  width: 2.75rem;
  height: 2.75rem;
  border: 0;
  border-radius: ${theme.radius.pill};
  background: transparent;
  color: ${theme.color.muted};
  cursor: pointer;

  &:hover {
    background: ${theme.color.pinkTint};
    color: ${theme.color.pinkDark};
  }

  &:focus-visible {
    outline: 3px solid ${theme.color.blue};
  }
`;

type Props = {
  index: number;
  clash: boolean;
  color: SubjectColor;
  onRemove: () => void;
};

export function ClassCard({ index: i, clash, color, onRemove }: Props) {
  const { register } = useFormContext<ScheduleValues>();
  const { errors } = useFormState<ScheduleValues>();
  const e = errors.classes?.[i];

  return (
    <Card data-clash={clash || undefined} style={colorVars(color) as CSSProperties}>
      <legend>
        <Text as="span" $weight="heavy">
          <ClassNumber aria-hidden>{i + 1}</ClassNumber>
          Class {i + 1}
          {clash && (
            <Text as="span" $variant="small" $tone="muted">
              {" "}
              · overlaps
            </Text>
          )}
        </Text>
        <RemoveButton type="button" aria-label={`Remove class ${i + 1}`} onClick={onRemove}>
          <Icon name="delete" />
        </RemoveButton>
      </legend>
      <div className="wide">
        <Input
          label="Subject"
          placeholder="Enter the subject"
          maxLength={SCHEDULE.maxLength.subject}
          error={e?.subject?.message}
          {...register(`classes.${i}.subject` as const)}
        />
      </div>
      <div className="half">
        <Input
          label="Code"
          placeholder="e.g. IT 101"
          maxLength={SCHEDULE.maxLength.code}
          error={e?.code?.message}
          {...register(`classes.${i}.code` as const)}
        />
      </div>
      <div className="half">
        <Select label="Day" error={e?.day?.message} {...register(`classes.${i}.day` as const)}>
          {Object.entries(DAYS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>
      </div>
      <Input label="Start" type="time" error={e?.start?.message} {...register(`classes.${i}.start` as const)} />
      <Input label="End" type="time" error={e?.end?.message} {...register(`classes.${i}.end` as const)} />
      <Input
        label="Room"
        placeholder="Enter the room"
        maxLength={SCHEDULE.maxLength.room}
        error={e?.room?.message}
        {...register(`classes.${i}.room` as const)}
      />
      <Input
        label="Teacher"
        placeholder="Enter the teacher"
        maxLength={SCHEDULE.maxLength.teacher}
        error={e?.teacher?.message}
        {...register(`classes.${i}.teacher` as const)}
      />
    </Card>
  );
}
