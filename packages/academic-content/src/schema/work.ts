import { z } from "zod";
import { envelope, id, objectWithRules, prose, proseList, verification, webUrl } from "./common.ts";
import { pages, place } from "./place.ts";

const part = z
  .strictObject({
    id: id.describe("Unique in the whole edition, not only among its siblings."),
    type: z.enum(["part", "chapter", "section", "appendix", "lecture", "module", "directory", "file", "other"]),
    number: prose.optional().describe('Number as printed, quoted: "7", "7.10", "A".'),
    title: prose.optional().describe("Title as printed, in the language of the edition."),
    pages: pages.optional().describe("Where it is printed. If printings differ, say in the note of the edition which one was used."),
    url: webUrl.optional(),
    verification: verification.optional().describe("Covers this part and the parts inside it that do not carry their own."),
    get parts() {
      return z.array(part).optional();
    },
  })
  .meta({ id: "Part", description: "Chapter, section or any other division of an edition." });

export type Part = z.infer<typeof part>;

const erratum = objectWithRules(
  {
    ...place,
    parts: place.parts.unwrap().min(1).optional()
      .describe("Parts of the same edition. Leave out to speak of something the catalogue does not name."),
    says: prose.optional().describe("What is printed, when it can be quoted."),
    correction: prose.describe("What it should say, or how to read it."),
    verification: verification.optional(),
  },
  [{ oneOf: ["parts", "pages"] }],
).meta({ id: "Erratum", description: "An error in the text of an edition, and its place." });

const edition = z
  .strictObject({
    id: id.describe("Unique in the work."),
    title: prose.optional().describe("Title of this edition when it differs from the work, for example a translation."),
    designation: prose.optional().describe('Edition statement or version: "3rd edition", "v2.9.1".'),
    language: z
      .string()
      .regex(/^[a-z]{2,3}(?:-[A-Za-z0-9]+)*$/, 'Use a language tag such as "en", "es" or "pt-BR".')
      .optional(),
    publisher: prose.optional(),
    year: z.int().optional(),
    isbn: z
      .array(z.string().regex(/^(?:\d{9}[\dX]|\d{13})$/, "Write the 10 or 13 characters without hyphens, between quotes."))
      .optional(),
    translators: proseList.optional(),
    editors: proseList.optional(),
    url: webUrl.optional(),
    access: z
      .strictObject({
        cost: z.enum(["free", "paid"]),
        terms: prose.optional().describe("Licence or conditions of use."),
      })
      .optional()
      .describe("How anyone can obtain it. Whether the learner owns it is personal state and does not belong here."),
    note: prose.optional(),
    verification: verification.optional().describe("Covers the bibliographic data of the edition, not its contents."),
    contents: z.array(part).optional().describe("Only the parts that some program needs to name."),
    errata: z
      .array(erratum)
      .optional()
      .describe("Known errors that change what is understood. An activity shows those of the parts it uses, so they are written only here."),
    contentsVerification: verification.optional().describe("Covers every part that does not carry or inherit its own. It does not cover the errata."),
  })
  .meta({ id: "Edition", description: "Edition, translation or version of a work." });

export const work = z.strictObject({
  ...envelope("work"),
  id,
  type: z.enum([
    "book", "paper", "article", "course", "video", "documentation", "code-repository", "website", "other",
  ]),
  title: prose,
  titleToConfirm: z
    .boolean()
    .optional()
    .describe("The title is not known to be the printed one: it is short, or only says what the work is about, until somebody looks at it."),
  authors: proseList.optional(),
  year: z.int().optional().describe("Year of first publication."),
  description: prose.optional(),
  editions: z.array(edition).min(1),
  verification: verification.optional().describe("Covers the title, authors and year of the work."),
}).meta({ description: "A work of the shared catalogue: book, paper, course, code repository or any other resource." });

export type Work = z.infer<typeof work>;
