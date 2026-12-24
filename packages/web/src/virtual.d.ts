declare module "virtual:study-programs" {
  const programs: readonly import("./study/study-session.ts").Program[];
  export default programs;
}
