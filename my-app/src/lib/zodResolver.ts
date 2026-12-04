import { type FieldErrors, type FieldValues, type Resolver, set } from "react-hook-form";
import type { z } from "zod";

export function zodResolver<S extends z.ZodType<FieldValues, FieldValues>>(
  schema: S,
): Resolver<z.input<S>, unknown, z.output<S>> {
  return async (values) => {
    const result = schema.safeParse(values);
    if (result.success) return { values: result.data, errors: {} };
    const errors: Record<string, { type: string; message: string }> = {};
    const seen = new Set<string>();
    for (const issue of result.error.issues) {
      const inList = issue.path.length >= 3 && typeof issue.path[1] === "number";
      const name = (inList ? issue.path.slice(0, 3) : issue.path.slice(0, 1)).map(String).join(".");
      if (seen.has(name)) continue;
      seen.add(name);
      set(errors, name, { type: issue.code, message: issue.message });
    }
    return { values: {}, errors: errors as FieldErrors<z.input<S>> };
  };
}
