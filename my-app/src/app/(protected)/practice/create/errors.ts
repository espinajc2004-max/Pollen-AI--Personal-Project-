import { ApiError, errorMessage } from "@/lib/api";
import { PRACTICE } from "@/lib/constants";
import type { PracticeValues } from "./schema";

export function fieldErrors(error: Error): [keyof PracticeValues, string][] {
  if (!(error instanceof ApiError)) return [];
  if (error.fields) {
    return Object.entries(error.fields).map(([name, messages]) => [name as keyof PracticeValues, messages[0]]);
  }
  if (error.errorCode === "NO_TEXT")
    return [["files", "We couldn't find enough text in these documents. Try other files."]];
  if (error.status === 413) return [["files", `Each file must be ${PRACTICE.fileMaxMB} MB or smaller.`]];
  return [];
}

export function failureText(error: Error | null, what = "questions") {
  if (!error || fieldErrors(error).length > 0) return undefined;
  if (error instanceof ApiError && error.errorCode === "AI_FAILED") return `Couldn't write the ${what}. Try again.`;
  if (error instanceof ApiError && error.errorCode === "AI_NOT_CONFIGURED") {
    return "Creating practice tests isn't set up yet. Try again later.";
  }
  return errorMessage(error);
}
