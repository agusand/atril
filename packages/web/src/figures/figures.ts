import { DURATION, type Experiment, type System } from "./action/action.ts";

/** A figure that exists, with where it starts. `onlyThisForce` leaves the choice of the force out. */
export type FigureRequest = { name: "action"; start: Experiment; onlyThisForce: boolean };

type Values = Readonly<Record<string, string | number | boolean>>;

const readers: Readonly<Record<string, (values: Values) => FigureRequest>> = { action: readAction };

/** Reads what the content asks for. Throws when the figure exists and the values do not fit it. */
export function readFigure(name: string, values: Values): FigureRequest | "unknown" {
  const reader = Object.hasOwn(readers, name) ? readers[name] : undefined;
  return reader === undefined ? "unknown" : reader(values);
}

function readAction({ system = "free", duration = 1.6, onlyThisForce = false, ...others }: Values): FigureRequest {
  const [extra] = Object.keys(others);
  if (extra !== undefined) throw new Error(`there is no value "${extra}". It takes system, duration and onlyThisForce.`);
  if (!isSystem(system)) throw new Error('"system" must be free or oscillator.');
  if (typeof duration !== "number" || duration < DURATION.shortest || duration > DURATION.longest) {
    throw new Error(`"duration" must be a number from ${DURATION.shortest} to ${DURATION.longest}, in seconds.`);
  }
  if (typeof onlyThisForce !== "boolean") throw new Error('"onlyThisForce" must be true or false.');
  return { name: "action", start: { system, duration, bends: [0, 0] }, onlyThisForce };
}

function isSystem(value: unknown): value is System {
  return value === "free" || value === "oscillator";
}
