import { stepsOf } from "../study/route.ts";
import { keyOf } from "../study/studies.ts";
import type { Notebook, Program } from "../study/study-session.ts";
import type { Records } from "./records.ts";
import { isRecord, PREFIX, readFrom, type Shelf } from "./shelf.ts";
import { subjectOfReference, type OnThisDesk } from "./translate.ts";

const DEVICE = `${PREFIX}device`;
const LASTS = `${PREFIX}last`;
export const deskKey = (subject: Notebook): string => `${PREFIX}desk/${keyOf(subject)}`;

/** The last activity of each program. */
export type Lasts = Readonly<Record<string, string>>;

/** What this browser remembers of the screen and of itself. It is not sent, and it knows nothing of what waits. */
export class DeskMemory {
  readonly #shelf: Shelf;
  readonly #programs: readonly Program[];
  /** The same of each step in this page, in case somebody deletes it from the browser. */
  readonly #desks = new Map<string, OnThisDesk>();

  constructor(shelf: Shelf, programs: readonly Program[]) {
    this.#shelf = shelf;
    this.#programs = programs;
  }

  of(subject: Notebook): OnThisDesk | null {
    return readFrom(this.#shelf, deskKey(subject), isDesk) ?? this.#desks.get(keyOf(subject)) ?? null;
  }

  keep(subject: Notebook, desk: OnThisDesk): void {
    this.#desks.set(keyOf(subject), desk);
    this.#shelf.set(deskKey(subject), JSON.stringify(desk));
  }

  /** The program of an activity, if it is of one. */
  programOf(activity: string): string | null {
    return this.#programs.find((program) => stepsOf([program]).some((step) => step.activity === activity))?.id ?? null;
  }

  /** Remembers which activity was open last in a program. */
  visit(program: string, visit: Visit): void {
    this.#shelf.set(LASTS, JSON.stringify({ ...this.#visits(), [program]: visit }));
  }

  /** In each program, the last activity that was open here, or the last one where something was done anywhere. */
  lasts({ details, texts }: Records): Lasts {
    const visits = this.#visits();
    const done = [...details, ...texts].sort((a, b) => b.at - a.at);
    return Object.fromEntries(this.#programs.flatMap((program) => {
      const { id } = program;
      const steps = stepsOf([program]);
      const newest = done.flatMap(({ reference, at }): Visit[] => {
        const step = subjectOfReference(steps, reference);
        return step === undefined ? [] : [{ activity: step.activity, at }];
      })[0];
      const last = [visits[id], newest].filter((visit) => visit !== undefined).sort((a, b) => b.at - a.at)[0];
      return last === undefined ? [] : [[id, last.activity]];
    }));
  }

  /** The name of this device in the study. One that is damaged is changed. */
  deviceId(): string {
    const kept = this.#shelf.get(DEVICE);
    if (kept !== null && IS_UUID.test(kept)) return kept;
    const id = crypto.randomUUID();
    this.#shelf.set(DEVICE, id);
    return id;
  }

  /** Whether the name of this device was damaged. From then on it has another one. */
  healDevice(): boolean {
    const kept = this.#shelf.get(DEVICE);
    return kept !== null && kept !== this.deviceId();
  }

  #visits(): Record<string, Visit> {
    const kept = readFrom(this.#shelf, LASTS, isRecord) ?? {};
    return Object.fromEntries(Object.entries(kept).flatMap(([program, visit]) => (isVisit(visit) ? [[program, visit]] : [])));
  }
}

const IS_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

interface Visit { activity: string; at: number }

function isVisit(value: unknown): value is Visit {
  return isRecord(value) && typeof value["activity"] === "string" && typeof value["at"] === "number";
}

export function isDesk(value: unknown): value is OnThisDesk {
  return isRecord(value) && typeof value["round"] === "number" && isRecord(value["figures"]) && isRecord(value["chosen"]) && ["drafts", "opened"].every((name) => Array.isArray(value[name]));
}
