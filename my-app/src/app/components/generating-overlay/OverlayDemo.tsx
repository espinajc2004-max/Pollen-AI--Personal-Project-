"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/actions/Button";
import { GeneratingOverlay } from "@/components/ui/feedback/GeneratingOverlay";
import { Demo } from "../demo";

const DEMO_MS = 10_000;

export function OverlayDemo() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => setOpen(false), DEMO_MS);
    return () => clearTimeout(timer);
  }, [open]);

  return (
    <Demo>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Show for 10 seconds
      </Button>
      {open && (
        <GeneratingOverlay
          title="Writing your notes…"
          fileName="photosynthesis.pdf"
          steps={["Reading your pages", "Finding the topics", "Writing each topic"]}
        />
      )}
    </Demo>
  );
}
