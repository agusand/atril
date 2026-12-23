import { checkLedger } from "./check-ledger.ts";
import { definitionsOf } from "./definitions.ts";
import { Ledger, type LoadedFile } from "./ledger.ts";
import { formatPath, type Path, type Problem } from "./problem.ts";
import { referencesOf } from "./references.ts";
import { describeReference, entityKinds, parseReference } from "./schema/common.ts";

const NO_SUCCESSOR = "Remove the reference: nothing takes its place.";

/** Checks that identifiers are unique and that every reference points to something in the set of files. */
export function checkLinks(files: readonly LoadedFile[]): Problem[] {
  const problems: Problem[] = [];
  /** Typed reference (`activity:read`) to the file that defines it. */
  const definedIn = new Map<string, string>();
  for (const { file, document } of files) {
    for (const { kind, id, path } of definitionsOf(document)) {
      const first = definedIn.get(`${kind}:${id}`);
      if (first === undefined) {
        definedIn.set(`${kind}:${id}`, file);
        continue;
      }
      problems.push({
        code: "duplicate-id", file, path: formatPath(path),
        message: `The ${kind} "${id}" is already defined in ${first}.`,
        remedy: "Give one of them another unique identifier, or remove the copy.",
      });
    }
  }

  const isDefined = (reference: string) => definedIn.has(reference);
  const ledger = new Ledger(files, isDefined);
  for (const { file, document } of files) {
    for (const { kind, id, path } of referencesOf(document)) {
      const reference = `${kind}:${id}`;
      // A successor in the ledger may itself have been superseded later: that is a chain, not a broken reference.
      const found = isDefined(reference) || (document.kind === "changes" && ledger.successorsOf(reference) !== undefined);
      if (!found) problems.push(brokenReference(file, path, reference, ledger, isDefined));
    }
  }
  for (const problem of checkLedger(ledger, definedIn)) problems.push(problem);
  return problems;
}

function brokenReference(
  file: string, path: Path, reference: string, ledger: Ledger, isDefined: (reference: string) => boolean,
): Problem {
  const problem = (message: string, remedy: string): Problem => ({
    code: "broken-reference", file, path: formatPath(path), message, remedy,
  });
  const name = describeReference(reference);

  const change = ledger.closestEntryFor(reference)?.change;
  if (change !== undefined) {
    const event = `was ${change.to.length === 0 ? "retired" : "replaced"} on ${change.date}: ${change.reason}`;
    const outcome = ledger.outcomeOf(reference);
    if (outcome === undefined) {
      return problem(
        `There is no ${name}. The ${describeReference(change.from)} it belonged to ${event}`,
        "Refer to something else and, if it was once defined, give it its own entry in the ledger of changes.",
      );
    }
    const { change: decision } = outcome.decidedBy;
    if (outcome.successors.length === 0 && decision.from !== reference) {
      return problem(
        `The ${name} was retired with the ${describeReference(decision.from)} on ${decision.date}: ${decision.reason}`,
        NO_SUCCESSOR,
      );
    }
    const successors = ledger.currentSuccessorsOf(reference).map((successor) => `the ${describeReference(successor)}`);
    return problem(
      `The ${name} ${event}`,
      successors.length === 0 ? NO_SUCCESSOR : `Refer instead to ${successors.join(" or ")}.`,
    );
  }

  const { kind, id } = parseReference(reference);
  const actual = entityKinds.find((other) => isDefined(`${other}:${id}`));
  if (actual !== undefined) {
    return problem(
      `There is no ${name} in the loaded files: that identifier is ${withArticle(actual)}.`,
      `Correct the identifier, or move it to a place that accepts ${withArticle(actual)}.`,
    );
  }
  return problem(`There is no ${name} in the loaded files.`, `Correct the identifier, or define that ${kind} in the content.`);
}

function withArticle(noun: string): string {
  return `${/^[aeiou]/.test(noun) ? "an" : "a"} ${noun}`;
}
