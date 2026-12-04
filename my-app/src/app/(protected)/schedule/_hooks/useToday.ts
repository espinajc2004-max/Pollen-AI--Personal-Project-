import { useSyncExternalStore } from "react";
import { DAYS, type Day } from "../schema";

const noSubscribe = () => () => {};
const browserDay = () => (Object.keys(DAYS) as Day[])[(new Date().getDay() + 6) % 7];
const serverDay = (): Day | "" => "";
export const useToday = () => useSyncExternalStore<Day | "">(noSubscribe, browserDay, serverDay);
