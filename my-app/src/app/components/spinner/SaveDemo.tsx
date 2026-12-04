"use client";

import { useState } from "react";
import { Button } from "@/components/ui/actions/Button";
import { Demo } from "../demo";

export function SaveDemo() {
  const [saving, setSaving] = useState(false);

  function save() {
    setSaving(true);
    setTimeout(() => setSaving(false), 2000);
  }

  return (
    <Demo>
      <Button variant="create" loading={saving} onClick={save}>
        Save lesson
      </Button>
      <figcaption>Click it · loads for 2 seconds, then back to normal</figcaption>
    </Demo>
  );
}
