/** Shared by the service and by the extension that the engine loads. */

/** The only tool that the model has. It does nothing: calling it is what leaves a record. */
export const REPORT_TOOL = "avisar_intento";

/** Why any other tool did nothing. An end with exactly this is the only one that says that a tool did not run. */
export const REFUSAL = "El tutor no tiene esa herramienta.";

/** Asks the engine which tools and which instructions it really has, without the model. The answer is a notice: `REACH_MARK` and an `EngineReach` in JSON. */
export const REACH_COMMAND = "atril-control";

export const REACH_MARK = "atril-control: ";

export interface EngineReach {
  readonly tools: readonly string[];
  readonly instructions: string;
}
