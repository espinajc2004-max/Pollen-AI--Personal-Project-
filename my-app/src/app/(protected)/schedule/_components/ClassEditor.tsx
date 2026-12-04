"use client";

import { FormProvider, useFieldArray, useForm, useWatch } from "react-hook-form";
import styled from "styled-components";
import { Icon } from "@/components/ui/media/Icon";
import { Text } from "@/components/ui/typography/Text";
import { ApiError, errorMessage } from "@/lib/api";
import { SCHEDULE } from "@/lib/constants";
import { theme } from "@/lib/theme";
import { zodResolver } from "@/lib/zodResolver";
import { useSaveSchedule } from "../_hooks/useSchedule";
import {
  byDayThenTime,
  clashes,
  EMPTY_CLASS,
  type ScheduleClass,
  type ScheduleValues,
  scheduleSchema,
} from "../schema";
import { ClassCard } from "./ClassCard";
import { ClassEditorActions } from "./ClassEditorActions";
import { ClassEditorHead } from "./ClassEditorHead";
import { OverlapWarning } from "./OverlapWarning";
import { subjectColors } from "./subjectColors";

const Form = styled.form`
  display: grid;
  gap: 1rem;
`;

const Fields = styled.fieldset`
  display: grid;
  gap: 1rem;
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
`;

const List = styled.ol`
  display: grid;
  gap: 1rem;
  margin: 0;
  padding: 0;
  list-style: none;

  > li {
    margin: 0;
  }

  @media (min-width: 100rem) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
`;

const Failure = styled.p`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin: 0;
  color: ${theme.color.pinkDark};
  font-weight: ${theme.weight.bold};
`;

type Props = {
  initial: ScheduleClass[];
  fromUpload: boolean;
  onDone: () => void;
};

export function ClassEditor({ initial, fromUpload, onDone }: Props) {
  const save = useSaveSchedule();
  const methods = useForm<ScheduleValues>({
    resolver: zodResolver(scheduleSchema),
    defaultValues: { classes: initial.length ? initial : [EMPTY_CLASS] },
  });
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = methods;
  const { fields, append, remove } = useFieldArray({
    control,
    name: "classes",
  });
  const watched = useWatch({ control, name: "classes" }) as ScheduleClass[];
  const overlaps = clashes(watched);
  const clashing = new Set(overlaps.flat());
  const colorOf = subjectColors([...watched].sort(byDayThenTime).map((c) => c.subject));

  const serverError =
    save.error instanceof ApiError && save.error.fields?.classes
      ? save.error.fields.classes[0]
      : save.error && errorMessage(save.error);

  return (
    <FormProvider {...methods}>
      <Form
        noValidate
        aria-busy={save.isPending}
        onSubmit={handleSubmit(({ classes }) => save.mutate([...classes].sort(byDayThenTime), { onSuccess: onDone }))}
      >
        <ClassEditorHead fromUpload={fromUpload} found={initial.length} />
        <OverlapWarning classes={watched} overlaps={overlaps} />

        <Fields disabled={save.isPending}>
          <List>
            {fields.map((field, i) => (
              <li key={field.id}>
                <ClassCard
                  index={i}
                  clash={clashing.has(i)}
                  color={colorOf(watched[i]?.subject ?? "")}
                  onRemove={() => remove(i)}
                />
              </li>
            ))}
          </List>
          {fields.length === 0 && <Text $tone="muted">No classes. Add one, or save to clear your schedule.</Text>}
          {errors.classes?.message && <Failure role="alert">{errors.classes.message}</Failure>}

          <ClassEditorActions
            fromUpload={fromUpload}
            saving={save.isPending}
            full={fields.length >= SCHEDULE.maxClasses}
            onAdd={() => append(EMPTY_CLASS)}
            onCancel={onDone}
          />
        </Fields>
        {serverError && (
          <Failure role="alert">
            <Icon name="error" size="sm" filled />
            {serverError}
          </Failure>
        )}
      </Form>
    </FormProvider>
  );
}
