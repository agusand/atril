import type { OtherText } from "../study/session-state.ts";
import type { StudySession } from "../study/study-session.ts";
import { textOf, type Fact, type Records, type Text } from "./records.ts";
import { textsOf } from "./translate.ts";

type Writing = Extract<Fact, { field: "writing" }>;

/** The texts that the person deleted while the page is open, to bring them back if it was a mistake. */
export class Erased {
  /** The last one at the end. `about` is what it was about on the screen. */
  #texts: (OtherText & { activity: string; fact: Writing })[] = [];
  /** Each text that is getting shorter, as it was before that: whoever deletes letter by letter wants the whole of it back. */
  readonly #whole = new Map<string, Text["value"]>();

  /** Looks at a change that is going to be made. `known` is what there was before it. */
  follow(session: StudySession, fact: Fact, known: Records): void {
    if (fact.field !== "writing") return;
    const { writing, reference, value } = fact;
    const before = textsOf(session, known).find((text) => text.writing === writing);
    if (before === undefined) return;
    const whole = this.#whole.get(writing) ?? before.value;
    if (value !== null) {
      if (value.text.length < before.value.text.length) this.#whole.set(writing, whole);
      else this.#whole.delete(writing);
      return;
    }
    this.#whole.delete(writing);
    this.#texts = [...this.#texts.filter(({ id }) => id !== writing), {
      id: writing, about: before.about, text: whole.text, at: before.at, utcOffset: before.utcOffset, askedAs: before.askedAs, isDoubt: whole.kind === "doubt", activity: session.activity, fact: { field: "writing", reference, writing, value: whole },
    }];
  }

  /** What to record for one of them to be there again: the same text with its words. */
  back(id: string): Fact[] {
    return this.#texts.filter((text) => text.id === id).map(({ fact }) => fact);
  }

  /** Those of a step that are not there again, here or because of another device. */
  of({ activity }: StudySession, records: Records): OtherText[] {
    return this.#texts.filter((text) => text.activity === activity && textOf(records, text.id) === undefined).map(({ activity: _activity, fact: _fact, ...text }) => text);
  }

  /** The step began again: it is not where they were any more. */
  forget({ activity }: StudySession): void {
    this.#texts = this.#texts.filter((text) => text.activity !== activity);
  }
}
