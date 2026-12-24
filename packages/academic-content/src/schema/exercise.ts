import { z } from "zod";
import {
  conceptUse, criteria, difficulty, editionPath, envelope, id, objectWithRules, prerequisite, prose, proseList, verification, webUrl, workRecord,
} from "./common.ts";

const licence = z
  .strictObject({ terms: prose, url: webUrl.optional() })
  .meta({ id: "Licence", description: "Licence or conditions under which the text may be used." });

const sourceFields = {
  citation: prose.optional().describe("What it is, precise enough to find it. Needed only when the catalogue does not have it."),
  edition: editionPath.optional(),
  part: id.optional().describe("Chapter or section of that edition."),
  locator: prose.optional().describe("Where exactly: problem number, page."),
  url: webUrl.optional(),
};
const sourceRules = [{ oneOf: ["citation", "edition"] }, { oneOf: ["edition"], when: "part" }] as const;

const source = objectWithRules(sourceFields, sourceRules)
  .meta({ id: "ExerciseSource", description: "Where the exercise comes from: an edition of the catalogue, or a citation." });

const preciseSource = objectWithRules(sourceFields, [...sourceRules, { oneOf: ["part", "locator"] }])
  .meta({ id: "PreciseExerciseSource", description: "Where to find the exercise, with its exact place: a part or a locator." });

const fields = {
  ...envelope("exercise"),
  id,
  title: prose,
  motivation: prose.optional(),
  objective: prose.optional().describe("What the exercise teaches or reveals."),
  concepts: z.array(conceptUse).optional(),
  prerequisites: z.array(prerequisite).optional(),
  difficulty: difficulty.optional(),
  materials: proseList.optional().describe("What to have at hand, such as paper or a calculator."),
  time: prose.optional().describe("Estimated time, and where it can be split if it is long."),
  hints: proseList.optional().describe("From the lightest to the most revealing. They are shown one at a time."),
  solution: z
    .strictObject({
      answer: prose.describe("The result, in short."),
      reasoning: prose.optional().describe("How to reach it, step by step."),
      verification: verification.optional().describe("Whether the solution was checked."),
    })
    .optional(),
  criteria: criteria.optional().describe("What a good answer has. Hidden until the learner asks, because it shows the way."),
  frequentMistakes: proseList.optional(),
  further: z
    .strictObject({ question: prose, answer: prose.optional().describe("Where it leads. Hidden until the learner asks.") })
    .optional()
    .describe("One question that goes further, for whoever wants more."),
  ...workRecord,
  verification: verification.optional().describe("Covers the statement and the source, not the solution."),
};

export const exercise = z.discriminatedUnion("origin", [
  z.strictObject({
    ...fields,
    origin: z.literal("original"),
    statement: prose,
    source: source.optional().describe("What inspired it, if anything."),
    licence: licence.optional(),
  }),
  z.strictObject({
    ...fields,
    origin: z.literal("reproduced").describe("Copied, translated or adapted from a source whose terms allow it."),
    statement: prose,
    source,
    licence,
  }),
  z.strictObject({
    ...fields,
    origin: z.literal("referenced").describe("Protected text: only its precise location is recorded, never the statement."),
    statement: z
      .never({ error: 'Remove it: the text of a referenced exercise is protected. Use "original" or "reproduced" if it may be shared.' })
      .optional()
      .describe("Not allowed: the text is protected."),
    source: preciseSource,
    licence: licence.optional(),
  }),
]).meta({ description: "An exercise. Hints and solution are content; attempts and answers are personal state." });

export type Exercise = z.infer<typeof exercise>;
