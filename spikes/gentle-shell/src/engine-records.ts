/**
 * The only place that knows the shape of Gentle Shell's RPC records. Everything the engine sends
 * is `unknown` until it passes through here; the rest of the code sees only these types.
 */

/** The commands we allow ourselves. The protocol also has `bash`, which must never be reachable. */
export type EngineCommand =
  | { readonly type: "get_state" }
  | { readonly type: "get_commands" }
  | { readonly type: "abort" }
  | { readonly type: "set_model"; readonly provider: string; readonly modelId: string }
  | { readonly type: "set_thinking_level"; readonly level: "off" | "low" | "medium" | "high" }
  | { readonly type: "prompt"; readonly message: string; readonly images?: readonly EngineImage[] };

export interface EngineImage {
  readonly type: "image";
  readonly data: string;
  readonly mimeType: string;
}

export type EngineEvent =
  | { readonly kind: "text-delta"; readonly delta: string }
  | { readonly kind: "tool-start"; readonly toolName: string }
  | { readonly kind: "assistant-message"; readonly text: string; readonly stopReason: string; readonly error?: string }
  | { readonly kind: "notification"; readonly message: string }
  | { readonly kind: "settled"; readonly aborted: boolean };

export interface EngineResponse {
  readonly kind: "response";
  /** Absent when the engine could not parse the command. */
  readonly id?: string;
  readonly outcome: { readonly ok: true; readonly data: unknown } | { readonly ok: false; readonly error: string };
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Returns undefined for records the tutor has no use for. Throws when the line is not a record. */
export function decodeRecord(line: string): EngineEvent | EngineResponse | undefined {
  const record: unknown = JSON.parse(line);
  if (!isRecord(record)) throw new TypeError("the record is not an object");
  switch (record["type"]) {
    case "response":
      return decodeResponse(record);
    case "message_update": {
      const update = record["assistantMessageEvent"];
      if (!isRecord(update) || update["type"] !== "text_delta" || typeof update["delta"] !== "string") return undefined;
      return { kind: "text-delta", delta: update["delta"] };
    }
    case "message_end":
      return decodeAssistantMessage(record["message"]);
    case "tool_execution_start":
      return { kind: "tool-start", toolName: String(record["toolName"]) };
    case "extension_ui_request":
      return record["method"] === "notify" ? { kind: "notification", message: String(record["message"]) } : undefined;
    case "agent_settled":
      return { kind: "settled", aborted: record["aborted"] === true };
    default:
      return undefined;
  }
}

function decodeResponse(record: Record<string, unknown>): EngineResponse {
  const outcome =
    record["success"] === true
      ? { ok: true as const, data: record["data"] }
      : { ok: false as const, error: String(record["error"]) };
  return typeof record["id"] === "string" ? { kind: "response", id: record["id"], outcome } : { kind: "response", outcome };
}

function decodeAssistantMessage(message: unknown): EngineEvent | undefined {
  if (!isRecord(message) || message["role"] !== "assistant" || !Array.isArray(message["content"])) return undefined;
  const blocks: readonly unknown[] = message["content"];
  const text = blocks.map((block) => (isRecord(block) && typeof block["text"] === "string" ? block["text"] : "")).join("");
  const base = { kind: "assistant-message" as const, text, stopReason: String(message["stopReason"]) };
  return typeof message["errorMessage"] === "string" ? { ...base, error: message["errorMessage"] } : base;
}
