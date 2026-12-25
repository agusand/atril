import { isRecord, readFrom, type Shelf } from "../saving/shelf.ts";
import { TUTOR } from "./kept.ts";
import { emptyDraft, type Draft } from "./question.ts";

/** Lets go of what was claimed. The browser does it too when the tab goes away. */
export type Release = () => void;
/** Claims a name among the tabs of the browser, waiting for it at most so long. Null when another tab has it. */
export type Claim = (name: string, patienceMs?: number) => Promise<Release | null>;
/** What a tab keeps when it is loaded again. A tab that is made as a copy of another one begins with the same. */
export interface TabMemory { get: () => string | null; set: (id: string) => void }

const DRAFT = `${TUTOR}draft/`;
/** The page from before can take a moment to let go when the tab is loaded again. */
const PATIENCE_MS = 500;

/** What is written in the field of this tab. Each tab has its own, and one whose tab was closed waits for the next one that has none. */
export class TabDraft {
  readonly #shelf: Shelf;
  readonly #tab: TabMemory;
  readonly #claim: Claim;
  #id: string | null = null;
  #release: Release | null = null;
  /** What was written before this tab had a name to keep it with. */
  #early: Draft | null = null;
  #hasSaved = false;
  #finding: Promise<Draft> = Promise.resolve(emptyDraft);

  constructor(shelf: Shelf, tab: TabMemory, claim: Claim) {
    this.#shelf = shelf;
    this.#tab = tab;
    this.#claim = claim;
  }

  /** The draft of this tab, or one that a closed tab left. */
  find(): Promise<Draft> {
    this.#finding = this.#finding.then(() => this.#find());
    return this.#finding;
  }

  save(draft: Draft): void {
    this.#hasSaved = true;
    if (this.#id === null) this.#early = draft;
    else if (draft.text === "" && draft.passage === "") this.#shelf.remove(DRAFT + this.#id);
    else this.#shelf.set(DRAFT + this.#id, JSON.stringify({ ...draft, at: Date.now() }));
  }

  async #find(): Promise<Draft> {
    if (this.#id === null) await this.#name();
    const own = this.#read(this.#id ?? "");
    if (own !== null || this.#hasSaved) return draftOf(own);
    const left = this.#shelf.keys(DRAFT).map((key) => key.slice(DRAFT.length)).sort((one, other) => (this.#read(other)?.at ?? 0) - (this.#read(one)?.at ?? 0));
    for (const id of left) {
      const release = await this.#claim(DRAFT + id);
      const draft = release === null ? null : this.#read(id);
      if (release !== null && draft !== null && !this.#hasSaved) {
        this.#take(id, release);
        return draftOf(draft);
      }
      release?.();
    }
    return emptyDraft;
  }

  async #name(): Promise<void> {
    const before = this.#tab.get();
    // While the browser does not say all that it had, there can be one with that name that nobody read: it is not written over.
    const release = before === null || this.#shelf.isRecovering ? null : await this.#claim(DRAFT + before, PATIENCE_MS);
    // What was written meanwhile does not go over the draft that was there: that one waits for the next tab that has none.
    if (before !== null && release !== null && (this.#early === null || this.#read(before) === null)) this.#take(before, release);
    else {
      release?.();
      const id = crypto.randomUUID();
      this.#take(id, await this.#claim(DRAFT + id));
    }
    if (this.#early !== null) this.save(this.#early);
  }

  #take(id: string, release: Release | null): void {
    this.#release?.();
    this.#release = release;
    this.#id = id;
    this.#tab.set(id);
  }

  #read(id: string): (Draft & { at: number }) | null {
    return readFrom(this.#shelf, DRAFT + id, isKept);
  }
}

function draftOf(kept: Draft | null): Draft {
  return kept === null ? emptyDraft : { text: kept.text, passage: kept.passage };
}

function isKept(value: unknown): value is Draft & { at: number } {
  return isRecord(value) && typeof value["text"] === "string" && typeof value["passage"] === "string" && typeof value["at"] === "number";
}
