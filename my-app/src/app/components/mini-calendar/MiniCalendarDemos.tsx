"use client";

import { useState } from "react";
import { MiniCalendar } from "@/components/ui/forms/MiniCalendar";
import { fullDate, parseISO } from "@/lib/dates";
import { Demo } from "../demo";

export function ControlledDemo() {
  const [day, setDay] = useState("");
  const date = parseISO(day);

  return (
    <Demo>
      <MiniCalendar label="Lesson day" value={day} onChange={setDay} />
      <figcaption>
        <code>{"value / onChange"}</code> · Chosen: <strong>{date ? fullDate.format(date) : "nothing yet"}</strong>
      </figcaption>
    </Demo>
  );
}
