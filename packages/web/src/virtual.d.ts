declare module "virtual:study-programs" {
  const programs: readonly import("./study/study-session.ts").Program[];
  export default programs;
  /** Which content they were made from, as the study service calls it. Null when the files changed while they were read. */
  export const contentFingerprint: string | null;
  /** The books of all of them. */
  export const library: readonly import("./study/study-session.ts").LibraryBook[];
}
