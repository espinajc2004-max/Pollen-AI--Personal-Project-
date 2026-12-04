import { Button, type ButtonVariant } from "@/components/ui/actions/Button";
import { Modal } from "@/components/ui/overlays/Modal";

type Props = {
  open: boolean;
  title: string;
  description: string;
  confirm: string;
  variant: ButtonVariant;
  onConfirm: () => void;
  onClose: () => void;
};

export function TaskConfirm({ open, title, description, confirm, variant, onConfirm, onClose }: Props) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      size="sm"
      centered
      title={title}
      description={description}
      actions={
        <>
          <Button variant="secondary" onClick={onClose} data-autofocus>
            Cancel
          </Button>
          <Button
            variant={variant}
            onClick={() => {
              onConfirm();
              onClose();
            }}
          >
            {confirm}
          </Button>
        </>
      }
    />
  );
}
