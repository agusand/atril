import assert from "node:assert/strict";
import { it } from "node:test";
import { readContent } from "../build/read-content.ts";

/** Files that change by themselves: each time that something looks at them, they are the next ones. */
const files = (...versions: readonly string[]) => {
  let looks = 0;
  const look = (): Promise<string> => Promise.resolve(versions[Math.min(looks++, versions.length - 1)] ?? "");
  return { fingerprint: look, load: look };
};

it("the fingerprint is that of what was read, also when a file changes in between", async () => {
  assert.deepEqual(await readContent(files("a")), { content: "a", contentFingerprint: "a" });
  assert.deepEqual(await readContent(files("a", "b")), { content: "b", contentFingerprint: "b" });
});

it("without a moment of calm nobody knows which content it is, so it is not said", async () => {
  const { contentFingerprint } = await readContent(files(...Array.from({ length: 50 }, (_, i) => String(i))));
  assert.equal(contentFingerprint, null);
});
