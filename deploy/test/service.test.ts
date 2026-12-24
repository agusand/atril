import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { createServer } from "node:http";
import { text } from "node:stream/consumers";
import { it } from "node:test";

it("lets the command end after looking at a release, without waiting for the files that it did not read", async (t) => {
  // Atril has a large file and a small one. With two of the same size, Node does not wait.
  const answers: Record<string, string | Buffer> = {
    "/release.json": '{"id":"one"}', "/": '<script src="/assets/a.js"></script><link href="/assets/b.css">', "/api/1/content": '{"contentFingerprint":"f","programs":[{"id":"physics"}]}', "/api/1/programs/physics/study": "{}",
    "/assets/a.js": Buffer.alloc(1024 * 1024), "/assets/b.css": Buffer.alloc(100_000),
  };
  const server = createServer((request, response) => { response.end(answers[request.url ?? ""]); }).listen(0, "127.0.0.1");
  t.after(() => { server.closeAllConnections(); server.close(); });
  await once(server, "listening");
  const address = server.address();
  assert.ok(typeof address === "object" && address !== null);
  const child = spawn(process.execPath, ["--input-type=module", "-e", `
    const { whyNotServing } = await import(${JSON.stringify(new URL("../src/service.ts", import.meta.url).href)});
    const why = await whyNotServing("http://127.0.0.1:${address.port}/", "one");
    // What would keep the process from ending now.
    setImmediate(() => console.log(why, process.getActiveResourcesInfo().filter((name) => name.startsWith("TCP")).length));`], { stdio: ["ignore", "pipe", "inherit"] });
  assert.equal((await text(child.stdout)).trim(), "undefined 0");
});
