import { z } from "zod";
import {
  conceptUse, difficulty, envelope, id, knowledgeReference, objectives, prerequisite, prose, proseList, verification, workRecord,
} from "./common.ts";
import { prompt } from "./prompt.ts";
import { resource } from "./resource.ts";

const connections = z.array(z.strictObject({ target: knowledgeReference, note: prose }));

const fields = {
  ...envelope("activity"),
  id,
  title: prose,
  summary: prose.optional(),
  objectives: objectives.optional(),
  motivation: prose.optional().describe("Why this is worth doing, and why now."),
  skipIf: prose
    .optional()
    .describe("Who can skip the whole of it, as the end of a sentence that begins with \"you can skip it if\". A part that can be left out goes in the resource."),
  instructions: prose.optional().describe("How to carry it out, and whatever should stay at hand. Always visible, so never put here the answer to something that is asked."),
  prompts: z.array(prompt).optional().describe("What is asked of the learner, each thing at its moment. Those with the same role go in order."),
  debrief: prose
    .optional()
    .describe(
      "What the learner should see only after trying or reading, and is not the answer to a single prompt. Hidden until the learner asks, like hints and solutions.",
    ),
  deliverables: proseList.optional().describe("What the learner produces."),
  prerequisites: z.array(prerequisite).optional(),
  concepts: z.array(conceptUse).optional().describe("Central concepts."),
  connections: z
    .strictObject({
      earlier: connections.optional().describe("Links with previous knowledge."),
      later: connections.optional().describe("Links with what comes afterwards."),
    })
    .optional(),
  understandingCriteria: proseList.optional().describe("What the learner can do after understanding it."),
  difficulty: difficulty.optional(),
  exercises: z.array(id).optional(),
  evaluations: z.array(id).optional(),
  ...workRecord,
  verification: verification.optional().describe("Covers the claims of this file that do not carry their own state."),
};

const resources = z.array(resource);

export const activity = z.discriminatedUnion("type", [
  z.strictObject({ ...fields, type: z.literal("reading"), resources: resources.min(1).describe("What is read.") }),
  z.strictObject({
    ...fields,
    type: z.enum([
      "lecture", "course", "proof", "conceptual-problem", "problem-solving", "experiment", "simulation", "project", "code-analysis",
      "case-study", "essay", "debate", "assessment", "review",
    ]),
    resources: resources.optional(),
  }),
  z.strictObject({
    ...fields,
    type: z.literal("custom"),
    customType: z
      .strictObject({ name: prose, description: prose })
      .describe("A kind of activity that the other types do not describe."),
    resources: resources.optional(),
  }),
]).meta({ description: "A learning activity of any kind. Every kind has the same fields." });

export type Activity = z.infer<typeof activity>;
