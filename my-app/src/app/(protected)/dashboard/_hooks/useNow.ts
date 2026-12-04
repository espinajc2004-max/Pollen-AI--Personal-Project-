import { useSyncExternalStore } from "react";

const subscribe = (onChange: () => void) => {
  const timer = setInterval(onChange, 15_000);
  return () => clearInterval(timer);
};
const browserMinute = () => Math.floor(Date.now() / 60_000);
const serverMinute = () => null;

export function useNow() {
  const minute = useSyncExternalStore(subscribe, browserMinute, serverMinute);
  return minute === null ? null : new Date(minute * 60_000);
}
