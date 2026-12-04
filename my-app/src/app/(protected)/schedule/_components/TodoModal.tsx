import { useId } from "react";
import { useForm } from "react-hook-form";
import styled from "styled-components";
import { z } from "zod";
import { Button } from "@/components/ui/actions/Button";
import { Input } from "@/components/ui/forms/Input";
import { Select } from "@/components/ui/forms/Select";
import { Modal } from "@/components/ui/overlays/Modal";
import { TODOS } from "@/lib/constants";
import { zodResolver } from "@/lib/zodResolver";
import type { TodoCategory } from "../_hooks/useTodos";

const todoSchema = z.object({
  description: z
    .string()
    .trim()
    .min(1, "Write what you need to do.")
    .max(TODOS.description, `Keep it under ${TODOS.description} characters.`),
  categoryId: z.string(),
});
type TodoValues = z.input<typeof todoSchema>;

const Fields = styled.div`
  display: grid;
  gap: 0.75rem;
`;

type FormProps = {
  id: string;
  categories: TodoCategory[];
  canAdd: boolean;
  onAdd: (categoryId: string | null, description: string) => void;
};

function TodoForm({ id, categories, canAdd, onAdd }: FormProps) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<TodoValues>({
    resolver: zodResolver(todoSchema),
    mode: "onSubmit",
    defaultValues: { description: "", categoryId: "" },
  });

  const onValid = ({ categoryId, description }: z.output<typeof todoSchema>) => {
    if (!canAdd)
      return setError("description", {
        message: `You can have up to ${TODOS.max} tasks. Delete a done one first.`,
      });
    onAdd(categories.some((c) => c.id === categoryId) ? categoryId : null, description);
  };

  return (
    <form id={id} noValidate onSubmit={handleSubmit(onValid)}>
      <Fields>
        <Input
          label="Description"
          placeholder="Enter your task"
          maxLength={TODOS.description}
          data-autofocus
          error={errors.description?.message}
          {...register("description")}
        />
        <Select
          label="Category"
          hint={categories.length === 0 ? "Make your own with Categories, above the days." : undefined}
          {...register("categoryId")}
        >
          <option value="">None</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
      </Fields>
    </form>
  );
}

type Props = {
  open: boolean;
  onClose: () => void;
  categories: TodoCategory[];
  canAdd: boolean;
  onAdd: (categoryId: string | null, description: string) => void;
};

export function TodoModal({ open, onClose, categories, canAdd, onAdd }: Props) {
  const formId = useId();
  return (
    <Modal
      open={open}
      onClose={onClose}
      size="sm"
      title="New task"
      description="It goes to No day yet. Then drag it onto a day."
      actions={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form={formId} variant="create">
            Add task
          </Button>
        </>
      }
    >
      {open && (
        <TodoForm
          id={formId}
          categories={categories}
          canAdd={canAdd}
          onAdd={(categoryId, description) => {
            onAdd(categoryId, description);
            onClose();
          }}
        />
      )}
    </Modal>
  );
}
