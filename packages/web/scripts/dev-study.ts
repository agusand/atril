import { existsSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { startService } from "server";
import { createServer } from "vite";

// The application and the study service, for development: `npm run dev:study`, with `-- --data <folder>` to keep the study.
// Without it, the study is a new one in the temporary folder. It never opens the one of the person by itself.

const { values } = parseArgs({ options: { data: { type: "string" }, second: { type: "string" }, port: { type: "string", default: "5187" } } });
const web = fileURLToPath(new URL("..", import.meta.url));
// Where whoever runs the command is, because npm changes the folder.
const from = process.env["INIT_CWD"] ?? process.cwd();
const dataDirectory = values.data === undefined ? mkdtempSync(join(tmpdir(), "atril-dev-")) : resolve(from, values.data);

const service = await startService({
  dataDirectory, contentDirectory: join(web, "../../content"), webDirectory: join(web, "dist"), port: 0,
  create: !existsSync(join(dataDirectory, "personal.db")), ...(values.second === undefined ? {} : { second: resolve(from, values.second) }),
});
const vite = await createServer({
  root: web,
  server: {
    port: Number(values.port),
    // The service answers only to its own name and pages.
    proxy: { "/api": { target: service.url, changeOrigin: true, headers: { origin: service.url } } },
  },
});
await vite.listen();
console.log(`The study is in ${dataDirectory}.`);
vite.printUrls();

const stop = async (): Promise<void> => {
  await vite.close();
  await service.stop();
  process.exit(0);
};
for (const signal of ["SIGINT", "SIGTERM"] as const) process.once(signal, () => void stop());
