declare module "virtual:study-programs" {
  const programs: readonly import("./study/study-session.ts").Program[];
  export default programs;
  /** Which content they were made from, as the study service calls it. */
  export const contentFingerprint: string;
}
