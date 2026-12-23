import { z } from "zod";
import { editionPath, id, prose, verification } from "./common.ts";

const remarks = z.array(
  z.strictObject({
    parts: z.array(id).optional().describe("Parts of the same edition. Leave out to speak of something the catalogue does not name."),
    note: prose,
  }),
);

export const resource = z
  .strictObject({
    edition: editionPath,
    parts: z.array(id).optional().describe("Chapters, sections or files to use. Leave out for the whole edition."),
    role: z
      .enum(["core", "supplementary", "alternative", "reference"])
      .optional()
      .describe(
        "core (when absent): what is studied. supplementary: adds to the core. alternative: can take its place. reference: to consult when needed.",
      ),
    attention: remarks.optional().describe("What deserves special attention, and why."),
    skippable: remarks.optional().describe("What can be left out, and why."),
    note: prose.optional(),
    verification: verification.optional().describe("Covers the choice of parts and the remarks, not the catalogue data."),
  })
  .meta({ id: "Resource", description: "Material used in an activity or planned for a stage, and how to use it." });

export type Resource = z.infer<typeof resource>;
