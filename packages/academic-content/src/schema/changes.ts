import { z } from "zod";
import { entityReference, envelope, isoDate, prose } from "./common.ts";

const successor = z.strictObject({
  target: entityReference,
  equivalence: z
    .enum(["full", "partial", "none"])
    .describe("How much of what was learned with the old counts for this successor. It informs the learner, who decides."),
});

const change = z
  .strictObject({
    from: entityReference.describe("The identifier that is no longer defined. It has one entry in all the files."),
    to: z
      .array(successor)
      .describe("What takes its place, of the same kind. Several items mean it was split; an empty list, that it was retired."),
    date: isoDate,
    reason: prose,
  })
  .meta({ id: "Change", description: "What happened to an identifier that is no longer defined." });

export type Change = z.infer<typeof change>;

export const changes = z.strictObject({ ...envelope("changes"), changes: z.array(change).min(1) }).meta({
  description: "Ledger of identifiers that were replaced, split, merged or retired, so that personal progress can be carried over.",
});
