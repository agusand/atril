import assert from "node:assert/strict";
import { it } from "node:test";
import { Shelf, stampOf } from "../src/saving/shelf.ts";
import { browser } from "./study-service.ts";

const settled = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 100));

it("a value from before there were times is older than any other, also if it begins with digits", () => {
  assert.deepEqual(["12345678-abcd", "{}", "1798000000000 {}", "1798000000001-"].map(stampOf), [0, 0, 1_798_000_000_000, 1_798_000_000_001]);
});

it("the newest of the two places is right, whichever it is, also about what was taken away", async () => {
  const kept = browser();
  const shelf = new Shelf(kept.paper, kept.vault);
  shelf.set("atril/a", "1");
  shelf.set("atril/b", "1");
  await settled();
  kept.flush();
  shelf.set("atril/a", "2");
  shelf.remove("atril/b");
  await settled();
  kept.crash();
  const after = new Shelf(kept.paper, kept.vault);
  assert.deepEqual([after.get("atril/a"), after.get("atril/b")], ["1", "1"]);
  await after.recover();
  assert.deepEqual([after.get("atril/a"), after.get("atril/b")], ["2", null]);
  kept.isVaultSlow = true;
  after.set("atril/a", "3");
  const last = new Shelf(kept.paper, kept.vault);
  await last.recover();
  assert.equal(last.get("atril/a"), "3");
});

it("does not keep on the paper the marks of what was taken away long ago, and the vault still knows", async () => {
  const kept = browser();
  let now = 1_000_000_000_000;
  const shelf = new Shelf(kept.paper, kept.vault, { now: () => now });
  for (let i = 0; i < 5; i++) {
    shelf.set(`atril/change/${i}`, "x");
    shelf.remove(`atril/change/${i}`);
  }
  await settled();
  shelf.sweep();
  assert.deepEqual([kept.paper.keys().length, shelf.wasRemoved("atril/change/1")], [5, true]);
  now += 60 * 60 * 1000;
  shelf.sweep();
  assert.equal(kept.paper.keys().length, 0);
  // A crash brings back what the paper had before.
  kept.paper.set("atril/change/1", `${now - 2 * 60 * 60 * 1000} x`);
  const after = new Shelf(kept.paper, kept.vault, { now: () => now });
  await after.recover();
  assert.deepEqual([after.keys("atril/change/"), kept.paper.keys()], [[], []]);
});
