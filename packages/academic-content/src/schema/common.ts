import { z } from "zod";

/** Version of the file format. Raise it only for a change that makes existing files invalid. */
export const FORMAT_VERSION = 1;

// Shared schemas carry an `id` so that they become named definitions in the published JSON Schemas.
// A message given to a constraint is the remedy shown to the author.

export const prose = z
  .string()
  .regex(/\S/, "Write some text, or leave the optional field out.")
  .meta({ id: "Prose", description: "Text for the learner. Markdown is allowed, with formulas between $ or $$." });

export const proseList = z.array(prose);

export const objectives = proseList.describe(
  "What the learner must know at the end: what they can say, do or decide with the book closed. Shown before starting and again at the end.",
);

/** Long enough for a descriptive name, short enough for file names and addresses. */
const MAX_ID_LENGTH = 64;
const ID = `(?![a-z0-9.-]{${MAX_ID_LENGTH + 1}})[a-z0-9]+(?:[.-][a-z0-9]+)*`;

function pattern(source: string, remedy: string) {
  const expression = new RegExp(`^${source}$`);
  return z.string().regex(expression, {
    error: ({ input }) => {
      // The author wrote a typed reference where only the identifier goes, whole or just its last segment.
      const [, full = "", last = ""] = /^[a-z]+:((?:[^:]*\/)?([^:/]*))$/.exec(String(input)) ?? [];
      const bare = [full, last].find((text) => expression.test(text));
      return bare === undefined ? remedy : `Drop the prefix and write only "${bare}".`;
    },
  });
}

export const id = pattern(
  ID,
  `Use lowercase letters, digits, "-" and ".", at most ${MAX_ID_LENGTH} characters, for example "kepler-laws".`,
).meta({
  id: "Id",
  description: `Permanent identifier of at most ${MAX_ID_LENGTH} characters. It never changes when the title or the position does, and is never reused.`,
});

export const editionPath = pattern(`${ID}/${ID}`, 'Write "<work>/<edition>", for example "some-book/second-edition".').meta({
  id: "EditionPath",
  description: "Edition of a work in the catalogue, written <work>/<edition>.",
});

/** Every kind of thing with an identifier, and the form of its full identifier. */
export const entityForms = {
  work: ["work"],
  edition: ["work", "edition"],
  part: ["work", "edition", "part"],
  concept: ["concept"],
  dimension: ["dimension"],
  program: ["program"],
  area: ["program", "area"],
  route: ["program", "route"],
  stage: ["program", "stage"],
  phase: ["program", "phase"],
  activity: ["activity"],
  prompt: ["activity", "prompt"],
  exercise: ["exercise"],
  evaluation: ["evaluation"],
  question: ["evaluation", "question"],
} as const satisfies Record<string, readonly string[]>;

export type EntityKind = keyof typeof entityForms;

function isEntityKind(value: string | undefined): value is EntityKind {
  return value !== undefined && Object.hasOwn(entityForms, value);
}

export const entityKinds: readonly EntityKind[] = Object.keys(entityForms).filter(isEntityKind);

function referenceTo(kinds: readonly EntityKind[]) {
  const forms = kinds.map((kind) => {
    const path = entityForms[kind];
    return {
      source: `${kind}:${path.map(() => ID).join("/")}`,
      example: `${kind}:${path.map((name) => (name === kind ? "<id>" : `<${name}>`)).join("/")}`,
    };
  });
  return pattern(
    `(?:${forms.map((form) => form.source).join("|")})`,
    `Write the kind and the full identifier: ${forms.map((form) => form.example).join(", ")}.`,
  );
}

export function parseReference(reference: string): { kind: EntityKind; id: string } {
  const separator = reference.indexOf(":");
  const kind = reference.slice(0, separator);
  if (!isEntityKind(kind)) throw new TypeError(`Not a validated reference: ${reference}`);
  return { kind, id: reference.slice(separator + 1) };
}

/** Names a typed reference in a message: `activity "read"`. */
export function describeReference(reference: string): string {
  const { kind, id } = parseReference(reference);
  return `${kind} "${id}"`;
}

/** The typed reference to what contains a nested identifier, such as the evaluation of a question. */
export function ownerOf(reference: string): { kind: EntityKind; owner: string; localId: string } | undefined {
  const { kind, id } = parseReference(reference);
  const ownerKind = entityForms[kind].at(-2);
  if (!isEntityKind(ownerKind)) return undefined;
  const separator = id.lastIndexOf("/");
  return { kind, owner: `${ownerKind}:${id.slice(0, separator)}`, localId: id.slice(separator + 1) };
}

export const partReference = referenceTo(["part"]).meta({
  id: "PartReference",
  description: "Part of an edition, written part:<work>/<edition>/<id>.",
});

export const placeReference = referenceTo(["edition", "part"]).meta({
  id: "PlaceReference",
  description: "An edition of the catalogue or one of its parts.",
});

export const knowledgeReference = referenceTo(["concept", "activity", "stage", "edition", "part"]).meta({
  id: "KnowledgeReference",
  description: "Where some knowledge lives: a concept, an activity, a stage of a program, an edition or one of its parts.",
});

export const entityReference = referenceTo(entityKinds).meta({
  id: "EntityReference",
  description: "Anything with an identifier, written <kind>:<full identifier>.",
});

export const isoDate = z.iso.date("Write a real date as YYYY-MM-DD.").meta({ id: "Date", description: "Date as YYYY-MM-DD." });

export const webUrl = z
  .url({ protocol: /^https?$/, error: "Write a complete http or https address." })
  // Zod does not publish the "protocol" option, so the JSON Schema needs the rule as a pattern.
  .meta({ id: "WebUrl", description: "Complete http or https address.", pattern: "^[Hh][Tt][Tt][Pp][Ss]?://" });

export const source = z
  .strictObject({
    citation: prose.describe("What was consulted, precise enough for someone else to find it."),
    url: webUrl.optional(),
    locator: prose.optional().describe("Where in the source: page, section, problem number, file, line."),
  })
  .meta({ id: "Source", description: "Where a claim or a text comes from." });

export const verification = z
  .discriminatedUnion("status", [
    z.strictObject({
      status: z.literal("verified"),
      sources: z.array(source).min(1),
      checkedOn: isoDate,
      note: prose.optional().describe("What exactly was checked, and what was not."),
    }),
    z.strictObject({
      status: z.literal("unverified"),
      sources: z.array(source).optional().describe("Sources to check, or consulted without settling the claim."),
      note: prose.optional().describe("Where the claim comes from and what is still to be checked."),
    }),
  ])
  .meta({
    id: "Verification",
    description:
      "Whether the claims of the object that carries it were checked against a source. A claim without this block is unverified.",
  });

const elaboration = z
  .array(
    z.enum([
      "designed",
      "researched",
      "bibliography-selected",
      "bibliography-verified",
      "chapters-verified",
      "prerequisites-reviewed",
      "exercises-included",
      "solutions-verified",
      "evaluations-included",
    ]),
  )
  .meta({ id: "Elaboration", description: "Milestones of content work already reached. List only what was really done." });

const review = z
  .strictObject({
    reviewer: prose.describe("Who reviewed it. Someone, or some agent, other than the author."),
    reviewedOn: isoDate,
    note: prose.optional().describe("What the review covered, when it was not everything."),
  })
  .meta({ id: "Review", description: "An academic review that was completed." });

/** Record of the work done on the content, shared by everything that is elaborated step by step. */
export const workRecord = { elaboration: elaboration.optional(), reviews: z.array(review).optional() };

export const difficulty = z
  .enum(["introductory", "moderate", "challenging", "advanced"])
  .meta({ id: "Difficulty", description: "Estimated difficulty for the intended learner." });

/** What to look for in an answer, whoever judges it. */
export const criteria = z.array(z.strictObject({ description: prose, dimension: id.optional().describe("Dimension of evidence it speaks to.") }));

const treatments = z
  .array(z.enum(["overview", "intuitive", "formal", "proof", "applied"]))
  .meta({
    id: "Treatments",
    description:
      "How a concept is treated: read about it, understand it intuitively, study it formally, prove its results, apply it. They are not a scale; list every one that applies.",
  });

export const conceptUse = z
  .strictObject({ concept: id, treatments: treatments.optional(), note: prose.optional() })
  .meta({ id: "ConceptUse", description: "A concept of the catalogue and how it is treated here." });

export const prerequisite = z
  .strictObject({
    target: knowledgeReference,
    relation: z
      .enum(["strict", "recommended", "acquired-during", "deepened-later", "review"])
      .describe(
        "strict: needed before starting. recommended: helps, not needed. acquired-during: learned in this same activity. deepened-later: comes back later in more depth. review: already known, worth refreshing.",
      ),
    treatments: treatments.optional().describe("The treatment that is needed, when it matters."),
    neededFor: z.array(partReference).optional().describe("The chapters or sections that need it, when not all do."),
    note: prose.optional(),
    verification: verification
      .optional()
      .describe("Covers what the sources say, such as that a section uses the concept. That something is recommended or comes back later is a judgement: leave this out."),
  })
  .meta({ id: "Prerequisite", description: "Knowledge related to starting an activity, an exercise or a stage." });

/** At least one of the fields in `oneOf` must be present; with `when`, only if that field is. */
interface FieldRule<Field extends string> {
  oneOf: readonly Field[];
  when?: Field;
}

/** An object with rules between its fields, which hold both here and in the published JSON Schema. */
export function objectWithRules<Shape extends z.ZodRawShape>(shape: Shape, rules: readonly FieldRule<keyof Shape & string>[]) {
  const object = rules.reduce(
    (schema, { oneOf, when }) =>
      schema.refine((value) => (when !== undefined && !Object.hasOwn(value, when)) || oneOf.some((field) => Object.hasOwn(value, field)), {
        error: `Add at least one of: ${oneOf.join(", ")}${when === undefined ? "" : ` (needed by "${when}")`}.`,
      }),
    z.strictObject(shape),
  );
  return object.meta({
    allOf: rules.map(({ oneOf, when }) => ({
      anyOf: [...oneOf.map((field) => ({ required: [field] })), ...(when === undefined ? [] : [{ not: { required: [when] } }])],
    })),
  });
}

/** Fields that open every file. */
export function envelope<Kind extends string>(kind: Kind) {
  return {
    format: z.literal(FORMAT_VERSION).describe("Version of the file format."),
    kind: z.literal(kind).describe("What this file defines."),
  };
}
