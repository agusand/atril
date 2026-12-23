import { writeFile } from "node:fs/promises";
import { buildJsonSchemas } from "../src/index.ts";

for (const [kind, schema] of Object.entries(buildJsonSchemas())) {
  await writeFile(new URL(`../schemas/${kind}.schema.json`, import.meta.url), `${JSON.stringify(schema, null, 2)}\n`);
}
