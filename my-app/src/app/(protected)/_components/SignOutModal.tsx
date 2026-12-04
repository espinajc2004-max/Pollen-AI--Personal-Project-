"use client";

import styled from "styled-components";
import { Button } from "@/components/ui/actions/Button";
import { Modal } from "@/components/ui/overlays/Modal";
import { Text } from "@/components/ui/typography/Text";
import { errorMessage } from "@/lib/api";
import { theme } from "@/lib/theme";
import { useSignOut } from "../_hooks/useSignOut";

const Problem = styled(Text)`
  color: ${theme.color.pinkDark};
`;

type Props = {
  open: boolean;
  onClose: () => void;
};

export function SignOutModal({ open, onClose }: Props) {
  const signOut = useSignOut();
  const busy = signOut.isPending || signOut.isSuccess;

  return (
    <Modal
      open={open}
      onClose={() => {
        signOut.reset();
        onClose();
      }}
      size="sm"
      centered
      dismissible={!busy}
      title="Log out?"
      description="You'll need to log in again to keep studying."
      actions={
        <>
          <Button variant="secondary" data-autofocus disabled={busy} onClick={onClose}>
            Cancel
          </Button>
          <Button variant="delete" loading={busy} onClick={() => signOut.mutate()}>
            Log out
          </Button>
        </>
      }
    >
      {signOut.error && (
        <Problem role="alert" $variant="small" $weight="bold">
          Couldn't log out. {errorMessage(signOut.error)}
        </Problem>
      )}
    </Modal>
  );
}
