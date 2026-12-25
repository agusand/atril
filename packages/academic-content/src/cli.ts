import { parseArgs } from "node:util";
import { compareVersions, type Comparison } from "./compare.ts";
import { describeCoverage } from "./coverage.ts";
import type { LoadedFile } from "./ledger.ts";
import { checkTogether, parseFiles, readDirectory, type Source } from "./load-content.ts";
import type { Problem } from "./problem.ts";
import { readRevision, RevisionError } from "./read-revision.ts";
import { warningKinds, type Warning } from "./warning.ts";
import { warningsOf } from "./warnings.ts";

const USAGE = `Use one of these, from the root of the repository:

  node packages/academic-content/src/cli.ts check <folder> [<folder>...]
      Errors, which have to be corrected, and warnings, which never stop anything.
  node packages/academic-content/src/cli.ts compare <older folder> <newer folder>
  node packages/academic-content/src/cli.ts compare <folder> --since <revision>
      What changed for someone who already studied the older one. The revision is one of Git, and is compared with the files as they are now.
  node packages/academic-content/src/cli.ts coverage <folder>
      What each stage of each program has, and what is only planned.

It ends with 0 if all is well, with 1 if there is something to correct, and with 2 if it could not do what was asked.
`;

/** What each group of a comparison is called, and what it means for the study. The order is that of their importance. */
const CHANGES: readonly { group: keyof Comparison; title: string; impact: string }[] = [
  {
    group: "lost", title: "Taken away without an entry in the ledger",
    impact: "what was done and written stays, but nothing says what became of this. Put the identifier back, or record the change in a changes file.",
  },
  {
    group: "replaced", title: "Replaced",
    impact: "full: whoever finished the old one has nothing left to do in the new one. partial: something is left. none: it has to be done from the start.",
  },
  { group: "retired", title: "Retired", impact: "what was done and written stays in the history. There is nothing to do in its place." },
  { group: "changed", title: "Same reading, other chapters", impact: "whoever marked it as read still has it as read, without the new chapters." },
  { group: "moved", title: "Moved", impact: "nothing is lost: progress goes with the identifier, not with the place. What left the route can no longer be opened from it." },
  { group: "renamed", title: "Renamed or in other words", impact: "nothing is lost: progress goes with the identifier. A question that now asks something else needs a new one." },
  { group: "added", title: "Added", impact: "nothing changes. It appears as not done yet." },
];

process.exitCode = await main(process.argv.slice(2));

async function main(args: readonly string[]): Promise<number> {
  try {
    const { values: { since }, positionals: [command, ...folders] } = parseArgs({
      args: [...args], allowPositionals: true, options: { since: { type: "string" } },
    });
    const [first, second, ...rest] = folders;
    if (command === "check" && first !== undefined && since === undefined) return await check(folders);
    if (command === "coverage" && first !== undefined && second === undefined && since === undefined) return await coverage(first);
    if (command === "compare" && first !== undefined && rest.length === 0 && (second === undefined) !== (since === undefined)) {
      return since === undefined
        ? await compare(first, await readDirectory(first), second ?? first)
        : await compare(`${first} at ${since}`, readRevision(first, since), first);
    }
    process.stderr.write(USAGE);
  } catch (error) {
    if (!isExpected(error)) throw error;
    process.stderr.write(`${error.message}\n${"code" in error && String(error.code).startsWith("ERR_PARSE_ARGS") ? `\n${USAGE}` : ""}`);
  }
  return 2;
}

/** A folder that cannot be listed, a revision that does not exist or an option that is not one. */
function isExpected(error: unknown): error is Error {
  return error instanceof RevisionError || (error instanceof Error && ("syscall" in error || ("code" in error && String(error.code).startsWith("ERR_PARSE_ARGS"))));
}

async function check(folders: readonly string[]): Promise<number> {
  let status = 0;
  for (const folder of folders) {
    const files = validIn(folder, await readDirectory(folder));
    if (files === undefined) {
      status = 1;
      continue;
    }
    const warnings = warningsOf(files);
    process.stdout.write(`${folder}: valid${warnings.length === 0 ? "" : `, ${amount(warnings.length, "warning")}`}\n${describeWarnings(warnings)}`);
  }
  return status;
}

async function coverage(folder: string): Promise<number> {
  const files = validIn(folder, await readDirectory(folder));
  if (files === undefined) return 1;
  process.stdout.write(describeCoverage(files));
  return 0;
}

/** The older version only has to be readable: the rules between files could be newer than it. */
async function compare(olderName: string, older: Source, newer: string): Promise<number> {
  const before = parseFiles(older);
  if (!before.ok) writeProblems(olderName, before.problems);
  const after = validIn(newer, await readDirectory(newer));
  if (!before.ok || after === undefined) return 1;

  const comparison = compareVersions(before.files, after);
  const groups = CHANGES.flatMap(({ group, title, impact }) => {
    const changes = comparison[group];
    return changes.length === 0 ? [] : [`${title} (${changes.length})\n  What was studied: ${impact}\n${changes.map((change) => `    ${change}\n`).join("")}`];
  });
  process.stdout.write(groups.length === 0 ? "Nothing changed.\n" : groups.join("\n"));
  return comparison.lost.length === 0 ? 0 : 1;
}

/** The files, or undefined after saying what is wrong with them. */
function validIn(name: string, source: Source): readonly LoadedFile[] | undefined {
  const parsed = parseFiles(source);
  const problems = parsed.ok ? checkTogether(parsed.files) : parsed.problems;
  if (parsed.ok && problems.length === 0) return parsed.files;
  writeProblems(name, problems);
  return undefined;
}

function writeProblems(name: string, problems: readonly Problem[]): void {
  process.stdout.write(`${name}: ${amount(problems.length, "error")}\n${problems.map(describeFinding).join("")}`);
}

function describeWarnings(warnings: readonly Warning[]): string {
  return Object.entries(warningKinds).flatMap(([code, { title, why }]) => {
    const found = warnings.filter((warning) => warning.code === code);
    return found.length === 0 ? [] : [`\n${title} (${found.length})\n  Why it matters: ${why}\n${found.map(describeFinding).join("")}`];
  }).join("");
}

function describeFinding({ file, path, message, remedy }: Pick<Problem, "file" | "path" | "message" | "remedy">): string {
  const place = [file, path === "" ? "" : `at ${path}`].filter(Boolean).join(", ");
  return `\n  ${place === "" ? "The folder" : place}\n    ${message}\n    What to do: ${remedy}\n`;
}

function amount(count: number, noun: string): string {
  return `${count} ${noun}${count === 1 ? "" : "s"}`;
}
