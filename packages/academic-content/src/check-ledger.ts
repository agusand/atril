import { findCycles } from "./cycles.ts";
import type { Ledger, LedgerEntry } from "./ledger.ts";
import { formatPath, type Path, type Problem } from "./problem.ts";
import { describeReference, parseReference } from "./schema/common.ts";

/** Checks the rules of the ledger of changes. That its successors exist is checked with the other references. */
export function checkLedger(ledger: Ledger, definedIn: ReadonlyMap<string, string>): Problem[] {
  return [...ledger.entries.flatMap((entry) => checkEntry(entry, ledger, definedIn)), ...cyclesIn(ledger)];
}

function checkEntry(entry: LedgerEntry, ledger: Ledger, definedIn: ReadonlyMap<string, string>): Problem[] {
  const { from, to } = entry.change;
  const problems: Problem[] = [];

  const owner = definedIn.get(from);
  if (owner !== undefined) {
    problems.push({
      code: "superseded-id-in-use", file: entry.file, path: formatPath([...entry.path, "from"]),
      message: `The ${describeReference(from)} is recorded as superseded but is still defined in ${owner}.`,
      remedy: "Remove the old definition or this change. Never reuse the identifier for something else.",
    });
  }

  const first = ledger.entryFor(from);
  if (first !== undefined && first !== entry) {
    problems.push(invalid(
      entry, ["from"], `The ${describeReference(from)} already has an entry in ${first.file}, at ${formatPath(first.path)}.`,
      "Keep one entry for it, with every successor in its list.",
    ));
  }

  const { kind } = parseReference(from);
  const seen = new Set<string>();
  for (const [index, { target }] of to.entries()) {
    const path: Path = ["to", index, "target"];
    const targetKind = parseReference(target).kind;
    if (targetKind !== kind) {
      problems.push(invalid(
        entry, path, `The successor of the ${describeReference(from)} is of another kind: ${targetKind}, not ${kind}.`,
        `Name a successor of the same kind, or leave the list empty and explain it in "reason".`,
      ));
    }
    if (seen.has(target)) {
      problems.push(invalid(entry, path, `The ${describeReference(target)} appears more than once in this entry.`, "List each successor once."));
    }
    seen.add(target);
  }
  return problems;
}

function cyclesIn(ledger: Ledger): Problem[] {
  return findCycles(ledger.entries.map(({ change }) => change.from), (reference) => ledger.successorsOf(reference) ?? [])
    .flatMap((cycle) => describeCycle(cycle, ledger));
}

function describeCycle(cycle: readonly string[], ledger: Ledger): Problem[] {
  // Without an entry of its own in the cycle, it comes from a cycle between owners, which is reported by itself.
  const entry = cycle.map((reference) => ledger.entryFor(reference)).findLast((found) => found !== undefined);
  if (entry === undefined) return [];
  return [invalid(
    entry, ["to"], `These changes form a cycle: ${[...cycle, cycle[0]].join(" -> ")}.`,
    "Remove one of them. An identifier that was superseded never comes back.",
  )];
}

function invalid(entry: LedgerEntry, path: Path, message: string, remedy: string): Problem {
  return { code: "invalid-change", file: entry.file, path: formatPath([...entry.path, ...path]), message, remedy };
}
