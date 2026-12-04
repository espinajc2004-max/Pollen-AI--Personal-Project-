"use client";

import type { CSSProperties } from "react";
import { useForm } from "react-hook-form";
import styled from "styled-components";
import { Button } from "@/components/ui/actions/Button";
import { FileDrop } from "@/components/ui/forms/FileDrop";
import { Icon } from "@/components/ui/media/Icon";
import { Text } from "@/components/ui/typography/Text";
import { ApiError, errorMessage } from "@/lib/api";
import { SCHEDULE } from "@/lib/constants";
import { theme } from "@/lib/theme";
import { zodResolver } from "@/lib/zodResolver";
import { useReadSchedule } from "../_hooks/useSchedule";
import { type ScheduleClass, type UploadValues, uploadSchema } from "../schema";

const Form = styled.form`
  display: grid;
  gap: 1.25rem;
  width: 100%;
  max-width: 48rem;
  margin: 0 auto;
  padding: 1.25rem;
  border: ${theme.border} solid ${theme.color.blueTint};
  border-radius: ${theme.radius.md};
  background: ${theme.color.blueTint};

  @media (min-width: 48rem) {
    padding: 2rem;
  }
`;

const Head = styled.div`
  display: grid;
  gap: 0.75rem;

  @media (min-width: 48rem) {
    grid-template-columns: auto minmax(0, 1fr);
    align-items: center;
    gap: 1rem;
  }
`;

const Badge = styled.span`
  display: grid;
  place-items: center;
  width: 4rem;
  height: 4rem;
  border-radius: ${theme.radius.pill};
  box-shadow: 0 ${theme.edge} 0 ${theme.color.blueEdge};
  background: ${theme.color.blueDark};
  color: ${theme.color.surface};
`;

const Accent = styled.span`
  color: ${theme.color.blueDark};
`;

const Steps = styled.ol`
  display: grid;
  gap: 0.75rem;
  margin: 0;
  padding: 0;
  list-style: none;

  > li {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    margin: 0;
  }

  @media (min-width: 48rem) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
`;

const StepNumber = styled.span`
  display: grid;
  flex: none;
  place-items: center;
  width: 2.5rem;
  height: 2.5rem;
  border-radius: ${theme.radius.pill};
  box-shadow: 0 ${theme.edge} 0 var(--edge);
  background: var(--fill);
  color: ${theme.color.surface};
  font-size: ${theme.text.lead};
  font-weight: ${theme.weight.heavy};
`;

const STEPS = [
  {
    title: "Snap it",
    text: "Crop the photo to the class table.",
    fill: theme.color.blueDark,
    edge: theme.color.blueEdge,
  },
  {
    title: "Check it",
    text: "Fix anything we misread.",
    fill: theme.color.greenDark,
    edge: theme.color.ink,
  },
  {
    title: "See your week",
    text: "Every class on a calendar.",
    fill: theme.color.pinkDark,
    edge: theme.color.pinkEdge,
  },
];

const Fields = styled.fieldset`
  display: grid;
  gap: 1rem;
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
`;

const Actions = styled.div`
  display: grid;
  gap: 0.75rem;

  @media (min-width: 48rem) {
    grid-auto-flow: column;
    justify-content: start;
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

function problemOf(error: Error | null): { file?: string; other?: string } {
  if (!error) return {};
  if (!(error instanceof ApiError)) return { other: errorMessage(error) };
  if (error.fields?.files) return { file: error.fields.files[0] };
  if (error.errorCode === "NO_CLASSES" || error.errorCode === "NO_TEXT") {
    return {
      file: "We couldn't find any classes in this file. Try a clearer photo of your schedule.",
    };
  }
  if (error.status === 413) return { file: `The file must be ${SCHEDULE.fileMaxMB} MB or smaller.` };
  if (error.errorCode === "AI_NOT_CONFIGURED") return { other: "Reading schedules isn't set up yet. Try again later." };
  if (error.errorCode === "AI_FAILED") return { other: "Couldn't read your schedule. Try again." };
  return { other: errorMessage(error) };
}

type Props = {
  onRead: (classes: ScheduleClass[]) => void;
  onCancel?: () => void;
};

export function UploadSchedule({ onRead, onCancel }: Props) {
  const read = useReadSchedule();
  const {
    handleSubmit,
    setValue,
    formState: { errors, isSubmitted },
  } = useForm<UploadValues>({
    resolver: zodResolver(uploadSchema),
    defaultValues: { files: [] },
  });
  const problem = problemOf(read.error);

  return (
    <Form
      noValidate
      aria-busy={read.isPending}
      onSubmit={handleSubmit(({ files }) => read.mutate(files[0], { onSuccess: ({ classes }) => onRead(classes) }))}
    >
      <Head>
        <Badge>
          <Icon name="calendar_month" size="lg" filled />
        </Badge>
        <div>
          <Text as="h2" $variant="h3">
            Let&apos;s build your <Accent>school week</Accent>
          </Text>
          <Text $variant="small" $tone="muted">
            Snap your COR, study load or timetable. We read your classes and put them on a calendar for you.
          </Text>
        </div>
      </Head>
      <Steps>
        {STEPS.map((step, i) => (
          <li key={step.title}>
            <StepNumber style={{ "--fill": step.fill, "--edge": step.edge } as CSSProperties}>{i + 1}</StepNumber>
            <span>
              <Text as="span" $weight="heavy">
                {step.title}
              </Text>
              <Text $variant="small" $tone="muted">
                {step.text}
              </Text>
            </span>
          </li>
        ))}
      </Steps>
      <Fields disabled={read.isPending}>
        <FileDrop
          label="Schedule file"
          hint={`Photo (PNG, JPEG, WEBP), PDF or text, up to ${SCHEDULE.maxPages} pages and ${SCHEDULE.fileMaxMB} MB.`}
          accept={SCHEDULE.fileAccept}
          maxSizeMB={SCHEDULE.fileMaxMB}
          error={errors.files?.message ?? problem.file}
          onFilesChange={(files) => {
            read.reset();
            setValue("files", files, { shouldValidate: isSubmitted });
          }}
        />
        <Actions>
          <Button type="submit" variant="create" loading={read.isPending}>
            <Icon name="bolt" size="sm" filled />
            Read my schedule
          </Button>
          {onCancel && (
            <Button variant="secondary" onClick={onCancel}>
              Cancel
            </Button>
          )}
        </Actions>
      </Fields>
      {read.isPending && (
        <Text role="status" $variant="small" $tone="muted">
          Reading your schedule… this can take up to a minute for a photo.
        </Text>
      )}
      {problem.other && (
        <Failure role="alert">
          <Icon name="error" size="sm" filled />
          {problem.other}
        </Failure>
      )}
    </Form>
  );
}
