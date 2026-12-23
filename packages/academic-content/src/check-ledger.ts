import type { Ledger, LedgerEntry } from "./ledger.ts";
import { formatPath, type Path, type Problem } from "./problem.ts";
import { describeReference, parseReference } from "./schema/common.ts";

/** Checks the rules of the ledger of changes. That its successors exist is checked with the other references. */
export function checkLedger(ledger: Ledger, definedIn: ReadonlyMap<string, string>): Problem[] {
  return [...ledger.entries.flatMap((entry) => checkEntry(entry, ledger, definedIn)), ...findCycles(ledger)];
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

/** Depth-first search with its own stack, because a chain of changes can be longer than the call stack. */
function findCycles(ledger: Ledger): Problem[] {
  const problems: Problem[] = [];
  const state = new Map<string, "open" | "done">();
  const trail: { reference: string; pending: string[] }[] = [];
  const visit = (reference: string) => {
    state.set(reference, "open");
    trail.push({ reference, pending: [...(ledger.successorsOf(reference) ?? [])] });
  };

  for (const { change } of ledger.entries) {
    if (!state.has(change.from)) visit(change.from);
    for (let step = trail.at(-1); step !== undefined; step = trail.at(-1)) {
      const next = step.pending.pop();
      if (next === undefined) {
        state.set(step.reference, "done");
        trail.pop();
      } else if (!state.has(next)) {
        visit(next);
      } else if (state.get(next) === "open") {
        const cycle = trail.slice(trail.findIndex(({ reference }) => reference === next)).map(({ reference }) => reference);
        problems.push(...describeCycle(cycle, ledger));
      }
    }
  }
  return problems;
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
