import { z } from "zod";

// What the service and its clients say to each other. A browser can import this module: it uses nothing of Node.

const branch = z.string().regex(/^[0-9a-f]{64}$/, "Write the branch as the copy gives it.");
/**
 * A copy with changes that the study does not have. `missing` says how many, and `later` how many the study has and the copy
 * does not. Null when there is none, or the person knows about them all.
 */
export const aheadCopy = z.strictObject({
  file: z.string(), time: z.string(), changes: z.int(), missing: z.int(), later: z.int(), branch,
}).nullable();

const copies = z.strictObject({
  /** Where they are, in the computer of the service. */
  folder: z.string(),
  /** When the last one was made, in UTC. Null when there is none. */
  last: z.string().nullable(),
  copies: z.int(),
  /** Whether they are on the same volume as the study, so that one failure can take both. */
  sameVolume: z.boolean(),
  /** Code of what went wrong in the last try, or null if it went well. `damaged` speaks of the study itself. */
  failure: z.string().nullable(),
  /** How many old ones could not be deleted in the last try. */
  notDeleted: z.int(),
  /** How many have some change that the study does not have. They are never deleted. */
  apart: z.int(),
  /** If there is one, an older or empty study may have taken the place of the last one. It stays until the person answers or recovers. */
  ahead: aheadCopy,
});
/** `second` is null while no second folder is configured: then one failure of the disk loses everything. */
export const backupsAnswer = z.strictObject({
  main: copies, second: copies.nullable(),
  /** When the service last tried, in UTC. */
  lastTry: z.string(),
});
export type BackupsAnswer = z.infer<typeof backupsAnswer>;
