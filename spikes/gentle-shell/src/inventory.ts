import { isRecord } from "./engine-records.ts";

export interface Inventory {
  /** Tools whose definitions are sent to the model. */
  readonly declaredTools: readonly string[];
  /** Every tool some extension registered, declared or not. */
  readonly registeredTools: readonly string[];
  readonly commands: readonly string[];
  readonly contextFiles: readonly string[];
  readonly skills: readonly string[];
  readonly promptStart: string;
}

export function parseInventory(message: string): Inventory {
  const value: unknown = JSON.parse(message);
  if (!isRecord(value)) throw new TypeError("the inventory is not an object");
  return {
    declaredTools: strings(value["declaredTools"]),
    registeredTools: strings(value["registeredTools"]),
    commands: strings(value["commands"]),
    contextFiles: strings(value["contextFiles"]),
    skills: strings(value["skills"]),
    promptStart: String(value["promptStart"]),
  };
}

function strings(value: unknown): readonly string[] {
  if (!Array.isArray(value)) throw new TypeError("expected a list in the inventory");
  return value.map(String);
}
