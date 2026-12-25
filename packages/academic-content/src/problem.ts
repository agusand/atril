export type Path = readonly PropertyKey[];

export type ProblemCode =
  | "no-content"
  | "unreadable-file"
  | "invalid-yaml"
  | "unsupported-format"
  | "unknown-kind"
  | "invalid-shape"
  | "duplicate-id"
  | "broken-reference"
  | "superseded-id-in-use"
  | "invalid-change"
  | "unsupported-claim"
  | "requirement-cycle"
  | "repeated-step";

/** Something to fix in a content file. */
export interface Problem {
  code: ProblemCode;
  file: string;
  /** Place in the file, such as `questions[0].prompt`. Empty for the whole file. */
  path: string;
  message: string;
  remedy: string;
}

export function formatPath(path: Path): string {
  return path.reduce<string>((text, key) => {
    if (typeof key === "number") return `${text}[${key}]`;
    return text === "" ? String(key) : `${text}.${String(key)}`;
  }, "");
}
