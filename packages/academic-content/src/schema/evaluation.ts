import { z } from "zod";
import { difficulty, envelope, id, prose, proseList, verification, workRecord } from "./common.ts";

const questionFields = {
  id: id.describe("Unique in the evaluation."),
  prompt: prose,
  concepts: z.array(id).optional(),
  difficulty: difficulty.optional(),
  answer: z
    .strictObject({
      expected: prose.optional().describe("A good answer."),
      criteria: z
        .array(z.strictObject({ description: prose, dimension: id.optional().describe("Dimension of evidence it speaks to.") }))
        .optional()
        .describe("What to look for in the answer."),
      frequentMistakes: proseList.optional(),
      followUps: proseList.optional().describe("Questions that go deeper into the answer."),
    })
    .optional()
    .describe("Guide for whoever assesses the answer."),
  verification: verification.optional(),
};

const question = z
  .discriminatedUnion("type", [
    z.strictObject({
      ...questionFields,
      type: z.enum([
        "conceptual", "open", "own-words", "proof-reconstruction", "formula-interpretation", "problem", "case-analysis", "code-review",
        "project-review", "essay", "argument-defence", "error-identification", "transfer",
      ]),
    }),
    z.strictObject({
      ...questionFields,
      type: z.literal("multiple-choice"),
      correctOptions: proseList.min(1),
      distractors: z.array(z.strictObject({ text: prose, explanation: prose.optional().describe("What choosing it reveals.") })).min(1),
    }),
  ])
  .meta({ id: "Question" });

export const evaluation = z.strictObject({
  ...envelope("evaluation"),
  id,
  title: prose,
  description: prose.optional(),
  purpose: z
    .enum(["diagnostic", "comprehension", "integration", "retention"])
    .optional()
    .describe("diagnostic: before starting. comprehension: of what was just studied. integration: across topics. retention: after some time."),
  concepts: z.array(id).optional(),
  questions: z.array(question).min(1),
  oralGuide: z
    .strictObject({
      conduct: prose.describe("How to lead the conversation."),
      probes: z.array(z.strictObject({ listenFor: prose, ask: prose })).optional().describe("What to ask when a given answer appears."),
      closing: prose.optional().describe("How to end it and what to report."),
    })
    .optional()
    .describe("Guide to run these questions as an oral exam."),
  ...workRecord,
  verification: verification.optional().describe("Covers the questions and answers that do not carry their own state."),
}).meta({ description: "Questions with their answer criteria and, optionally, a guide for an oral exam." });

export type Evaluation = z.infer<typeof evaluation>;
