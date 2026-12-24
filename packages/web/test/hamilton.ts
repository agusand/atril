import { fileURLToPath } from "node:url";
import { loadContentDirectory, type Content } from "academic-content";

/** The content of this repository, as the application receives it. */
export async function repositoryContent(): Promise<Content> {
  const result = await loadContentDirectory(fileURLToPath(new URL("../../../content", import.meta.url)));
  if (!result.ok) throw new Error(JSON.stringify(result.problems));
  return result.content;
}
