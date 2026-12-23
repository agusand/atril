import type { LoadedFile } from "./ledger.ts";
import { formatPath, type Problem } from "./problem.ts";
import type { Exercise } from "./schema/exercise.ts";

/** Rejects content that says its solutions were verified when the solutions themselves do not. */
export function checkClaims(files: readonly LoadedFile[]): Problem[] {
  const exercises = new Map<string, Exercise>();
  for (const { document } of files) {
    if (document.kind === "exercise") exercises.set(document.id, document);
  }

  return files.flatMap(({ file, document }) => {
    if (document.kind !== "exercise" && document.kind !== "activity") return [];
    const claim = document.elaboration?.indexOf("solutions-verified") ?? -1;
    if (claim === -1) return [];

    const covered = document.kind === "exercise" ? [document.id] : (document.exercises ?? []);
    const unchecked = covered.filter((id) => {
      const solution = exercises.get(id)?.solution;
      return solution !== undefined && solution.verification?.status !== "verified";
    });
    if (unchecked.length === 0) return [];
    return [{
      code: "unsupported-claim", file, path: formatPath(["elaboration", claim]),
      message: `The solution is not verified in: ${unchecked.map((id) => `"${id}"`).join(", ")}.`,
      remedy: 'Verify it and record that in the "verification" of the solution, or remove "solutions-verified".',
    }];
  });
}
