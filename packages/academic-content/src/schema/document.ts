import type { z } from "zod";
import { activity } from "./activity.ts";
import { changes } from "./changes.ts";
import { evaluation } from "./evaluation.ts";
import { exercise } from "./exercise.ts";
import { program } from "./program.ts";
import { concepts, dimensions } from "./vocabularies.ts";
import { work } from "./work.ts";

/** Schema of each kind of file. The static types and the published JSON Schemas both come from here. */
export const documentSchemas = { work, concepts, dimensions, program, activity, exercise, evaluation, changes };

export type DocumentKind = keyof typeof documentSchemas;

export type ContentDocument = z.infer<(typeof documentSchemas)[DocumentKind]>;
