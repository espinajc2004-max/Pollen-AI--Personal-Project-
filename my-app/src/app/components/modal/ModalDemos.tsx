"use client";

import { useState } from "react";
import { Button } from "@/components/ui/actions/Button";
import { toast } from "@/components/ui/feedback/Toast";
import { Input } from "@/components/ui/forms/Input";
import { Modal } from "@/components/ui/overlays/Modal";
import { Text } from "@/components/ui/typography/Text";
import { Demo } from "../demo";

export function BasicDemo() {
  const [open, setOpen] = useState(false);

  return (
    <Demo>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Open modal
      </Button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="How streaks work"
        description="Practice every day to keep it going."
        actions={
          <Button type="submit" value="ok">
            Got it
          </Button>
        }
      >
        <Text>Finish at least one practice test a day. Miss a day and your streak goes back to 0.</Text>
      </Modal>
      <figcaption>
        <code>title</code> + <code>description</code> + one action · Esc, ✕ or the dim area closes it
      </figcaption>
    </Demo>
  );
}

export function ConfirmDemo() {
  const [open, setOpen] = useState(false);

  return (
    <Demo>
      <Button variant="delete" onClick={() => setOpen(true)}>
        Delete lesson
      </Button>
      <Modal
        open={open}
        size="sm"
        dismissible={false}
        onClose={(value) => {
          setOpen(false);
          if (value === "delete") toast.success("Deleted", "Fractions 101 is gone.");
        }}
        title="Delete this lesson?"
        description="Fractions 101 and its scores will be gone for good."
        actions={
          <>
            <Button type="submit" variant="secondary" value="cancel">
              Cancel
            </Button>
            <Button type="submit" variant="delete" value="delete">
              Delete
            </Button>
          </>
        }
      />
      <figcaption>
        <code>{'size="sm"'}</code> + <code>{"dismissible={false}"}</code> · must pick one; <code>onClose(value)</code>{" "}
        says which
      </figcaption>
    </Demo>
  );
}

export function FormDemo() {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string>();

  return (
    <Demo>
      <Button variant="create" onClick={() => setOpen(true)}>
        New folder
      </Button>
      <Modal
        open={open}
        onClose={() => {
          setOpen(false);
          setError(undefined);
        }}
        title="New folder"
        actions={
          <>
            <Button type="submit" variant="secondary" value="cancel">
              Cancel
            </Button>
            <Button type="submit" variant="create" form="modal-demo-form">
              Create
            </Button>
          </>
        }
      >
        <form
          id="modal-demo-form"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            const name = String(new FormData(e.currentTarget).get("name") ?? "").trim();
            if (!name) return setError("Enter a folder name.");
            toast.success("Folder made", name);
            setOpen(false);
          }}
        >
          <Input label="Folder name" name="name" placeholder="Enter a folder name" error={error} data-autofocus />
        </form>
      </Modal>
      <figcaption>A form in the body; its submit button sits in the footer</figcaption>
    </Demo>
  );
}
