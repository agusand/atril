import { test, type TestContext } from "node:test";

/** Much more than the slowest one takes in a busy computer, and much less than what an update waits for all of them. */
const LIMIT_MS = 5 * 60_000;

/** A test with a limit, so that one that waits for ever says its name, cleans what it opened and lets the rest go on. */
export function it(name: string, work: (t: TestContext) => void | Promise<void>): void {
  void test(name, { timeout: LIMIT_MS }, work);
}
