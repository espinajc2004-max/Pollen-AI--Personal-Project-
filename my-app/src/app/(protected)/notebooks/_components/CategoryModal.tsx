"use client";

import { useId } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/actions/Button";
import { Input } from "@/components/ui/forms/Input";
import { Modal } from "@/components/ui/overlays/Modal";
import { ApiError, errorMessage } from "@/lib/api";
import { NOTEBOOK_CATEGORIES } from "@/lib/constants";
import { zodResolver } from "@/lib/zodResolver";
import { type Category, useCreateCategory, useRenameCategory } from "../_hooks/useNotebooks";

const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Give the category a name.")
    .max(NOTEBOOK_CATEGORIES.nameMax, `Keep it under ${NOTEBOOK_CATEGORIES.nameMax} characters.`),
});
type CategoryValues = z.input<typeof categorySchema>;

type FormProps = {
  id: string;
  category?: Category;
  save: (name: string) => Promise<unknown>;
  onSaved: () => void;
};

function CategoryForm({ id, category, save, onSaved }: FormProps) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CategoryValues>({
    resolver: zodResolver(categorySchema),
    mode: "onSubmit",
    defaultValues: { name: category?.name ?? "" },
  });

  const onValid = ({ name }: z.output<typeof categorySchema>) =>
    save(name).then(onSaved, (error: Error) =>
      setError("name", {
        message: error instanceof ApiError && error.fields?.name ? error.fields.name[0] : errorMessage(error),
      }),
    );

  return (
    <form id={id} noValidate aria-busy={isSubmitting} onSubmit={handleSubmit(onValid)}>
      <Input
        label="Name"
        placeholder="e.g. 1st semester"
        maxLength={NOTEBOOK_CATEGORIES.nameMax}
        data-autofocus
        disabled={isSubmitting}
        error={errors.name?.message}
        {...register("name")}
      />
    </form>
  );
}

type Props = { open: boolean; onClose: () => void; category?: Category };

export function CategoryModal({ open, onClose, category }: Props) {
  const formId = useId();
  const create = useCreateCategory();
  const rename = useRenameCategory();
  return (
    <Modal
      open={open}
      onClose={onClose}
      size="sm"
      title={category ? "Rename category" : "New category"}
      description={category ? undefined : "Group your notebooks, like by semester or subject."}
      actions={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            form={formId}
            variant={category ? "update" : "create"}
            loading={create.isPending || rename.isPending}
          >
            {category ? "Save" : "Create category"}
          </Button>
        </>
      }
    >
      {open && (
        <CategoryForm
          id={formId}
          category={category}
          save={(name) => (category ? rename.mutateAsync({ id: category.id, name }) : create.mutateAsync(name))}
          onSaved={onClose}
        />
      )}
    </Modal>
  );
}
