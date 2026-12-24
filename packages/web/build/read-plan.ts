import { readdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { booksOfPlan } from "./bibliography.ts";
import { careerOfPlan, type Plan } from "./career.ts";

const folderOf = (program: string): URL => new URL(`../../../docs/curriculum/${program}/`, import.meta.url);

/** The plan of a career. One without documents is as long as its content. */
export async function readPlan(program: string): Promise<Plan> {
  const read = (path: string): Promise<string> => readFile(fileURLToPath(new URL(path, folderOf(program))), "utf8");
  try {
    const names = await readdir(fileURLToPath(new URL("stages/", folderOf(program))));
    const [map, bibliography, ...documents] = await Promise.all(["README.md", "bibliography.md", ...names.sort().map((name) => `stages/${name}`)].map(read));
    return { career: careerOfPlan(map ?? "", documents), books: booksOfPlan(bibliography ?? "") };
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") return { career: [], books: [] };
    throw error;
  }
}
