import type { Act } from "../study/acts.ts";
import type { ChapterBefore, FigureState, Judgement, NoteText, OtherText, Recollection, SessionEvent, SessionState, UnplacedText } from "../study/session-state.ts";
import { placesOf, startSession } from "../study/session-state.ts";
import { isLight } from "../study/route.ts";
import { referenceOf } from "../study/studies.ts";
import type { Asked, BookLayout, Notebook, Step, Subject } from "../study/study-session.ts";
import { detailOf, isSame, valueOf, type DetailValue, type Fact, type PlaceValue, type ReadingValue, type Records, type Text, type TextValue } from "./records.ts";

/**
 * What belongs only to the screen, so it stays in this browser. `round` says since which beginning of the step, because
 * what was marked before beginning again does not count.
 */
export interface OnThisDesk {
  round: number;
  /** Attempts that were begun and not confirmed. */
  drafts: readonly string[];
  figures: Readonly<Record<string, FigureState>>;
  opened: readonly string[];
  /** Which text goes on in this browser for each thing asked, when there are several. */
  chosen: Readonly<Record<string, string>>;
}

/** What the browser also kept before the service had a place for it. */
export interface OldDesk extends OnThisDesk {
  act: Act | null;
  place: string | null;
  recalled: Readonly<Record<string, Recollection>>;
  onPaper: readonly string[];
  spoken: readonly string[];
  judgement: Judgement | null;
}

/** The moments of a session have other names in the study, which do not depend on the screens. */
const actNames = {
  empezar: "begin", retomar: "recall", intentar: "try", leer: "read", reconstruir: "rebuild", comparar: "compare", conversar: "discuss", despues: "later", terminar: "finish",
} as const satisfies Record<Act, DetailValue<"act">["act"]>;
const acts = {
  begin: "empezar", recall: "retomar", try: "intentar", read: "leer", rebuild: "reconstruir", compare: "comparar", discuss: "conversar", later: "despues", finish: "terminar",
} as const satisfies Record<DetailValue<"act">["act"], Act>;
const outcomes = { understood: "understood", review: "needs-review" } as const satisfies Record<Judgement, DetailValue<"outcome">["outcome"]>;
/** The longest title of a passage that the study takes. */
const LONGEST_PASSAGE = 300;

/** How something is as a whole, in the words of the study: open, over, left before the end, or skipped. A problem is not skipped. */
const closings = { whole: ["completed", "done"], halfway: ["partially-completed", "postponed"], skipped: ["skipped", "postponed"] } as const;

function stateFact(subject: Subject, closed: SessionState["closed"]): Fact {
  const reference = referenceOf(subject);
  return "exercise" in subject ? { field: "problem", reference, value: { status: closed === null ? "in-progress" : closings[closed][1] } }
    : { field: "activity", reference, value: { status: closed === null ? "in-progress" : closings[closed][0] } };
}

/** What a session or the work with a problem is, from what is recorded and what this browser remembers. */
export function sessionFrom(session: Notebook, records: Records, desk: OnThisDesk | null): SessionState {
  const fresh = startSession(session);
  const reference = referenceOf(session);
  const status = (records.activities[reference] ?? records.problems[reference])?.status ?? null;
  const round = records.restarts[reference] ?? 0;
  const mine = desk !== null && desk.round === round ? desk : null;
  const isNow = <Each extends { at: number }>(each: Each | undefined): Each | undefined => (each !== undefined && each.at > round ? each : undefined);
  const texts = textsOf(session, records);
  const now = texts.filter(({ at }) => at > round);
  const main = [...Map.groupBy(now, slotOfText).values()].flatMap((same) => goingOn(same, mine) ?? []);
  const answers = main.filter(({ value }) => value.kind !== "doubt");
  const written = Object.fromEntries(answers.map(({ about, value }) => [about, value.text]));
  const asked = askedIn(session).map(({ reference: prompt }) => prompt);
  const practised = (way: DetailValue<"practice">["way"]): string[] => asked.filter((prompt) => isNow(detailOf(records, "practice", prompt))?.value?.way === way);
  const tried = session.prompts.try.map(({ reference: prompt }) => prompt).filter((prompt) => written[prompt] !== undefined && !mine?.drafts.includes(prompt));
  const recalled = asked.flatMap((prompt): [string, Recollection][] => {
    const value = isNow(detailOf(records, "recall", prompt))?.value ?? null;
    return value === null ? [] : [[prompt, value.remembered ? "yes" : "no"]];
  });
  const places = placesOf(session);
  const act = isNow(detailOf(records, "act", reference))?.value?.act;
  const outcome = isNow(detailOf(records, "outcome", reference))?.value?.outcome;
  const place = isNow(detailOf(records, "place", reference))?.value ?? undefined;
  const doubts = main.filter(({ value }) => value.kind === "doubt").map(({ about, value, at }) => ({ place: about, text: value.text, at }));
  return {
    act: act === undefined ? null : acts[act],
    begun: (status !== null && status !== "pending") || now.length > 0,
    closed: status === "completed" || status === "done" ? "whole" : status === "partially-completed" || status === "postponed" ? "halfway" : status === "skipped" ? "skipped" : null,
    hints: Math.max(0, ...records.details.map((each) => (each.detail === "hint" && each.reference === reference ? isNow(each)?.value?.hint ?? 0 : 0))),
    place: (place === undefined ? undefined : placeIn(session, place)) ?? fresh.place,
    written, writtenAt: Object.fromEntries(answers.map(({ about, at }) => [about, at])),
    askedBefore: Object.fromEntries(answers.filter(({ askedAs }) => askedAs.length > 0).map(({ about, askedAs }) => [about, askedAs])),
    confirmed: [...tried, ...practised("on-paper").filter((prompt) => written[prompt] === undefined)],
    recalled: Object.fromEntries(recalled), spoken: practised("aloud"),
    judgement: outcome === undefined ? null : outcome === "understood" ? "understood" : "review",
    opened: mine?.opened ?? [], seen: asked.filter((prompt) => isNow(detailOf(records, "answer", prompt)) !== undefined), figures: { ...fresh.figures, ...mine?.figures },
    doubts: doubts.sort((a, b) => places.indexOf(a.place) - places.indexOf(b.place)),
    earlier: texts.filter(({ at }) => at <= round).map(({ about, value, at, utcOffset, askedAs }) => ({ about, text: value.text, at, utcOffset, askedAs, isDoubt: value.kind === "doubt" })),
    others: now.filter((text) => !main.includes(text)).map(({ about, value, at, utcOffset, askedAs, writing }): OtherText => ({ about, text: value.text, at, utcOffset, askedAs, id: writing, isDoubt: value.kind === "doubt" })),
    notes: notesIn(session, records),
    erased: [],
    unplaced: unplacedIn(session, records),
  };
}

export function deskOf(session: Notebook, { figures, opened, confirmed, written, writtenAt, doubts }: SessionState, records: Records): OnThisDesk {
  const round = records.restarts[referenceOf(session)] ?? 0;
  const when = new Map([...Object.entries(writtenAt), ...doubts.map(({ place, at }) => [slotOf(place, true), at] as const)]);
  return {
    round, figures, opened,
    drafts: session.prompts.try.map(({ reference }) => reference).filter((reference) => written[reference] !== undefined && !confirmed.includes(reference)),
    chosen: Object.fromEntries(textsOf(session, records).filter((text) => text.at > round && when.get(slotOfText(text)) === text.at).map((text) => [slotOfText(text), text.writing])),
  };
}

/** What to record of something that the person did. `desk` is what this browser remembers, and `newId` names a text that begins. */
export function factsOf(session: Notebook, event: SessionEvent, before: SessionState, after: SessionState, records: Records, desk: OnThisDesk | null, newId: () => string): Fact[] {
  const reference = referenceOf(session);
  if (event.type === "note") {
    const known = records.texts.find(({ writing }) => writing === event.id);
    const note = after.notes.find(({ id }) => id === event.id);
    return known === undefined && note === undefined ? [] : [{ field: "writing", reference: known?.reference ?? reference, writing: event.id, value: note === undefined ? null : { kind: "note", text: note.text } }];
  }
  // Everything stays recorded: from here on, it belongs to the time before.
  if (event.type === "start-again" && !("phase" in session)) {
    if ("exercise" in session) return [{ field: "problem", reference, value: { status: "pending" } }];
    return [{ field: "activity", reference, value: { status: "pending" } }, ...chaptersTakenBack(session, event, before, records)];
  }
  // A phase has nothing else than its notes.
  if ("phase" in session) return [];
  const facts: Fact[] = [];
  const state = stateFact(session, after.closed);
  if (after.begun && !isSame(valueOf(records, state), state.value)) facts.push(state);
  // Looking around is not worth recording. Once something is done, it is also recorded where.
  if (after.act !== null && after.begun && (after.act !== before.act || !before.begun)) facts.push({ field: "session", reference, detail: "act", value: { act: actNames[after.act] } });
  const round = records.restarts[reference] ?? 0;
  const textFact = (about: string, value: TextValue | null): Fact[] => {
    const slot = slotOf(about, event.type === "doubt");
    const old = goingOn(textsOf(session, records).filter((text) => slotOfText(text) === slot && text.at > round), desk?.round === round ? desk : null);
    if (value === null && old === undefined) return [];
    // An edit keeps what it was first written about, also when that has another name today.
    return [{ field: "writing", reference: old?.reference ?? (value?.kind === "doubt" ? reference : about), writing: old?.writing ?? newId(), value }];
  };
  switch (event.type) {
    case "recall":
      facts.push({ field: "session", reference: event.about, detail: "recall", value: event.answer === null ? null : { remembered: event.answer === "yes" } });
      break;
    case "spoke":
      facts.push({ field: "session", reference: event.about, detail: "practice", value: { way: "aloud" } });
      break;
    case "judge":
      facts.push({ field: "session", reference, detail: "outcome", value: after.judgement === null ? null : { outcome: outcomes[after.judgement] } });
      break;
    case "go-to": case "close": {
      const place = after.place === null ? null : whereIs(session, after.place);
      if (event.type === "go-to" && place !== null) facts.push({ field: "session", reference, detail: "place", value: place });
      if (session.reading?.kind === "book") facts.push(...readingFacts(session.reading, event, before, after, records));
      break;
    }
    case "mark": {
      const place = after.place === null || after.place === before.place ? null : whereIs(session, after.place);
      if (place !== null) facts.push({ field: "session", reference, detail: "place", value: place });
      if (event.closed === "whole" && session.reading?.kind === "book") {
        facts.push(...session.reading.sections.filter((section) => records.readings[section.reference]?.status !== "read")
          .map((section): Fact => ({ field: "reading", reference: section.reference, value: { status: "read" } })));
      }
      break;
    }
    case "hint":
      if (after.hints > before.hints) facts.push({ field: "session", reference, detail: "hint", value: { hint: after.hints } });
      break;
    case "write": case "confirm": {
      const text = after.written[event.about];
      if (text !== before.written[event.about]) facts.push(...textFact(event.about, text === undefined ? null : { kind: kindOf(session, event.about), text }));
      if (event.type === "confirm" && text === undefined) facts.push({ field: "session", reference: event.about, detail: "practice", value: { way: "on-paper" } });
      break;
    }
    case "revise":
      if (after.written[event.about] === undefined) facts.push({ field: "session", reference: event.about, detail: "practice", value: null });
      break;
    case "doubt": {
      const doubt = after.doubts.find(({ place }) => place === event.place);
      const place = whereIs(session, event.place);
      facts.push(...textFact(event.place, doubt === undefined ? null : { kind: "doubt", text: doubt.text, resolved: false, ...(place === null ? {} : { place }) }));
      break;
    }
    case "leave-out": {
      const text = records.texts.find(({ writing }) => writing === event.id);
      if (text !== undefined) facts.push({ field: "writing", reference: text.reference, writing: text.writing, value: null });
      break;
    }
    case "settle": facts.push(...decisionsAbout(session, records, event)); break;
    case "open":
      // That it is open belongs to this screen. That it was seen is a fact, and only the first time counts since the step was begun.
      if (isAskedIn(session, event.about) && (detailOf(records, "answer", event.about)?.at ?? -1) <= round) {
        facts.push({ field: "session", reference: event.about, detail: "answer", value: { seen: true } });
      }
      break;
    case "reopen": {
      if ("activity" in session) facts.push(...chaptersTakenBack(session, event, before, records));
      // Only where one is: to go back to a page is not to read it.
      const place = after.place === null || after.place === before.place ? null : whereIs(session, after.place);
      if (place !== null) facts.push({ field: "session", reference, detail: "place", value: place });
      break;
    }
    case "enter": case "unveil": case "move-figure": case "restore": case "start-again": break;
  }
  return facts;
}

/**
 * When a mark is taken back, only the chapters that it said to be read, each one to what it was. Otherwise, a light reading is nothing else
 * than its chapters: when it was said to be read and now it is pending, so are they. Those of a session stay read: beginning it again is to
 * work with them once more.
 */
function chaptersTakenBack(step: Step, { chapters }: Extract<SessionEvent, { type: "reopen" | "start-again" }>, { closed }: SessionState, { readings }: Records): Fact[] {
  if (step.reading?.kind !== "book") return [];
  const own = step.reading.sections.map(({ reference }): ChapterBefore => ({ reference, status: "pending" }));
  const taken = chapters ?? (isLight(step) && closed === "whole" ? own : []);
  return taken.filter(({ reference }) => readings[reference]?.status === "read")
    .map(({ reference, status, page }) => ({ field: "reading", reference, value: status === "pending" ? { status } : { status, ...(page === undefined ? {} : { page }) } }));
}

/** Moving a text is accepting it for what took the place of its question here. Putting it aside is declining it for all of them. */
function decisionsAbout(session: Notebook, { unplaced }: Records, { id, answer }: Extract<SessionEvent, { type: "settle" }>): Fact[] {
  const text = unplaced.find(({ writing }) => writing === id);
  if (text === undefined || !text.canDecide) return [];
  const { reference, successors } = text;
  if (answer === "move") {
    const successor = successors.find((each) => isAskedIn(session, each));
    return successor === undefined ? [] : [{ field: "succession", reference, successor, value: { decision: "accepted" } }];
  }
  return (successors.length === 0 ? [null] : successors).map((successor) => ({ field: "succession", reference, successor, value: { decision: "declined" } }));
}

/** The facts of what a browser kept by itself, that the study does not have. */
export function factsOfOldDesk(session: Step, { act, place, recalled, onPaper, spoken, judgement }: OldDesk, records: Records): Fact[] {
  const reference = referenceOf(session);
  const where = place === null ? null : whereIs(session, place);
  const facts: Fact[] = [
    ...(act === null ? [] : [{ field: "session", reference, detail: "act", value: { act: actNames[act] } } as const]),
    ...(where === null ? [] : [{ field: "session", reference, detail: "place", value: where } as const]),
    ...(judgement === null ? [] : [{ field: "session", reference, detail: "outcome", value: { outcome: outcomes[judgement] } } as const]),
    ...Object.entries(recalled).map(([prompt, answer]) => ({ field: "session", reference: prompt, detail: "recall", value: { remembered: answer === "yes" } }) as const),
    ...onPaper.map((prompt) => ({ field: "session", reference: prompt, detail: "practice", value: { way: "on-paper" } }) as const),
    ...spoken.map((prompt) => ({ field: "session", reference: prompt, detail: "practice", value: { way: "aloud" } }) as const),
  ];
  return facts.filter((fact) => fact.field === "session" && detailOf(records, fact.detail, fact.reference) === undefined);
}

/**
 * Of several texts about the same thing, the one that goes on: the one that this browser was writing, so that nothing
 * changes under the hands of the person, or else the one changed last. The others are shown next to it.
 */
function goingOn(texts: readonly TextOfSession[], desk: OnThisDesk | null): TextOfSession | undefined {
  return texts.find((text) => desk?.chosen[slotOfText(text)] === text.writing) ?? texts.toSorted((a, b) => b.at - a.at || (a.writing < b.writing ? 1 : -1))[0];
}

export interface TextOfSession extends Text { about: string }

/** A doubt and an answer can be about the same question: they are two things. */
const slotOf = (about: string, isDoubt: boolean): string => (isDoubt ? `doubt ${about}` : about);
const slotOfText = ({ about, value }: TextOfSession): string => slotOf(about, value.kind === "doubt");

/** The notes about something. They answer nothing, so they are apart from the other texts and belong to no time of the session. */
function notesIn(session: Notebook, { texts }: Records): NoteText[] {
  return texts.filter(({ value, shownAt }) => value.kind === "note" && shownAt === referenceOf(session)).map(({ writing, value, at, utcOffset }) => ({ id: writing, text: value.text, at, utcOffset }));
}

/** Every text of a session, each with what it is about: what asked for it, or the place of a doubt. The oldest first. */
export function textsOf(session: Notebook, { texts }: Records): TextOfSession[] {
  return texts.flatMap((text): TextOfSession[] => {
    const about = aboutOf(session, text);
    return about === null ? [] : [{ ...text, about }];
  }).sort((a, b) => a.at - b.at);
}

function aboutOf(session: Notebook, { shownAt, value }: Text): string | null {
  if (value.kind === "note") return null;
  if (value.kind === "doubt" && shownAt === referenceOf(session)) return (value.place === undefined ? undefined : placeIn(session, value.place)) ?? placesOf(session)[0] ?? null;
  return isAskedIn(session, shownAt) ? shownAt : null;
}

/**
 * The texts that have no place in the step. The service says those whose question changed. The others are of something
 * that this application does not have, for example because it is older than the study: they are not hidden.
 */
function unplacedIn(session: Notebook, records: Records): UnplacedText[] {
  const owners = [referenceOf(session), ...session.evaluations.map((evaluation) => evaluation.reference)];
  // A note asks for no decision: it is where it is said to be, or in the list of all of them.
  const waiting = records.unplaced.filter((text) => text.value.kind !== "note" && text.owners.some((owner) => owners.includes(owner))).map(({ writing, title, value, at, utcOffset, askedAs, successors, canDecide }) => ({
    id: writing, title, text: value.text, at, utcOffset, askedAs, canDecide, canMove: canDecide && successors.some((successor) => isAskedIn(session, successor)),
  }));
  const lost = records.texts.filter((text) => text.value.kind !== "note" && isAbout(session, text.shownAt) && aboutOf(session, text) === null)
    .map(({ writing, value, at, utcOffset, askedAs }) => ({ id: writing, title: null, text: value.text, at, utcOffset, askedAs, canDecide: false, canMove: false }));
  return [...waiting, ...lost].sort((a, b) => a.at - b.at);
}

function askedIn({ prompts, evaluations }: Notebook): Asked[] {
  return [...Object.values(prompts).flat(), ...evaluations.flatMap((evaluation) => evaluation.questions)];
}

function isAskedIn(session: Notebook, reference: string): boolean {
  return askedIn(session).some((prompt) => prompt.reference === reference);
}

/** Whether a reference is of a problem, or of the activity of a session or its evaluations, also if they do not ask it any more. */
function isAbout(session: Notebook, reference: string): boolean {
  if (!("activity" in session)) return reference === referenceOf(session);
  return reference === referenceOf(session) || reference.startsWith(`prompt:${session.activity}/`) ||
    session.evaluations.some((evaluation) => reference.startsWith(`${evaluation.reference.replace(/^evaluation:/, "question:")}/`));
}

/** The session or the problem that something recorded belongs to. */
export function subjectOfReference<Each extends Notebook>(subjects: readonly Each[], reference: string): Each | undefined {
  return subjects.find((session) => isAbout(session, reference) ||
    (session.reading?.kind === "book" && session.reading.sections.some((section) => section.reference === reference)));
}

function kindOf({ prompts }: Notebook, about: string): "prediction" | "answer" | "explanation" {
  if (prompts.try.some(({ reference }) => reference === about)) return "prediction";
  return prompts.close.some(({ reference }) => reference === about) ? "explanation" : "answer";
}

/** A place of the reading as the study names it: a page of a part, a passage of our text, or something that it asks. */
function whereIs(session: Notebook, place: string): PlaceValue | null {
  const { reading } = session;
  if (reading === null) return null;
  if (reading.kind === "text") {
    if (isAskedIn(session, place)) return { where: place };
    // Without a name it is the beginning. The study does not take one in several lines.
    return { where: referenceOf(session), ...(place === "" || place.length > LONGEST_PASSAGE || /[\n\r]/.test(place) ? {} : { passage: place }) };
  }
  const leaf = reading.leaves.find(({ id }) => id === place);
  const section = leaf === undefined ? undefined : reading.sections[leaf.section];
  if (leaf === undefined || section === undefined) return null;
  return { where: section.reference, ...(leaf.page === null ? {} : { page: String(leaf.page) }) };
}

/** The other way round. Undefined when this step does not have that place. */
export function placeIn(session: Notebook, { where, page, passage }: PlaceValue): string | undefined {
  const { reading } = session;
  if (reading?.kind === "book") return leafOf(reading, where, page)?.id;
  const places = placesOf(session);
  return places.find((place) => place === (where === referenceOf(session) ? passage ?? "" : where)) ?? (where === referenceOf(session) ? places[0] : undefined);
}

function leafOf({ sections, leaves }: BookLayout, reference: string, page: string | undefined): BookLayout["leaves"][number] | undefined {
  const section = sections.find((each) => each.reference === reference);
  if (section === undefined) return undefined;
  const book = leaves.filter((leaf) => sections[leaf.section]?.book === section.book);
  return book.find((leaf) => leaf.page !== null && String(leaf.page) === page) ?? leaves[section.from];
}

/**
 * How far one read. A section whose last page was turned is read; one that was left before is read in part. What is read
 * stays so when one goes back to look at it. Nothing here says that it was understood.
 */
function readingFacts(reading: BookLayout, event: SessionEvent, before: SessionState, after: SessionState, records: Records): Fact[] {
  const leaf = (place: string | null): number => reading.leaves.findIndex(({ id }) => id === place);
  const [from, to] = [leaf(before.place), leaf(after.place)];
  const known = (at: number): ReadingValue | undefined => records.readings[reading.sections[at]?.reference ?? ""];
  const fact = (at: number, status: "read" | "in-progress" | "partially-read", index: number): Fact[] => {
    const section = reading.sections[at];
    if (section === undefined || known(at)?.status === "read") return [];
    const page = reading.leaves[index]?.page ?? null;
    return [{ field: "reading", reference: section.reference, value: status === "read" ? { status } : { status, ...(page === null ? {} : { page: String(page) }) } }];
  };
  const isLast = (at: number, index: number): boolean => reading.sections[at]?.to === index;
  const [left, reached] = [reading.leaves[from]?.section ?? -1, reading.leaves[to]?.section ?? -1];
  if (event.type === "close") return fact(reached, isLast(reached, to) ? "read" : "partially-read", to);
  if (event.type !== "go-to" || from === to) return [];
  // One that nobody opened, or that was taken back, is not left in part by going from it to another one.
  const isUntouched = (known(left)?.status ?? "pending") === "pending";
  const leaving = left === reached ? [] : to > from && isLast(left, from) ? fact(left, "read", from) : isUntouched ? [] : fact(left, "partially-read", from);
  return [...leaving, ...fact(reached, "in-progress", to)];
}
