import { z } from "zod";
import { id, knowledgeReference, objectWithRules, placeReference, prose } from "./common.ts";
import { pages } from "./place.ts";

const figure = z
  .strictObject({
    name: id.describe("Name of the figure, after what it shows and not after how it is built."),
    values: z
      .record(z.string(), z.union([z.number(), z.string(), z.boolean()], { error: "Write a number, a text, or true or false." }))
      .optional()
      .describe("Where it starts. Each figure defines its own values and their units."),
  })
  .meta({ id: "Figure", description: "An interactive figure of the application. Without it, the prompt must still make sense." });

export const prompt = objectWithRules(
  {
    id: id.describe("Unique in the activity. What the learner writes is kept with it."),
    role: z
      .enum(["recall", "try", "guide", "close"])
      .describe(
        "recall: before starting, from memory, to pick up the thread. try: to predict or attempt before the material explains it. guide: to keep in mind while working. close: at the end, with the material put away.",
      ),
    text: prose.describe("What is asked, without its answer."),
    where: placeReference.optional().describe("The part, or the whole edition, where to keep it in mind."),
    pages: pages.optional().describe("The exact pages of that place."),
    revisit: z
      .array(knowledgeReference)
      .optional()
      .describe("What to go back to if it does not come out. Like the answer, it is offered only after trying."),
    figure: figure.optional(),
    length: z
      .strictObject({ amount: z.int().min(1), unit: z.enum(["minutes", "lines", "words", "pages"]) })
      .optional()
      .describe("Expected length of what the learner says (minutes) or writes (lines, words, pages)."),
    answer: prose.optional().describe("Hidden until the learner asks, like hints and solutions."),
  },
  [{ oneOf: ["where"], when: "pages" }],
).meta({ id: "Prompt", description: "One thing to ask the learner at one moment of the activity." });

export type Prompt = z.infer<typeof prompt>;
