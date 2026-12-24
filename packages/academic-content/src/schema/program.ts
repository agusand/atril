import { z } from "zod";
import { envelope, id, objectives, prerequisite, prose, proseList, verification, workRecord } from "./common.ts";
import { resource } from "./resource.ts";

const importance = z.enum(["central", "supporting", "optional"]);

const pedagogy = z
  .strictObject({
    motivation: prose.optional().describe("Shared with the program: leave private motives out."),
    generalObjectives: proseList.optional(),
    specificObjectives: proseList.optional(),
    entryProfile: prose.optional().describe("Whom the program is for."),
    priorKnowledge: proseList.optional(),
    depth: prose.optional(),
    competencies: proseList.optional(),
    modality: prose.optional().describe("How one studies in this program."),
    studyLanguages: proseList.optional(),
    emphasis: z.strictObject({ theory: importance.optional(), practice: importance.optional() }).optional(),
    bibliographicPreferences: prose.optional(),
    selectionCriteria: prose.optional().describe("How content is chosen."),
    constraints: proseList.optional().describe("Shared with the program: leave private restrictions out."),
    scope: prose.optional().describe("What the program covers and what it leaves out."),
    horizon: prose.optional().describe("Expected duration, if there is one."),
    tutorInstructions: prose.optional().describe("How the tutor should behave in this program."),
  })
  .meta({ id: "Pedagogy", description: "The program's own way of teaching. Every field is optional." });

const evidence = z
  .strictObject({
    evaluationStrategy: prose.optional(),
    progressionRules: prose.optional().describe("What is expected before moving on, if anything."),
    dimensions: z.array(z.strictObject({ dimension: id, expectations: prose.optional() })).optional(),
  })
  .meta({ id: "Evidence", description: "What counts as evidence of understanding in this program." });

const area = z
  .strictObject({
    id: id.describe("Unique in the program."),
    title: prose,
    level: prose.optional().describe('What the program calls this level: "Discipline", "Subject", "Module".'),
    description: prose.optional(),
    activities: z.array(id).optional().describe("Activities that belong here, in any order. One may belong to several areas."),
    get areas() {
      return z.array(area).optional();
    },
  })
  .meta({ id: "Area", description: "Node of the curriculum organization, as deep or as flat as the program needs." });

export type Area = z.infer<typeof area>;

const steps = z
  .array(
    z.strictObject({
      activity: id,
      optional: z.boolean().optional(),
      note: prose.optional().describe("Why it comes at this point."),
    }),
  )
  .describe("Activities in recommended order. They may alternate books and areas.");

const phase = z
  .strictObject({
    id: id.describe("Unique in the program, across all its stages and routes."),
    title: prose,
    outcome: prose.optional().describe("What the learner can do afterwards, in one sentence."),
    objectives: objectives.optional(),
    steps: steps.optional(),
    closing: id.optional().describe("The exercise that closes it: one problem that brings together what was read. Without it, it is not written yet."),
  })
  .meta({ id: "Phase", description: "Stretch of a stage that ends with one problem. A phase without steps is planned but not written yet." });

export type Phase = z.infer<typeof phase>;

const stage = z
  .strictObject({
    id: id.describe("Unique in the program, across all its routes."),
    title: prose,
    summary: prose.optional().describe("Its subjects, in one line."),
    purpose: prose.optional().describe("What it is for."),
    whyHere: prose.optional().describe("Why it comes at this point of the route."),
    steps: steps.optional(),
    phases: z.array(phase).optional().describe("Its phases, in order. They have the steps, so a stage with phases has none of its own."),
    optional: z.boolean().optional().describe("It can be left out. If it is not a destination either, it is a branch of the trunk."),
    destination: z.boolean().optional().describe("It goes on from the end of the trunk, towards what the program wants to reach."),
    resources: z
      .array(resource)
      .optional()
      .describe("Its main works, in the order they are read; one that is taken up again appears again. They can be chosen before its activities are written."),
    prerequisites: z.array(prerequisite).optional().describe("What the stage as a whole needs."),
    ...workRecord,
    verification: verification.optional().describe("Covers the claims of the stage that do not carry their own state."),
  })
  .refine((value) => value.steps === undefined || value.phases === undefined, {
    error: 'Move the "steps" of the stage into its "phases", or remove "phases".',
  })
  .meta({
    id: "Stage",
    description: "Stretch of a route. A stage without steps, its own or in its phases, is planned but not written yet.",
    not: { required: ["steps", "phases"] },
  });

export type Stage = z.infer<typeof stage>;

export const program = z.strictObject({
  ...envelope("program"),
  id,
  version: z
    .string()
    .regex(/^\d+\.\d+\.\d+$/, 'Write three numbers, such as "0.1.0".')
    .describe("Version of the program's content, unrelated to the version of the format."),
  title: prose,
  description: prose.optional(),
  disciplines: proseList.optional(),
  visualIdentity: z
    .strictObject({
      accentColour: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Write a colour as "#1f4e79", between quotes.').optional(),
      symbol: prose.optional().describe("Word or phrase that suggests an image for the program."),
    })
    .optional(),
  pedagogy: pedagogy.optional(),
  evidence: evidence.optional(),
  areas: z.array(area).optional().describe("Curriculum organization, independent of the order of study."),
  route: z.strictObject({ stages: z.array(stage).min(1) }).optional().describe("The one main recommended route."),
  alternativeRoutes: z
    .array(
      z.strictObject({
        id: id.describe("Unique in the program."),
        title: prose,
        useWhen: prose.optional(),
        stages: z.array(stage).min(1),
      }),
    )
    .optional(),
  ...workRecord,
  verification: verification.optional().describe("Covers the claims of this file, such as the order of the route."),
}).meta({ description: "An academic program: its pedagogy, organization, route and evidence criteria." });

export type Program = z.infer<typeof program>;
