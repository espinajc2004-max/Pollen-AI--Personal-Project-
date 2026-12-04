import type { CSSProperties } from "react";
import { useForm } from "react-hook-form";
import styled from "styled-components";
import { z } from "zod";
import { Button } from "@/components/ui/actions/Button";
import { Input } from "@/components/ui/forms/Input";
import { Icon } from "@/components/ui/media/Icon";
import { Text } from "@/components/ui/typography/Text";
import { TODOS } from "@/lib/constants";
import { theme } from "@/lib/theme";
import { zodResolver } from "@/lib/zodResolver";
import type { TodoCategory } from "../_hooks/useTodos";
import { colorVars } from "./subjectColors";
import { TODO_COLORS } from "./todoColors";

const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Give the category a name.")
    .max(TODOS.categoryName, `Keep it under ${TODOS.categoryName} characters.`),
});
type CategoryValues = z.input<typeof categorySchema>;

const Body = styled.div`
  display: grid;
  gap: 0.75rem;
  width: min(17rem, calc(100vw - 5rem));
  max-width: 100%;
`;

const Chips = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin: 0;
  padding: 0;
  list-style: none;
`;

const Chip = styled.li`
  display: inline-flex;
  align-items: center;
  gap: 0.125rem;
  max-width: 100%;
  margin: 0;
  padding-left: 0.75rem;
  border: ${theme.border} solid var(--line);
  border-radius: ${theme.radius.pill};
  background: var(--fill);
  color: var(--text);
  font-size: ${theme.text.small};
  font-weight: ${theme.weight.heavy};

  > span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
`;

const Remove = styled.button`
  display: grid;
  flex: none;
  place-items: center;
  width: 2rem;
  height: 2rem;
  padding: 0;
  border: 0;
  border-radius: ${theme.radius.pill};
  background: transparent;
  color: inherit;
  cursor: pointer;

  &:hover {
    background: ${theme.color.surface};
  }

  &:focus-visible {
    outline: 3px solid ${theme.color.blueDark};
  }

  @media (pointer: coarse) {
    width: 2.75rem;
    height: 2.75rem;
  }
`;

const Form = styled.form`
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;

  > :first-child {
    flex: 1;
    min-width: 0;
  }

  > button {
    margin-top: 1.75rem;
  }
`;

type Props = {
  categories: TodoCategory[];
  onAdd: (name: string) => void;
  onDelete: (category: TodoCategory) => void;
};

export function TodoCategories({ categories, onAdd, onDelete }: Props) {
  const {
    register,
    handleSubmit,
    setValue,
    setError,
    formState: { errors },
  } = useForm<CategoryValues>({
    resolver: zodResolver(categorySchema),
    mode: "onSubmit",
    defaultValues: { name: "" },
  });

  const onValid = ({ name }: z.output<typeof categorySchema>) => {
    if (categories.length >= TODOS.maxCategories)
      return setError("name", {
        message: `You can have up to ${TODOS.maxCategories} categories.`,
      });
    if (categories.some((c) => c.name.toLowerCase() === name.toLowerCase()))
      return setError("name", { message: `You already have “${name}”.` });
    onAdd(name);
    setValue("name", "");
  };

  return (
    <Body>
      {categories.length === 0 ? (
        <Text $variant="small" $tone="muted">
          None yet. Make your own, like “Assignment” or “Quiz”.
        </Text>
      ) : (
        <Chips aria-label="Your categories">
          {categories.map((c) => (
            <Chip key={c.id} style={colorVars(TODO_COLORS[c.color]) as CSSProperties}>
              <span>{c.name}</span>
              <Remove
                type="button"
                aria-label={`Delete category ${c.name}`}
                title="Delete category"
                onClick={() => onDelete(c)}
              >
                <Icon name="close" size="sm" />
              </Remove>
            </Chip>
          ))}
        </Chips>
      )}
      <Form noValidate onSubmit={handleSubmit(onValid)}>
        <Input
          id="todo-category-new"
          label="New category"
          placeholder="Enter a category name"
          maxLength={TODOS.categoryName}
          error={errors.name?.message}
          {...register("name")}
        />
        <Button type="submit" variant="secondary" aria-label="Add category" title="Add category">
          <Icon name="add" />
        </Button>
      </Form>
    </Body>
  );
}
