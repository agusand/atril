import { z } from "zod";
import { id, objectWithRules, prose } from "./common.ts";

const number = z.int().min(1);
const forwards = ({ from, to }: { from?: number | undefined; to?: number | undefined }) =>
  from === undefined || to === undefined || from <= to;
const order = { error: 'Write the smaller number in "from" and the larger in "to".' };

export const pages = z
  .strictObject({ from: number, to: number })
  .refine(forwards, order)
  .meta({ id: "Pages", description: "Pages as numbered in the edition, both included. For a single page, repeat it." });

const printings = objectWithRules({ from: number.optional(), to: number.optional() }, [{ oneOf: ["from", "to"] }])
  .refine(forwards, order)
  .meta({
    id: "Printings",
    description: 'Printings of the edition, both included. Without "to", that one and every later one; without "from", every one up to that.',
  });

/** Where something is, inside an edition that is already known. */
export const place = {
  parts: z.array(id).optional().describe("Parts of the same edition. Leave out to speak of something the catalogue does not name."),
  pages: pages.optional().describe("The exact pages, when the parts are not precise enough."),
  printings: printings.optional().describe("Only when it does not hold for every printing."),
};

export const remarks = z.array(z.strictObject({ ...place, note: prose }));
