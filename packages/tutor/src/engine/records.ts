import { REACH_MARK, REFUSAL, REPORT_TOOL } from "./locks.ts";

/**
 * The only place that knows the shape of Gentle Shell's RPC records. The model writes part of them, so they can have any shape:
 * each one is checked here, once, and nothing but these types leaves this file.
 */

/** The commands we allow ourselves. The protocol also has `bash`, which must never be reachable. */
export type EngineCommand =
  | { readonly type: "get_state" }
  | { readonly type: "new_session" }
  | { readonly type: "abort" }
  | { readonly type: "set_model"; readonly provider: string; readonly modelId: string }
  | { readonly type: "set_thinking_level"; readonly level: "high" }
  | { readonly type: "prompt"; readonly message: string };

export interface ToolCall {
  /** Undefined when the record does not say it. */
  readonly id: string | undefined;
  /** Undefined when the record does not say it, and then it is not ours. */
  readonly tool: string | undefined;
}

export interface ToolStart extends ToolCall {
  readonly kind: "tool-start";
  /** What our tool was asked to record. Undefined when it is another tool, or does not say what. */
  readonly request: string | undefined;
}

export interface ToolEnd extends ToolCall {
  readonly kind: "tool-end";
  /** Our extension refused it, so it did nothing. An error of the tool itself is not this: it ran. */
  readonly isRefused: boolean;
}

export type EngineEvent =
  | { readonly kind: "text"; readonly text: string }
  | ToolStart
  | ToolEnd
  | { readonly kind: "message-end"; readonly model: string; readonly stopReason: string; readonly error: string | undefined }
  /** What our extension says that the engine has. */
  | { readonly kind: "reach"; readonly reach: string }
  | { readonly kind: "settled" };

export interface EngineState {
  /** With its provider: `provider/model`. */
  readonly model: string;
  readonly thinking: string;
}

export interface EngineResponse {
  readonly kind: "response";
  /** Undefined when the engine could not parse the command. */
  readonly id: string | undefined;
  /** The state, only in the answer to `get_state`. */
  readonly outcome: { readonly ok: true; readonly state: EngineState | undefined } | { readonly ok: false; readonly error: string };
}

/** The end of a message can quote a whole question. */
const LONGEST_REASON = 2_000;

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function textOrNothing(value: unknown): string | undefined {
  return typeof value === "string" ? value : undefined;
}

/** Fails without quoting it: it can hold what the person wrote. */
function textOf(value: unknown, name: string): string {
  if (typeof value !== "string") throw new TypeError(`${name} is not a text`);
  return value;
}

function recordOf(value: unknown, name: string): Record<string, unknown> {
  if (!isRecord(value)) throw new TypeError(`${name} is not a record`);
  return value;
}

/** Undefined for records the tutor has no use for. Throws when the line is not a record, or not what it says to be. */
export function decodeRecord(line: string): EngineEvent | EngineResponse | undefined {
  const record = recordOf(JSON.parse(line), "the line");
  switch (record["type"]) {
    case "response":
      return decodeResponse(record);
    case "message_update":
      return decodeUpdate(recordOf(record["assistantMessageEvent"], "the update"));
    case "message_end":
      return decodeMessageEnd(recordOf(record["message"], "the message"));
    case "tool_execution_start":
      return { kind: "tool-start", ...toolCall(record), request: requestIn(record) };
    case "tool_execution_end":
      return { kind: "tool-end", ...toolCall(record), isRefused: isOurRefusal(record) };
    case "extension_ui_request":
      return decodeNotice(record);
    case "agent_settled":
      return { kind: "settled" };
    default:
      return undefined;
  }
}

function decodeResponse({ id, success, data, error }: Record<string, unknown>): EngineResponse {
  const outcome = success === true
    ? { ok: true as const, state: decodeState(data) }
    : { ok: false as const, error: textOrNothing(error)?.slice(0, LONGEST_REASON) ?? "it did not say why" };
  return { kind: "response", id: textOrNothing(id), outcome };
}

function decodeState(data: unknown): EngineState | undefined {
  if (!isRecord(data)) return undefined;
  const { model, thinkingLevel } = data;
  if (!isRecord(model)) return undefined;
  const { provider, id } = model;
  if (typeof provider !== "string" || typeof id !== "string" || typeof thinkingLevel !== "string") return undefined;
  return { model: `${provider}/${id}`, thinking: thinkingLevel };
}

function decodeUpdate({ type, delta }: Record<string, unknown>): EngineEvent | undefined {
  if (type !== "text_delta") return undefined;
  const text = textOf(delta, "the piece of text");
  return text === "" ? undefined : { kind: "text", text };
}

function decodeMessageEnd({ role, provider, model, stopReason, errorMessage }: Record<string, unknown>): EngineEvent | undefined {
  if (role !== "assistant") return undefined;
  return {
    kind: "message-end",
    model: `${textOf(provider, "the provider")}/${textOf(model, "the model")}`,
    stopReason: textOf(stopReason, "the reason to stop"),
    error: errorMessage === undefined ? undefined : textOf(errorMessage, "the error").slice(0, LONGEST_REASON),
  };
}

function toolCall({ toolCallId, toolName }: Record<string, unknown>): ToolCall {
  return { id: textOrNothing(toolCallId), tool: textOrNothing(toolName) };
}

function requestIn({ toolName, args }: Record<string, unknown>): string | undefined {
  if (toolName !== REPORT_TOOL || !isRecord(args)) return undefined;
  return textOrNothing(args["pedido"])?.trim() || undefined;
}

function isOurRefusal({ isError, result }: Record<string, unknown>): boolean {
  if (isError !== true || !isRecord(result) || !Array.isArray(result["content"])) return false;
  const [said, ...others]: readonly unknown[] = result["content"];
  return others.length === 0 && isRecord(said) && said["type"] === "text" && said["text"] === REFUSAL;
}

/** Any extension can notify something. Only ours puts the mark. */
function decodeNotice({ method, message }: Record<string, unknown>): EngineEvent | undefined {
  if (method !== "notify" || typeof message !== "string" || !message.startsWith(REACH_MARK)) return undefined;
  return { kind: "reach", reach: message.slice(REACH_MARK.length) };
}
