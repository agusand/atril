import { z } from "zod";
import { envelope, id, isoDate, prose, proseList, verification } from "./common.ts";

const epistemicStatus = z
  .strictObject({
    status: z
      .enum(["established", "effective-model", "mathematical-framework", "hypothesis", "speculative"])
      .describe(
        "established: supported by the evidence or arguments its field accepts. effective-model: works within known limits. mathematical-framework: a formal structure, not a claim about the world. hypothesis: testable and not settled. speculative: without decisive support so far.",
      ),
    asOf: isoDate.optional().describe("When this was the state of the field. It matters near the frontier."),
    note: prose.optional().describe("Limits of validity, or what is disputed."),
  })
  .meta({
    id: "EpistemicStatus",
    description: "How well supported the idea is in its field. It is not the verification of this text: a well-sourced description may be of a speculative idea.",
  });

export const concepts = z.strictObject({
  ...envelope("concepts"),
  concepts: z
    .array(
      z.strictObject({
        id,
        name: prose,
        aliases: proseList.optional().describe("Other names, including other languages."),
        description: prose.optional().describe("What the concept covers. It settles whether two programs mean the same thing."),
        dependsOn: z.array(id).optional().describe("Concepts without which this one cannot be stated, whatever the program."),
        epistemicStatus: epistemicStatus.optional(),
        verification: verification.optional().describe("Covers the description, the epistemic status and the dependencies."),
      }),
    )
    .min(1),
}).meta({ description: "Concepts of the shared catalogue. Group them in files as you like: identifiers are global." });

export type Concept = z.infer<typeof concepts>["concepts"][number];

export const dimensions = z.strictObject({
  ...envelope("dimensions"),
  dimensions: z.array(z.strictObject({ id, name: prose, description: prose.optional() })).min(1),
}).meta({ description: "Dimensions of evidence of learning, such as reasoning or application, shared by programs." });

export type Dimension = z.infer<typeof dimensions>["dimensions"][number];
