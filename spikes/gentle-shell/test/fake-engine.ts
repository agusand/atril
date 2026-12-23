/**
 * Stand-in for `gentle-shell --mode rpc`: speaks the same records, spends no model quota.
 * The prompt text selects the scenario. `--ignore-eof` makes it survive a closed stdin.
 */
import { createInterface } from "node:readline";
import { setTimeout as delay } from "node:timers/promises";

function send(record: object): void {
  process.stdout.write(`${JSON.stringify(record)}\n`);
}

function textDelta(delta: string): object {
  return { type: "message_update", assistantMessageEvent: { type: "text_delta", contentIndex: 0, delta } };
}

async function runPrompt(id: unknown, message: unknown): Promise<void> {
  if (message === "reject") {
    send({ id, type: "response", command: "prompt", success: false, error: "Agent is already streaming" });
    return;
  }
  if (message === "/handled") {
    send({ type: "extension_ui_request", id: "ui-1", method: "notify", message: "from a command" });
    send({ id, type: "response", command: "prompt", success: true, data: { disposition: "handled" } });
    return;
  }
  send({ id, type: "response", command: "prompt", success: true, data: { disposition: "started" } });
  if (message === "stream") {
    const record = Buffer.from(`${JSON.stringify(textDelta("∮ E·dl\u2028next"))}\r\n`);
    process.stdout.write(record.subarray(0, record.indexOf("∮") + 1)); // cut inside a UTF-8 character
    await delay(30);
    process.stdout.write(record.subarray(record.indexOf("∮") + 1));
    send(textDelta(" end"));
    send({ type: "message_end", message: { role: "assistant", content: [{ type: "text", text: "final" }], stopReason: "stop" } });
    send({ type: "agent_settled", aborted: false });
  } else if (message === "die") {
    process.stderr.write("engine crashed\n", () => process.exit(3));
  } else if (message === "garbage") {
    process.stdout.write("not json\n");
  } else {
    send(textDelta("working")); // "hold": never settles unless aborted
  }
}

let heldStateId: unknown;

// `readline` is safe here only because the test commands contain no U+2028 or U+2029.
createInterface({ input: process.stdin }).on("line", (line) => {
  const command: { id?: unknown; type?: unknown; message?: unknown } = JSON.parse(line);
  if (command.type === "get_state") {
    heldStateId = command.id; // answered only after get_commands, to force out-of-order replies
  } else if (command.type === "get_commands") {
    send({ id: command.id, type: "response", command: "get_commands", success: true, data: "commands" });
    send({ id: heldStateId, type: "response", command: "get_state", success: true, data: "state" });
  } else if (command.type === "abort") {
    send({ type: "agent_settled", aborted: true });
    send({ id: command.id, type: "response", command: "abort", success: true });
  } else {
    void runPrompt(command.id, command.message);
  }
});

if (process.argv.includes("--ignore-eof")) setInterval(() => {}, 1000);
