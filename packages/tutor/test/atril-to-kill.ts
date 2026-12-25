/** Uses the tutor with an engine that does not leave by itself, says the number of its process, and waits to be killed. */
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { conversationsInMemory, Tutor } from "../src/index.ts";

/** Made by the test, with what is wrong with the engine already in it. */
const folder = process.argv[2] ?? "";
const tutor = new Tutor({
  folder: join(folder, "engine"),
  conversations: conversationsInMemory(),
  engine: { launcher: fileURLToPath(new URL("fake-launcher.ts", import.meta.url)), provider: join(folder, "installed", "provider") },
});
const { text } = await tutor.ask({ conversation: "c", about: "program:p", text: "quién sos", context: { programme: "P" } });
console.log(JSON.parse(text).pid);
setInterval(() => undefined, 1_000);
