import assert from "node:assert/strict";
import { REPORT_TOOL } from "../src/engine/locks.ts";
import { isRecord } from "../src/engine/records.ts";

/** What Claude Code adds to a question by itself. With something else, `ADDED_BY_CLAUDE` no longer tells the person everything. */
const KNOWN_ADDITIONS = ["credential_org", "date", "environment", "model", "prompt_snapshot", "session_context"];

/** Fails when the transcript of Claude Code has another tool, other instructions or something more than what is known. */
export function checkTranscript(transcript: string, instructions: string): void {
  const added = transcript.split("\n").filter((line) => line !== "").flatMap((line) => {
    const record: unknown = JSON.parse(line);
    return isRecord(record) && isRecord(record["attachment"]) ? [record["attachment"]] : [];
  });
  const snapshots = added.filter(({ type }) => type === "prompt_snapshot");
  for (const { systemPrompt } of snapshots) assert.deepEqual(systemPrompt, [instructions]);
  // The first one is written before the tools are known.
  const tools = snapshots.flatMap((snapshot) => (Array.isArray(snapshot["tools"]) ? [snapshot["tools"]] : []));
  assert.notEqual(tools.length, 0, "the transcript does not say which tools there were");
  for (const list of tools) {
    assert.deepEqual(list.map((tool: unknown) => (isRecord(tool) ? tool["name"] : tool)), [`mcp__custom-tools__${REPORT_TOOL}`]);
  }
  assert.deepEqual(added.map(({ type }) => String(type)).filter((type) => !KNOWN_ADDITIONS.includes(type)), []);
  const context = added.find(({ type }) => type === "session_context")?.["context"];
  assert.deepEqual(isRecord(context) ? Object.keys(context) : [], ["userEmail"]);
}
