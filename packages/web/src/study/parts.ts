import type { PartName } from "./study-session.ts";

const list = new Intl.ListFormat("es", { type: "conjunction" });
const names = { chapter: ["capítulo", "capítulos"], section: ["sección", "secciones"], lecture: ["lección", "lecciones"] } as const;

/** Chapters, sections and lectures as one says them, with those that follow each other shortened: "capítulos 1 a 3", "secciones 4 y 6 a 8". */
export function sayParts(parts: readonly PartName[]): string {
  const runs = runsOf(parts, (before, part) => before.type === part.type);
  return runs.map((same) => {
    const said = runsOf(same, (before, part) => follows(before.number, part.number))
      .flatMap((run) => (run.length > 2 ? [`${run[0]?.number} a ${run.at(-1)?.number}`] : run.map(({ number, title }) => number || title)));
    return `${names[same[0]?.type ?? "section"][same.length === 1 ? 0 : 1]} ${list.format(said)}`;
  }).join(", ");
}

/** Cuts a list where something stops going with what comes before it. */
function runsOf<Each>(all: readonly Each[], goesWith: (before: Each, each: Each) => boolean): Each[][] {
  const runs: Each[][] = [];
  for (const each of all) {
    const run = runs.at(-1);
    const before = run?.at(-1);
    if (run !== undefined && before !== undefined && goesWith(before, each)) run.push(each);
    else runs.push([each]);
  }
  return runs;
}

/** Whether a number comes right after another: 3 after 2, or 2.4 after 2.3. */
function follows(before: string, after: string): boolean {
  const [a, b] = [before.split("."), after.split(".")];
  return a.length === b.length && a.slice(0, -1).join() === b.slice(0, -1).join() && Number(b.at(-1)) === Number(a.at(-1)) + 1;
}

/** Who wrote a book, as one says it: "Goldstein", "da Silva". An organisation has no surname: "Particle Data Group". */
export function surnameOf(author: string): string {
  if (/ (?:Group|Collaboration)$/.test(author)) return author;
  return /(?:^| )((?:(?:van|von|da|de|di) )\S+)$/i.exec(author)?.[1] ?? author.split(" ").at(-1) ?? author;
}
