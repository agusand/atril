import assert from "node:assert/strict";
import { it } from "node:test";
import { Contents } from "../src/study/contents.ts";

const text = (value: string) => ({ default: value });

it("each thing is loaded when it is asked for, and once", async () => {
  const asked: string[] = [];
  const contents = new Contents({ a: () => { asked.push("a"); return Promise.resolve(text("A")); }, b: () => { asked.push("b"); return Promise.resolve(text("B")); } });
  assert.deepEqual(asked, []);
  const first = contents.of("a");
  assert.equal(await first, "A");
  // The same promise: a screen that is waiting for it asks again each time that it is drawn.
  assert.equal(contents.of("a"), first);
  assert.deepEqual(asked, ["a"]);
});

it("one that does not arrive says so, and is asked for again only when the person wants", async () => {
  let isCut = true;
  let tries = 0;
  const contents = new Contents({ a: () => { tries++; return isCut ? Promise.reject(new TypeError("Failed to fetch")) : Promise.resolve(text("A")); } });
  assert.equal(await contents.of("a"), null);
  assert.equal(await contents.of("a"), null);
  assert.equal(tries, 1);
  isCut = false;
  contents.forget("a");
  assert.equal(await contents.of("a"), "A");
  assert.equal(await contents.of("nobody"), null);
});
