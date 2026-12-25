import { fileURLToPath } from "node:url";
import { loadContentDirectory, type Activity, type Content } from "academic-content";
import { buildPrograms, type Built } from "../build/build-program.ts";

/** The content of the tests: small, so that writing the real one breaks none of them. */
export const OWN = "packages/web/test/content";

/** The content of a directory of this repository, as the application receives it. */
export async function contentOf(directory: string): Promise<Content> {
  const result = await loadContentDirectory(fileURLToPath(new URL(`../../../${directory}`, import.meta.url)));
  if (!result.ok) throw new Error(JSON.stringify(result.problems));
  return result.content;
}

/** The index of the programs of some content, their sessions and problems by identifier, and what the build warned about. */
export function sessionsOf(content: Content): Built & { warnings: string[] } {
  const warnings: string[] = [];
  return { ...buildPrograms(content, (message) => warnings.push(message)), warnings };
}

export function get<Each>(sessions: ReadonlyMap<string, Each>, activity: string): Each {
  const session = sessions.get(activity);
  if (session === undefined) throw new Error(`No session for "${activity}".`);
  return session;
}

/** The same content with one activity changed. */
export function withActivity(content: Content, id: string, change: Partial<Activity>): Content {
  const activity = content.activities.get(id);
  if (activity === undefined) throw new Error(`No activity "${id}".`);
  return { ...content, activities: new Map([...content.activities, [id, { ...activity, ...change } as Activity]]) };
}

/** What the person reads in some markup: formulas count as their TeX. */
export function read(html: string): string {
  let text = html;
  for (let start = text.indexOf('<span class="katex-html"'); start !== -1; start = text.indexOf('<span class="katex-html"')) {
    let depth = 0;
    const tags = /<(\/?)span\b[^>]*>/g;
    tags.lastIndex = start;
    do depth += tags.exec(text)?.[1] === "/" ? -1 : 1; while (depth > 0);
    text = text.slice(0, start) + text.slice(tags.lastIndex);
  }
  return text
    .replace(/<math[\s\S]*?<annotation[^>]*>([\s\S]*?)<\/annotation>[\s\S]*?<\/math>/g, "$1")
    .replace(/<[^>]+>/g, "").replaceAll("&#39;", "'").replaceAll("&amp;", "&").replace(/\s+/g, " ").trim();
}
