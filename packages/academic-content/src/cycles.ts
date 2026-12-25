/**
 * The cycles that can be reached from some identifiers, each one from its first identifier to the one that leads back to it.
 * Depth-first search with its own stack, because a chain can be longer than the call stack.
 */
export function findCycles(starts: Iterable<string>, nextOf: (reference: string) => Iterable<string>): string[][] {
  const cycles: string[][] = [];
  const state = new Map<string, "open" | "done">();
  const trail: { reference: string; pending: string[] }[] = [];
  const visit = (reference: string) => {
    state.set(reference, "open");
    trail.push({ reference, pending: [...nextOf(reference)] });
  };

  for (const start of starts) {
    if (!state.has(start)) visit(start);
    for (let step = trail.at(-1); step !== undefined; step = trail.at(-1)) {
      const next = step.pending.pop();
      if (next === undefined) {
        state.set(step.reference, "done");
        trail.pop();
      } else if (!state.has(next)) {
        visit(next);
      } else if (state.get(next) === "open") {
        cycles.push(trail.slice(trail.findIndex(({ reference }) => reference === next)).map(({ reference }) => reference));
      }
    }
  }
  return cycles;
}
