"use client";

import { Button } from "@/components/ui/actions/Button";
import { type ToastPosition, toast } from "@/components/ui/feedback/Toast";
import { Demo, Demos } from "../demo";

export function ToastDemos() {
  return (
    <Demos>
      <Demo>
        <Button onClick={() => toast.success("Lesson saved", "Your changes are live.")}>Success</Button>
        <figcaption>
          <code>toast.success(title, message?)</code>
        </figcaption>
      </Demo>
      <Demo>
        <Button
          variant="delete"
          onClick={() => toast.error("Couldn't save the lesson", "Check your connection and try again.")}
        >
          Failed
        </Button>
        <figcaption>
          <code>toast.error(title, message?)</code>
        </figcaption>
      </Demo>
      <Demo>
        <Button variant="update" onClick={() => toast.warning("Unsaved changes", "Save before you leave this page.")}>
          Warning
        </Button>
        <figcaption>
          <code>toast.warning(title, message?)</code>
        </figcaption>
      </Demo>
      <Demo>
        <Button variant="secondary" onClick={() => toast.success("Copied to clipboard")}>
          Title only
        </Button>
        <figcaption>Message is optional</figcaption>
      </Demo>
    </Demos>
  );
}

const positions: ToastPosition[] = [
  "top-left",
  "top-center",
  "top-right",
  "bottom-left",
  "bottom-center",
  "bottom-right",
];

export function ToastPositionDemos() {
  return (
    <Demos>
      {positions.map((position) => (
        <Demo key={position}>
          <Button
            variant="secondary"
            onClick={() =>
              toast.success("Lesson saved", `Shown at ${position}.`, {
                position,
              })
            }
          >
            {position}
          </Button>
          <figcaption>
            <code>{`{ position: "${position}" }`}</code>
          </figcaption>
        </Demo>
      ))}
    </Demos>
  );
}

export function ToastDurationDemos() {
  return (
    <Demos>
      <Demo>
        <Button variant="secondary" onClick={() => toast.success("Saved", "Closes after 3s (default).")}>
          Default 3s
        </Button>
        <figcaption>No option needed</figcaption>
      </Demo>
      <Demo>
        <Button variant="secondary" onClick={() => toast.warning("Heads up", "Closes after 8s.", { duration: 8000 })}>
          8 seconds
        </Button>
        <figcaption>
          <code>{"{ duration: 8000 }"}</code>
        </figcaption>
      </Demo>
      <Demo>
        <Button
          variant="delete"
          onClick={() =>
            toast.error("Payment failed", "Stays until you close it.", {
              duration: 0,
            })
          }
        >
          Stays open
        </Button>
        <figcaption>
          <code>{"{ duration: 0 }"}</code> · until closed
        </figcaption>
      </Demo>
    </Demos>
  );
}
