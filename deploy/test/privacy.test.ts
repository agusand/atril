import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer } from "node:http";
import { setTimeout } from "node:timers/promises";
import { isPublic } from "../src/github/privacy.ts";
import { it } from "./it.ts";

it("asks again well after a push so long that the server closed the connection of the first question", async (t) => {
  const server = createServer((_request, response) => { response.writeHead(404).end("{}"); }).listen(0, "127.0.0.1");
  t.after(() => { server.closeAllConnections(); server.close(); });
  await once(server, "listening");
  const address = server.address();
  assert.ok(typeof address === "object" && address !== null);
  const api = `http://127.0.0.1:${address.port}/`;
  assert.equal(await isPublic({ api }), false);
  // Both sides begin to count what is idle.
  await setTimeout(200);
  // Git runs without letting anything else run, as here. The server closes what is idle for more than 5 seconds.
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 6200);
  assert.equal(await isPublic({ api }), false);
});
