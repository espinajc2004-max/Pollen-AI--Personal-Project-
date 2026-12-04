"use client";

import { useId } from "react";
import { useForm } from "react-hook-form";
import styled from "styled-components";
import { z } from "zod";
import { Button } from "@/components/ui/actions/Button";
import { Input } from "@/components/ui/forms/Input";
import { Select } from "@/components/ui/forms/Select";
import { Icon } from "@/components/ui/media/Icon";
import { Modal } from "@/components/ui/overlays/Modal";
import { Text } from "@/components/ui/typography/Text";
import { ApiError, errorMessage } from "@/lib/api";
import { NOTEBOOKS } from "@/lib/constants";
import { theme } from "@/lib/theme";
import { zodResolver } from "@/lib/zodResolver";
import {
  type Notebook,
  type NotebookColor,
  useCategories,
  useCreateNotebook,
  useUpdateNotebook,
} from "../_hooks/useNotebooks";
import { notebookVars } from "./notebookColors";

const COLOR_NAMES = NOTEBOOKS.colors.map(([value]) => value) as [NotebookColor, ...NotebookColor[]];

const notebookSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Give your notebook a title.")
    .max(NOTEBOOKS.titleMax, `Keep it under ${NOTEBOOKS.titleMax} characters.`),
  color: z.enum(COLOR_NAMES),
  categoryId: z.string().transform((id) => id || null),
});
type NotebookFormValues = z.input<typeof notebookSchema>;

const Fields = styled.fieldset`
  display: grid;
  gap: 1.25rem;
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
`;

const Colors = styled.fieldset`
  display: grid;
  gap: 0.5rem;
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;

  legend {
    margin-bottom: 0.5rem;
    padding: 0;
    color: ${theme.color.ink};
    font-weight: ${theme.weight.bold};
  }
`;

const Swatches = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
`;

const Swatch = styled.label`
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  min-height: 2.75rem;
  padding: 0 0.875rem 0 0.5rem;
  border: ${theme.border} solid ${theme.color.border};
  border-radius: ${theme.radius.pill};
  background: ${theme.color.surface};
  box-shadow: 0 ${theme.edge} 0 ${theme.color.border};
  color: ${theme.color.ink};
  font-weight: ${theme.weight.bold};
  cursor: pointer;

  input {
    position: absolute;
    opacity: 0;
    pointer-events: none;
  }

  &:has(:checked) {
    border-color: var(--nb-edge);
    background: var(--nb-tint);
    box-shadow: 0 ${theme.edge} 0 var(--nb-edge);
    color: var(--nb-text);
  }

  &:has(:focus-visible) {
    outline: 3px solid ${theme.color.blueDark};
    outline-offset: 2px;
  }
`;

const Dot = styled.span`
  display: grid;
  place-items: center;
  width: 1.75rem;
  height: 1.75rem;
  border-radius: 50%;
  background: var(--nb-fill);
  box-shadow: inset 0 -0.125rem 0 var(--nb-edge);
  color: var(--nb-icon);

  > span {
    visibility: hidden;
  }

  :checked ~ & > span {
    visibility: visible;
  }
`;

const Problem = styled(Text)`
  color: ${theme.color.pinkDark};
`;

type Props = {
  open: boolean;
  onClose: () => void;
  notebook?: Notebook;
  categoryId?: string | null;
  onSaved?: (notebook: Notebook) => void;
};

type FormProps = {
  id: string;
  notebook?: Notebook;
  categoryId?: string | null;
  save: (values: z.output<typeof notebookSchema>) => Promise<Notebook>;
  onSaved: (notebook: Notebook) => void;
};

function NotebookForm({ id, notebook, categoryId, save, onSaved }: FormProps) {
  const categories = useCategories();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<NotebookFormValues, unknown, z.output<typeof notebookSchema>>({
    resolver: zodResolver(notebookSchema),
    mode: "onSubmit",
    defaultValues: {
      title: notebook?.title ?? "",
      color: notebook?.color ?? "blue",
      categoryId: (notebook ? notebook.categoryId : categoryId) ?? "",
    },
  });

  const onValid = (values: z.output<typeof notebookSchema>) =>
    save(values).then(onSaved, (error: Error) => {
      if (error instanceof ApiError && error.fields) {
        for (const [name, messages] of Object.entries(error.fields)) {
          setError(name as keyof NotebookFormValues, { message: messages[0] });
        }
        return;
      }
      setError("root", { message: errorMessage(error) });
    });

  return (
    <form id={id} noValidate aria-busy={isSubmitting} onSubmit={handleSubmit(onValid)}>
      <Fields disabled={isSubmitting}>
        <Input
          label="Title"
          placeholder="e.g. Biology"
          maxLength={NOTEBOOKS.titleMax}
          data-autofocus
          error={errors.title?.message}
          {...register("title")}
        />
        <Colors>
          <legend>Colour</legend>
          <Swatches>
            {NOTEBOOKS.colors.map(([value, name]) => (
              <Swatch key={value} style={notebookVars(value)}>
                <input type="radio" value={value} {...register("color")} />
                <Dot aria-hidden>
                  <Icon name="check" size="sm" />
                </Dot>
                {name}
              </Swatch>
            ))}
          </Swatches>
        </Colors>
        <Select
          label="Category"
          hint="Optional. Make categories on the Notebooks page."
          error={errors.categoryId?.message}
          {...register("categoryId")}
        >
          <option value="">No category</option>
          {categories.data?.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </Select>
        {errors.root && (
          <Problem role="alert" $variant="small" $weight="bold">
            {errors.root.message}
          </Problem>
        )}
      </Fields>
    </form>
  );
}

export function NotebookModal({ open, onClose, notebook, categoryId, onSaved }: Props) {
  const formId = useId();
  const create = useCreateNotebook();
  const update = useUpdateNotebook();
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={notebook ? "Edit notebook" : "New notebook"}
      description={notebook ? "Change its title, colour or category." : "Give it a title and pick a colour."}
      actions={
        <>
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            form={formId}
            variant={notebook ? "update" : "create"}
            loading={create.isPending || update.isPending}
          >
            {notebook ? "Save" : "Create notebook"}
          </Button>
        </>
      }
    >
      {open && (
        <NotebookForm
          id={formId}
          notebook={notebook}
          categoryId={categoryId}
          save={(values) =>
            notebook ? update.mutateAsync({ id: notebook.id, ...values }) : create.mutateAsync(values)
          }
          onSaved={(saved) => {
            onClose();
            onSaved?.(saved);
          }}
        />
      )}
    </Modal>
  );
}
