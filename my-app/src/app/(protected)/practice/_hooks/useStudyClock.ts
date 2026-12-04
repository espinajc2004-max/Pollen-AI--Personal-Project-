import { useEffect, useState } from "react";

export function useStudyClock(active: boolean) {
  const [seconds, setSeconds] = useState(0);
  const [paused, setPaused] = useState(false);
  const running = active && !paused;

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [running]);

  useEffect(() => {
    if (!running) return;
    const onVisibility = () => {
      if (document.hidden) setPaused(true);
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [running]);

  return {
    seconds,
    paused,
    pause: () => setPaused(true),
    resume: () => setPaused(false),
    restart: () => {
      setSeconds(0);
      setPaused(false);
    },
  };
}
