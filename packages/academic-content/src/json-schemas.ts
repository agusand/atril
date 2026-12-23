import { z } from "zod";
import { documentSchemas } from "./schema/document.ts";

/** Builds the JSON Schema (draft 2020-12) of each kind of file. */
export function buildJsonSchemas(): Record<string, z.core.JSONSchema.BaseSchema> {
  return Object.fromEntries(
    Object.entries(documentSchemas).map(([kind, schema]) => [kind, { title: kind, ...z.toJSONSchema(schema) }]),
  );
}
