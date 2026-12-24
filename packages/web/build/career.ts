/**
 * The titles of the stages in the map of a career, `docs/curriculum/<program>/README.md`: the rows of its table that open
 * with a numbered stage. It is needed while the programs in `content/` have only the stages that are written; one that
 * lists them all does not need it.
 */
export function stagesOfPlan(map: string): string[] {
  return [...map.matchAll(/^\| \[E\d+\]\([^)]*\) ([^|]+?) \|/gm)].map(([, title = ""]) => title);
}
