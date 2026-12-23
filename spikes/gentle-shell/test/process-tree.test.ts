import assert from "node:assert/strict";
import { test } from "node:test";
import { descendantsOf } from "../src/process-tree.ts";

test("descendants include grandchildren", () => {
  const processes = [
    { pid: 1, parentPid: 0, startedAtMs: 100 },
    { pid: 3, parentPid: 2, startedAtMs: 300 },
    { pid: 2, parentPid: 1, startedAtMs: 200 },
  ];
  assert.deepEqual(descendantsOf(1, processes), [2, 3]);
});

test("a process older than its supposed parent is a stranger: Windows reused its dead parent's id", () => {
  const processes = [
    { pid: 1, parentPid: 0, startedAtMs: 500 },
    { pid: 2, parentPid: 1, startedAtMs: 100 },
  ];
  assert.deepEqual(descendantsOf(1, processes), []);
});
