import { parseDocument as parseYaml } from "yaml";
import type { z } from "zod";
import { formatPath, type Problem, type ProblemCode } from "./problem.ts";
import { FORMAT_VERSION } from "./schema/common.ts";
import { documentSchemas, type ContentDocument, type DocumentKind } from "./schema/document.ts";

/** A content file as text. `path` only identifies it in problems. */
export interface ContentFile {
  path: string;
  text: string;
}

export type ParseResult = { ok: true; document: ContentDocument } | { ok: false; problems: Problem[] };

type Fault = Omit<Problem, "file">;
type Mapping = Readonly<Record<string, unknown>>;

/** Turns the text of one file into a typed document. This is the only place where untyped input is narrowed. */
export function parseDocument(file: ContentFile): ParseResult {
  const fail = (faults: readonly Fault[]): ParseResult => ({
    ok: false,
    problems: faults.map((fault) => ({ ...fault, file: file.path })),
  });

  const yaml = readYaml(file.text);
  if (!yaml.ok) return fail(yaml.faults);

  const { format, kind } = yaml.value;
  if (format !== FORMAT_VERSION) {
    const message = format === undefined ? "Missing format version." : `Format version ${show(format)} is not supported.`;
    return fail([fault("unsupported-format", "format", message, `Write "format: ${FORMAT_VERSION}".`)]);
  }
  if (!isDocumentKind(kind)) {
    const message = kind === undefined ? "Missing kind of file." : `Unknown kind of file: ${show(kind)}.`;
    return fail([fault("unknown-kind", "kind", message, `Use one of: ${Object.keys(documentSchemas).join(", ")}.`)]);
  }

  const parsed = documentSchemas[kind].safeParse(yaml.value, { reportInput: true });
  return parsed.success ? { ok: true, document: parsed.data } : fail(parsed.error.issues.flatMap(describeIssue));
}

function readYaml(text: string): { ok: true; value: Mapping } | { ok: false; faults: Fault[] } {
  const invalid = (message: string, remedy: string) => fault("invalid-yaml", "", message, remedy);
  // Files are untrusted: only plain text, numbers, booleans, lists and mappings may come out of them.
  const yaml = parseYaml(text, { stringKeys: true, resolveKnownTags: false });
  const syntax = [...yaml.errors, ...yaml.warnings];
  if (syntax.length > 0) {
    return { ok: false, faults: syntax.map((error) =>
      error.code === "MULTIPLE_DOCS"
        ? invalid(
            `The file has more than one YAML document: another starts at line ${error.linePos?.[0].line}.`,
            'Put each document in its own file, without the "---" line between them.',
          )
        : invalid(error.message.trim(), "Correct the YAML syntax at that position."),
    ) };
  }

  let value: unknown;
  try {
    value = yaml.toJS();
  } catch (error) {
    // The parser refuses documents whose aliases expand beyond its limit.
    if (!(error instanceof ReferenceError)) throw error;
    return { ok: false, faults: [invalid(error.message, "Write the repeated values out instead of using YAML aliases.")] };
  }
  if (containsItself(value)) {
    return {
      ok: false,
      faults: [invalid("A YAML alias refers to a value that contains it.", "Write the repeated values out instead of using YAML aliases.")],
    };
  }
  if (!isMapping(value)) {
    return { ok: false, faults: [invalid("The file is not a mapping of fields.", `Start it with "format: ${FORMAT_VERSION}" and "kind: ...".`)] };
  }
  return { ok: true, value };
}

function containsItself(value: unknown, ancestors = new Set<unknown>()): boolean {
  if (typeof value !== "object" || value === null) return false;
  if (ancestors.has(value)) return true;
  ancestors.add(value);
  const found = Object.values(value).some((child) => containsItself(child, ancestors));
  ancestors.delete(value);
  return found;
}

function isMapping(value: unknown): value is Mapping {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isDocumentKind(value: unknown): value is DocumentKind {
  return typeof value === "string" && Object.hasOwn(documentSchemas, value);
}

function describeIssue(issue: z.core.$ZodIssue): Fault[] {
  const path = formatPath(issue.path);
  const shape = (message: string, remedy: string, at = path) => fault("invalid-shape", at, message, remedy);

  if (issue.code === "unrecognized_keys") {
    return issue.keys.map((key) =>
      shape(
        `Unknown field "${key}".`,
        "Remove it, or correct its name using the JSON Schema of this kind of file. Personal state never belongs in content.",
        formatPath([...issue.path, key]),
      ),
    );
  }

  const options = allowedValues(issue);
  // For a discriminated union the input is the whole object, so the value that matters is the discriminator's.
  const value = issue.code === "invalid_union" && isMapping(issue.input) && issue.discriminator
    ? issue.input[issue.discriminator]
    : issue.input;
  if (value === undefined) {
    const expected = options ?? (issue.code === "invalid_type" ? `a value of type ${issue.expected}` : undefined);
    return [shape("Missing required field.", expected ? `Add it with ${options ? "one of: " : ""}${expected}.` : "Add it.")];
  }
  if (options) return [shape(`Value ${show(value)} is not allowed.`, `Use one of: ${options}.`)];

  switch (issue.code) {
    case "invalid_type":
      // A field that exists only to explain why it is not allowed.
      if (issue.expected === "never") return [shape("This field is not allowed here.", issue.message)];
      return [shape(`${issue.message}.`, wrongTypeRemedy(issue.expected, value))];
    case "too_small":
      return [shape(`${issue.message}.`, `Provide at least ${issue.minimum}.`)];
    case "custom":
      return [shape("The fields do not fit together.", issue.message)];
    default:
      // Every other constraint of the schemas states its own remedy as the message.
      return [shape(`Value ${show(value)} is not valid.`, issue.message)];
  }
}

function allowedValues(issue: z.core.$ZodIssue): string | undefined {
  if (issue.code === "invalid_value") return issue.values.map(String).join(", ");
  if (issue.code === "invalid_union" && "options" in issue) return issue.options?.map(String).join(", ");
  return undefined;
}

function wrongTypeRemedy(expected: string, value: unknown): string {
  if (expected === "string" && (typeof value === "number" || typeof value === "boolean")) {
    // The parsed value is not repeated: it may have lost digits, as 7.10 does.
    return "Put the value between quotes, exactly as it is printed, so that YAML reads it as text.";
  }
  return value === null ? "Give the field a value, or remove it if it is optional." : `Write a value of type ${expected}.`;
}

function show(value: unknown): string {
  const text = JSON.stringify(value);
  return text.length > 80 ? `${text.slice(0, 80)}...` : text;
}

function fault(code: ProblemCode, path: string, message: string, remedy: string): Fault {
  return { code, path, message, remedy };
}
