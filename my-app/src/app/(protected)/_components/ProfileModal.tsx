"use client";

import { useId, useState } from "react";
import { Button } from "@/components/ui/actions/Button";
import { Icon } from "@/components/ui/media/Icon";
import { Modal } from "@/components/ui/overlays/Modal";
import { type Me, useChangePassword, useUpdateMe } from "../_hooks/useMe";
import { ChangePasswordForm } from "./ChangePasswordForm";
import { EditProfileForm } from "./EditProfileForm";
import { ProfileDetails } from "./ProfileDetails";

type View = "details" | "edit" | "password";

const TITLES: Record<View, string> = {
  details: "Your profile",
  edit: "Edit profile",
  password: "Change password",
};

export function ProfileModal({ me, open, onClose }: { me: Me; open: boolean; onClose: () => void }) {
  const [view, setView] = useState<View>("details");
  const [notice, setNotice] = useState("");
  const update = useUpdateMe();
  const change = useChangePassword();
  const formId = useId();
  const busy = update.isPending || change.isPending;

  const showDetails = (message = "") => {
    setNotice(message);
    setView("details");
  };

  const actions =
    view === "details" ? (
      <>
        <Button key="password" type="button" variant="secondary" onClick={() => setView("password")}>
          <Icon name="lock" />
          Change password
        </Button>
        <Button key="edit" type="button" variant="update" onClick={() => setView("edit")}>
          <Icon name="edit" />
          Edit
        </Button>
      </>
    ) : (
      <>
        <Button key="cancel" type="button" variant="secondary" disabled={busy} onClick={() => showDetails()}>
          Cancel
        </Button>
        <Button key="submit" type="submit" form={formId} variant="update" loading={busy}>
          {view === "edit" ? "Save changes" : "Change password"}
        </Button>
      </>
    );

  return (
    <Modal
      open={open}
      onClose={() => {
        onClose();
        showDetails();
      }}
      size="sm"
      title={TITLES[view]}
      actions={actions}
    >
      {view === "details" && <ProfileDetails me={me} notice={notice} />}
      {view === "edit" && <EditProfileForm id={formId} me={me} update={update} onDone={showDetails} />}
      {view === "password" && <ChangePasswordForm id={formId} change={change} onDone={showDetails} />}
    </Modal>
  );
}
