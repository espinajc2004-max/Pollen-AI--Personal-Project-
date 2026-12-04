import { type ReactNode, useId, useState } from "react";
import { type Control, type FieldErrors, type UseFormRegister, useController, useWatch } from "react-hook-form";
import styled from "styled-components";
import { Input } from "@/components/ui/forms/Input";
import { Select } from "@/components/ui/forms/Select";
import { Icon, type IconName } from "@/components/ui/media/Icon";
import { Text } from "@/components/ui/typography/Text";
import { FLASHCARDS, PRACTICE } from "@/lib/constants";
import { theme } from "@/lib/theme";
import { useCategories } from "../../_hooks/usePractices";
import {
  type AnswerMode,
  DIFFICULTIES,
  type FlashcardValues,
  MAKES,
  type PracticeValues,
  QUESTION_TYPES,
  type QuizValues,
} from "../schema";
import { rise } from "./motion";
import { Panel, PanelBody, PanelHead, PanelTitle } from "./Panel";

const SettingsBody = styled(PanelBody)`
  ${rise}
  gap: 1.25rem;

  @media (min-width: 64rem) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1rem 2rem;
  }
`;

const Group = styled.fieldset`
  display: grid;
  align-content: start;
  gap: 0.5rem;
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;

  > legend {
    margin-bottom: 0.25rem;
    padding: 0;
  }
`;

const Tiles = styled.div<{ $min: string }>`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(${(p) => p.$min}, 1fr));
  gap: 0.5rem;
`;

const Tile = styled.label`
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-height: 2.75rem;
  padding: 0.5rem 0.75rem;
  border: ${theme.border} solid ${theme.color.border};
  border-radius: ${theme.radius.sm};
  background: ${theme.color.surface};
  box-shadow: 0 2px 0 ${theme.color.border};
  color: ${theme.color.ink};
  font-weight: ${theme.weight.bold};
  line-height: ${theme.leading.tight};
  cursor: pointer;
  transition:
    border-color 120ms ease,
    background 120ms ease,
    transform 80ms ease;

  > input {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: 0;
    opacity: 0;
    pointer-events: none;
  }

  &:hover {
    border-color: ${theme.color.blue};
  }

  &:active {
    box-shadow: none;
    transform: translateY(2px);
  }

  &:has(:focus-visible) {
    outline: 3px solid ${theme.color.blueDark};
    outline-offset: 2px;
  }

  &:has(:checked) {
    border-color: ${theme.color.blue};
    background: ${theme.color.blueTint};
    box-shadow: 0 2px 0 ${theme.color.blue};
    color: ${theme.color.blueDark};
  }

  &:has([aria-invalid="true"]):not(:has(:checked)) {
    border-color: ${theme.color.pink};
  }

  &[data-level="easy"] {
    --level: ${theme.color.green};
    --level-tint: ${theme.color.greenTint};
    --level-text: ${theme.color.greenDark};
    --level-on: ${theme.color.surface};
  }

  &[data-level="medium"] {
    --level: ${theme.color.gold};
    --level-tint: ${theme.color.goldTint};
    --level-text: ${theme.color.ink};
    --level-on: ${theme.color.ink};
  }

  &[data-level="hard"] {
    --level: ${theme.color.pink};
    --level-tint: ${theme.color.pinkTint};
    --level-text: ${theme.color.pinkDark};
    --level-on: ${theme.color.surface};
  }

  &[data-level]:hover {
    border-color: var(--level);
  }

  &[data-level]:has(:checked) {
    border-color: var(--level);
    background: var(--level-tint);
    box-shadow: 0 2px 0 var(--level);
    color: var(--level-text);
  }

  &[data-center] {
    justify-content: center;
    padding-inline: 0.5rem;
    white-space: nowrap;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;

    &:active {
      transform: none;
    }
  }
`;

const TileText = styled.span`
  display: grid;
  gap: 0.125rem;
  min-width: 0;
  flex: 1;

  > small {
    color: ${theme.color.muted};
    font-size: ${theme.text.small};
    font-weight: ${theme.weight.regular};
  }
`;

const Picked = styled.span`
  position: absolute;
  top: -0.5rem;
  right: -0.5rem;
  display: none;
  place-items: center;
  width: 1.5rem;
  height: 1.5rem;
  border-radius: ${theme.radius.pill};
  background: ${theme.color.blue};
  color: ${theme.color.surface};

  :checked ~ & {
    display: grid;
  }

  [data-level] > & {
    background: var(--level);
    color: var(--level-on);
  }
`;

const GroupError = styled(Text)`
  color: ${theme.color.pinkDark};
`;

const Stars = styled.span`
  display: flex;
  color: var(--level, ${theme.color.gold});
`;

const LEVELS: Record<keyof typeof DIFFICULTIES, { stars: number; hint: string }> = {
  easy: { stars: 1, hint: "Key facts" },
  medium: { stars: 2, hint: "Main ideas" },
  hard: { stars: 3, hint: "Think it through" },
};

const TYPE_ICONS: Record<keyof typeof QUESTION_TYPES, IconName> = {
  true_false: "check_circle",
  identification: "edit",
  multiple_choice: "quiz",
};

const MODES: {
  value: AnswerMode;
  icon: IconName;
  title: string;
  hint: string;
}[] = [
  {
    value: "once",
    icon: "lock",
    title: "Lock each answer",
    hint: "It can't change once you check it.",
  },
  {
    value: "review",
    icon: "edit",
    title: "Change until I submit",
    hint: "Go back and fix answers first.",
  },
];

const KINDS: { value: keyof typeof MAKES; icon: IconName; hint: string }[] = [
  { value: "quiz", icon: "quiz", hint: "Answer questions, get a score." },
  {
    value: "flashcards",
    icon: "style",
    hint: "Flip cards to study, no score.",
  },
];

const timeLabel = (minutes: number) => (minutes === 0 ? "No limit" : `${minutes} min`);

const NEW = "__new_category__";

type SettingsPanelProps = {
  file: File;
  control: Control<PracticeValues, unknown, QuizValues | FlashcardValues>;
  register: UseFormRegister<PracticeValues>;
  errors: FieldErrors<PracticeValues>;
};

export function SettingsPanel({ file, control, register, errors }: SettingsPanelProps) {
  const id = useId();
  const count = useController({ control, name: "questionCount" });
  const time = useController({ control, name: "timePerQuestion" });
  const cards = useController({ control, name: "cardCount" });
  const make = useWatch({ control, name: "make" });
  const category = useController({ control, name: "category" });
  const categories = useCategories({ throwOnError: false });
  const existing = categories.data?.find((c) => c.name.toLowerCase() === category.field.value.trim().toLowerCase());
  const [adding, setAdding] = useState(false);

  const group = (name: keyof PracticeValues, legend: ReactNode, children: ReactNode) => {
    const error = errors[name]?.message;
    return (
      <Group aria-describedby={error ? `${id}-${name}-error` : undefined}>
        <Text as="legend" $weight="bold">
          {legend}
        </Text>
        {children}
        {error && (
          <GroupError id={`${id}-${name}-error`} $variant="small" $weight="bold">
            {error}
          </GroupError>
        )}
      </Group>
    );
  };
  const invalid = (name: keyof PracticeValues) => (errors[name] ? true : undefined);
  const check = (
    <Picked aria-hidden="true">
      <Icon name="check" size="sm" />
    </Picked>
  );

  return (
    <Panel aria-labelledby={id}>
      <PanelHead>
        <PanelTitle id={id}>Settings</PanelTitle>
        <Text $variant="small" $tone="muted">
          For {file.name}
        </Text>
      </PanelHead>
      <SettingsBody>
        {group(
          "make",
          "Make",
          <Tiles $min="12rem">
            {KINDS.map((kind) => (
              <Tile key={kind.value}>
                <input type="radio" value={kind.value} {...register("make")} />
                {check}
                <Icon name={kind.icon} size="sm" />
                <TileText>
                  {MAKES[kind.value]}
                  <small>{kind.hint}</small>
                </TileText>
              </Tile>
            ))}
          </Tiles>,
        )}
        {make === "flashcards" ? (
          group(
            "cardCount",
            "Cards",
            <Tiles $min="3.5rem">
              {FLASHCARDS.cardCounts.map((n) => (
                <Tile key={n} data-center="">
                  <input
                    type="radio"
                    name={cards.field.name}
                    checked={cards.field.value === n}
                    onChange={() => cards.field.onChange(n)}
                    onBlur={cards.field.onBlur}
                    aria-invalid={invalid("cardCount")}
                  />
                  {check}
                  {n}
                </Tile>
              ))}
            </Tiles>,
          )
        ) : (
          <>
            {group(
              "difficulty",
              "Difficulty",
              <Tiles $min="5.5rem">
                {Object.entries(DIFFICULTIES).map(([value, label]) => {
                  const level = LEVELS[value as keyof typeof DIFFICULTIES];
                  return (
                    <Tile key={value} data-level={value}>
                      <input
                        type="radio"
                        value={value}
                        aria-invalid={invalid("difficulty")}
                        {...register("difficulty")}
                      />
                      {check}
                      <TileText>
                        <Stars aria-hidden="true">
                          {Array.from({ length: level.stars }, (_, i) => (
                            // biome-ignore lint/suspicious/noArrayIndexKey: identical stars that never reorder
                            <Icon key={i} name="star" size="sm" filled />
                          ))}
                        </Stars>
                        {label}
                        <small>{level.hint}</small>
                      </TileText>
                    </Tile>
                  );
                })}
              </Tiles>,
            )}
            {group(
              "types",
              <>
                Question types{" "}
                <Text as="span" $variant="small" $tone="muted" $weight="regular">
                  (pick one or more)
                </Text>
              </>,
              <Tiles $min="8.5rem">
                {Object.entries(QUESTION_TYPES).map(([value, label]) => (
                  <Tile key={value}>
                    <input type="checkbox" value={value} aria-invalid={invalid("types")} {...register("types")} />
                    {check}
                    <Icon name={TYPE_ICONS[value as keyof typeof QUESTION_TYPES]} size="sm" />
                    <TileText>{label}</TileText>
                  </Tile>
                ))}
              </Tiles>,
            )}
            {group(
              "questionCount",
              "Questions",
              <Tiles $min="3.5rem">
                {PRACTICE.questionCounts.map((n) => (
                  <Tile key={n} data-center="">
                    <input
                      type="radio"
                      name={count.field.name}
                      checked={count.field.value === n}
                      onChange={() => count.field.onChange(n)}
                      onBlur={count.field.onBlur}
                      aria-invalid={invalid("questionCount")}
                    />
                    {check}
                    {n}
                  </Tile>
                ))}
              </Tiles>,
            )}
            {group(
              "timePerQuestion",
              "Time per question",
              <Tiles $min="4rem">
                {PRACTICE.timeLimits.map((minutes) => (
                  <Tile key={minutes} data-center="">
                    <input
                      type="radio"
                      name={time.field.name}
                      checked={time.field.value === minutes}
                      onChange={() => time.field.onChange(minutes)}
                      onBlur={time.field.onBlur}
                      aria-invalid={invalid("timePerQuestion")}
                    />
                    {check}
                    {timeLabel(minutes)}
                  </Tile>
                ))}
              </Tiles>,
            )}
            {group(
              "answerMode",
              "Answering",
              <Tiles $min="12rem">
                {MODES.map((mode) => (
                  <Tile key={mode.value}>
                    <input
                      type="radio"
                      value={mode.value}
                      aria-invalid={invalid("answerMode")}
                      {...register("answerMode")}
                    />
                    {check}
                    <Icon name={mode.icon} size="sm" />
                    <TileText>
                      {mode.title}
                      <small>{mode.hint}</small>
                    </TileText>
                  </Tile>
                ))}
              </Tiles>,
            )}
            <Group as="div">
              <Select
                label="Category (optional)"
                value={adding ? NEW : (existing?.name ?? "")}
                error={adding ? undefined : errors.category?.message}
                onChange={(e) => {
                  setAdding(e.target.value === NEW);
                  category.field.onChange(e.target.value === NEW ? "" : e.target.value);
                }}
              >
                <option value="">No category</option>
                {categories.data?.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
                <option value={NEW}>+ New category…</option>
              </Select>
              {adding && (
                <Input
                  label="New category name"
                  placeholder="Enter a subject, like Math"
                  maxLength={PRACTICE.categoryMaxLength}
                  autoComplete="off"
                  error={errors.category?.message}
                  {...category.field}
                />
              )}
            </Group>
          </>
        )}
      </SettingsBody>
    </Panel>
  );
}
