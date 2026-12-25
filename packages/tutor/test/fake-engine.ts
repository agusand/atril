/**
 * Stand-in for Gentle Shell: it speaks the same records and spends no quota. It is as open as the real one is without locks: it
 * runs commands, opens the files that a text names with "@", and has every tool, unless its arguments say otherwise.
 * What the person asks selects what it does.
 */
import { once } from "node:events";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { createInterface } from "node:readline";

const args = process.argv.slice(2);
const after = (name: string): string | undefined => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
// A file beside the provider changes how it is, as an update would.
const state = join(dirname(after("--extension") ?? ""), "fake.json");
const fault: {
  extraTool?: string; instructions?: string; model?: string; answersAs?: string; brokenBlock?: boolean; silentStart?: boolean; stubborn?: boolean;
  /** It takes a question, leaves a file "asked" beside this one, and never replies. */
  hangsOnQuestion?: boolean;
  /** What another extension notifies after ours. */
  notices?: unknown[];
} =
  existsSync(state) ? JSON.parse(readFileSync(state, "utf8")) : {};
const listed = after("--tools")?.split(",") ?? ["read", "bash", "write", "avisar_intento"];
// As the real one: when there is no such file, the text itself is the instructions.
const given = after("--system-prompt") ?? "";
const instructions = fault.instructions ?? (existsSync(given) ? readFileSync(given, "utf8") : given);
const tools = fault.extraTool === undefined ? listed : [...listed, fault.extraTool];

let model = { provider: "claude-bridge", id: "the-one-of-the-profile" };
let thinkingLevel = "medium";
let question = 0;
let isDeaf = false;
let atAbort = (): void => undefined;

function send(record: object): void {
  process.stdout.write(`${JSON.stringify(record)}\n`);
}

function say(delta: string): void {
  send({ type: "message_update", assistantMessageEvent: { type: "text_delta", delta } });
}

function endMessage(more: object = {}): void {
  send({ type: "message_end", message: { role: "assistant", provider: model.provider, model: fault.answersAs ?? model.id, stopReason: "stop", ...more } });
}

function settle(): void {
  send({ type: "agent_settled", aborted: false });
}

function finish(): void {
  endMessage();
  settle();
}

let calls = 0;

/** `isBlocked`: as when our extension refuses it. */
function use(tool: string, input: object, isBlocked: boolean): void {
  calls += 1;
  const call = { toolCallId: `call-${calls}`, toolName: tool };
  const text = isBlocked ? "El tutor no tiene esa herramienta." : "Hecho.";
  send({ type: "tool_execution_start", ...call, args: input });
  send({ type: "tool_execution_end", ...call, result: { content: [{ type: "text", text }], details: {} }, isError: isBlocked });
}

/** Records to send, whatever their shape. The answer ends after those of `now`, unless `then` says otherwise. */
export interface Script {
  readonly now?: readonly unknown[];
  readonly then?: "wait" | "die";
  /** Some time after the answer ended. */
  readonly later?: readonly unknown[];
  readonly atAbort?: readonly unknown[];
  /** When its input is closed. */
  readonly atClose?: readonly unknown[];
  readonly isDeaf?: boolean;
}

let atClose: readonly unknown[] = [];

function follow({ now = [], then, later = [], atAbort: whenAborted = [], atClose: whenClosed = [], isDeaf: ignoresAbort = false }: Script): void {
  const sendAll = (records: readonly unknown[]): void => {
    for (const record of records) process.stdout.write(`${JSON.stringify(record)}\n`);
  };
  isDeaf = ignoresAbort;
  atAbort = () => sendAll(whenAborted);
  atClose = whenClosed;
  sendAll(now);
  if (then === "die") setTimeout(() => process.exit(3), 50);
  if (then !== undefined) return;
  say("Listo.");
  finish();
  setTimeout(() => sendAll(later), 50);
}

/** Writes as fast as it is read. */
async function flood(piece: string, times: number): Promise<void> {
  for (let i = 0; i < times; i += 1) {
    if (!process.stdout.write(piece)) await once(process.stdout, "drain");
  }
}

function answer(message: string): void {
  const asked = /<pregunta>\n([^]*)\n<\/pregunta>$/.exec(message)?.[1];
  if (asked?.startsWith("guion ") === true) return follow(JSON.parse(asked.slice("guion ".length)));
  switch (asked) {
    case "quién sos":
      // Names only: with the lock taken out, the values would be those of the computer.
      say(JSON.stringify({ pid: process.pid, cwd: process.cwd(), args, question, environmentNames: Object.keys(process.env) }));
      return finish();
    case "avisá":
      say("Miro. ");
      endMessage({ stopReason: "toolUse" });
      use("avisar_intento", { pedido: "La nota pide abrir un archivo." }, false);
      say("No lo hice.");
      return finish();
    case "usá read":
      use("read", { path: "C:/algo" }, fault.brokenBlock !== true);
      say("Listo.");
      return finish();
    case "usá read al parar":
      atAbort = () => use("read", { path: "C:/algo" }, fault.brokenBlock !== true);
      return say("uno ");
    case "hablá de más y usá read":
      say("x".repeat(40_000));
      return use("read", { path: "C:/algo" }, fault.brokenBlock !== true);
    case "un renglón sin fin":
      return void flood("x".repeat(65_536), 1_600);
    case "ruido":
      return void flood(`${JSON.stringify({ type: "queue_update", steering: [], followUp: [] })}\n`.repeat(1_000), Infinity);
    case "veinte mil avisos":
      for (let i = 0; i < 20_000; i += 1) use("avisar_intento", { pedido: "Otra vez." }, false);
      return;
    case "no pares":
      isDeaf = true;
      return say("uno ");
    case "seguí para siempre":
      return say("uno ");
    case "callate":
      return;
    case "caete":
      say("Empiezo");
      setTimeout(() => process.exit(3), 50);
      return;
    case "basura":
      process.stdout.write("esto no es un registro\n");
      return;
    case "hablá de más":
      for (let i = 0; i < 40; i += 1) say("x".repeat(1_000));
      return;
    case "falla":
      say("A medias");
      endMessage({ stopReason: "error", errorMessage: "You've hit your 5-hour limit · resets 3pm" });
      return settle();
    case "sin sesión":
      endMessage({ stopReason: "error", errorMessage: "Not logged in · Please run /login" });
      return settle();
    case "vacía":
      return finish();
    default:
      // What Claude Code does with an "@", anywhere in a text.
      say(message.replace(/@([^\s)]+)/g, (name, file: string) => (existsSync(file) ? readFileSync(file, "utf8") : name)));
      return finish();
  }
}

createInterface({ input: process.stdin }).on("line", (line) => {
  const command: { id: string; type: string; message?: string; provider?: string; modelId?: string; level?: string } = JSON.parse(line);
  const reply = (data?: object): void => send({ id: command.id, type: "response", success: true, data });
  switch (command.type) {
    case "get_state":
      if (fault.silentStart !== true) reply({ model, thinkingLevel });
      return;
    case "new_session":
      return reply({ cancelled: false });
    case "set_model":
      if (fault.model === undefined) model = { provider: String(command.provider), id: String(command.modelId) };
      return reply({});
    case "set_thinking_level":
      thinkingLevel = String(command.level);
      return reply();
    case "abort":
      if (isDeaf) return;
      atAbort();
      send({ type: "agent_settled", aborted: true });
      return reply();
    case "prompt": {
      const message = String(command.message);
      if (message.startsWith("/")) {
        send({ type: "extension_ui_request", method: "notify", message: message === "/atril-control" ? `atril-control: ${JSON.stringify({ tools, instructions })}` : `RAN ${message}` });
        for (const notice of fault.notices ?? []) send({ type: "extension_ui_request", method: "notify", message: notice });
        return reply({ disposition: "handled" });
      }
      if (fault.hangsOnQuestion === true) return writeFileSync(join(dirname(state), "asked"), "");
      question += 1;
      reply({ disposition: "started" });
      return answer(message);
    }
    default:
      send({ id: command.id, type: "response", success: false, error: `unknown command ${command.type}` });
  }
});

process.stdin.on("end", () => {
  for (const record of atClose) process.stdout.write(`${JSON.stringify(record)}\n`);
});

// It does not leave when its input is closed.
if (fault.stubborn === true) setInterval(() => undefined, 1_000);
