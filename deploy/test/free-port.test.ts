import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer, Server } from "node:net";
import { describe } from "node:test";
import { checkPortIsFree, freePort } from "../src/free-port.ts";
import { Problem } from "../src/home.ts";
import { it } from "./it.ts";

describe("a port that cannot be used", () => {
  it("is of another program, which can be closed", async (t) => {
    const other = createServer();
    t.after(() => { other.close(); });
    const port = await freePort();
    await once(other.listen(port, "127.0.0.1"), "listening");
    await assert.rejects(checkPortIsFree(port), new Problem(`El puerto ${port} lo está usando otro programa. Cerralo y probá de nuevo.`));
  });

  for (const [what, code, expected] of [
    ["is kept by Windows, so another one has to be chosen", "EACCES", new Problem("Windows no deja usar el puerto 4300. Elegí otro con: configurar --puerto <número>")],
    ["fails for another reason, which is not hidden", "EIO", { code: "EIO" }],
  ] as const) {
    it(what, async (t) => {
      t.mock.method(Server.prototype, "listen", function (this: Server) {
        process.nextTick(() => this.emit("error", Object.assign(new Error(`listen ${code}: 127.0.0.1:4300`), { code, syscall: "listen" })));
        return this;
      });
      await assert.rejects(checkPortIsFree(4300), expected);
    });
  }
});
