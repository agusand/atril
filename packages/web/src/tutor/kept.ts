import { isRecord, PREFIX, readFrom, type Shelf } from "../saving/shelf.ts";
import type { Outgoing } from "./live.ts";

/** What the tutor keeps in the browser. It says nothing of the study, so the other tabs need not look at it. */
export const TUTOR = `${PREFIX}tutor/`;
const [TOLD, ASKED] = [`${TUTOR}told`, `${TUTOR}asked/`];
/** Raise it when the notice says that more goes out than before: whoever was told less is told again. Better words for the same do not need it. */
const NOTICE = 3;
/** The name with which a tab has a question. */
export const nameOfAsked = (id: string): string => ASKED + id;

/** The questions of which nobody knows yet if they arrived, so that they are not lost with the page, and what the person was told. */
export class Kept {
  readonly #shelf: Shelf;

  constructor(shelf: Shelf) {
    this.#shelf = shelf;
  }

  /** Whether the person asked once, knowing what goes out of the computer. */
  get isTold(): boolean {
    return this.#shelf.get(TOLD) === String(NOTICE);
  }

  tell(): void {
    if (!this.isTold) this.#shelf.set(TOLD, String(NOTICE));
  }

  /** The questions that were going out. */
  asked(): Outgoing[] {
    return this.#shelf.keys(ASKED).flatMap((key) => readFrom(this.#shelf, key, isOutgoing) ?? []);
  }

  goes(asked: Outgoing): void {
    this.#shelf.set(nameOfAsked(asked.id), JSON.stringify(asked));
  }

  /** It arrived, or the person has it back in the field. */
  settle({ id }: Pick<Outgoing, "id">): void {
    this.#shelf.remove(nameOfAsked(id));
  }
}

function isOutgoing(value: unknown): value is Outgoing {
  return isRecord(value) && ["id", "conversation", "program", "about", "title", "text"].every((name) => typeof value[name] === "string") && (value["after"] === null || typeof value["after"] === "string");
}
