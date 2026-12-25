import type { Program } from "../study/study-session.ts";
import { nameOfDetail, nothingRecorded, type Records, type Unplaced } from "./records.ts";
import type { HistoryAnswer, StudyAnswer, StudyService } from "./service.ts";

/** A change of the journal that this browser saw, to recognize the study. */
export interface Mark { seq: number; changeId: string }
export const NO_MARK: Mark = { seq: 0, changeId: "" };

/** `last` is the last change that is surely in the records, and `contentFingerprint` which content the service has. */
export interface Loaded { records: Records; last: Mark; contentFingerprint: string | null }

/** Everything that the service has about some programs. `none` is that there is no service, and `lost` that it does not answer. */
export async function loadStudy(service: StudyService, programs: readonly Program[]): Promise<Loaded | "none" | "lost"> {
  const content = await service.content();
  if (content.kind === "none") return "none";
  if (content.kind !== "ok") return "lost";
  // Before the rest: what changes while it loads is then noticed as something new.
  const last = await lastChange(service);
  if (last === "lost") return "lost";
  let records = nothingRecorded;
  for (const { id } of programs) {
    const study = await service.study(id);
    // A program that the service does not have yet has nothing recorded.
    if (study.kind === "refused" && study.status === 404) continue;
    if (study.kind !== "ok") return "lost";
    records = withStudy(records, study.value);
  }
  return { records, last, contentFingerprint: content.value.contentFingerprint };
}

export async function lastChange(service: StudyService): Promise<Mark | "lost"> {
  const page = await service.history({ limit: 1 });
  return page.kind === "ok" ? page.value.changes[0] ?? NO_MARK : "lost";
}

/** How many changes of the history the service gives at once. */
export const LONGEST_PAGE = 500;

/** What is in the journal after a change that this browser knows, up to another one. Null when it cannot be told: it is too much, or the study is another one. */
export async function changesBetween(service: StudyService, from: Mark, to: Mark): Promise<HistoryAnswer["changes"] | null> {
  const count = to.seq - from.seq;
  if (count <= 0 || count >= LONGEST_PAGE) return null;
  const page = await service.history({ before: to.seq + 1, limit: count + 1 });
  if (page.kind !== "ok") return null;
  const later = page.value.changes.filter(({ seq }) => seq > from.seq);
  const known = page.value.changes[later.length];
  return later.length === count && (known ?? NO_MARK).changeId === from.changeId ? later : null;
}

/** Whether the study is not the one that had that change: an older copy of it was put in its place. Null when it cannot be known now. */
export async function isAnotherStudy(service: StudyService, { seq, changeId }: Mark): Promise<boolean | null> {
  if (seq === 0) return false;
  const page = await service.history({ before: seq + 1, limit: 1 });
  return page.kind === "ok" ? page.value.changes[0]?.changeId !== changeId : null;
}

/** Two programs can share a part, and even an activity: it is the same record. */
function withStudy(records: Records, { activities, parts, problems, sessions, writings, unplaced }: StudyAnswer): Records {
  const known = new Set(records.details.map(nameOfDetail));
  const texts = new Set(records.texts.map(({ writing, shownAt }) => `${writing} ${shownAt}`));
  return {
    activities: { ...records.activities, ...Object.fromEntries(activities.flatMap(({ reference, value }) => (value === null ? [] : [[reference, value]]))) },
    readings: { ...records.readings, ...Object.fromEntries(parts.flatMap(({ reference, value }) => (value === null ? [] : [[reference, value]]))) },
    problems: { ...records.problems, ...Object.fromEntries(problems.flatMap(({ reference, value }) => (value === null ? [] : [[reference, value]]))) },
    restarts: { ...records.restarts, ...Object.fromEntries([...activities, ...problems].flatMap(({ reference, restartedAt }) => (restartedAt === null ? [] : [[reference, restartedAt]]))) },
    details: [...records.details, ...sessions.filter((each) => !known.has(nameOfDetail(each))).map(({ occurredAt, carriedFrom: _from, ...fact }) => ({ ...fact, at: occurredAt }))],
    texts: [...records.texts, ...writings.filter(({ writing, shownAt }) => !texts.has(`${writing} ${shownAt}`))
      .map(({ writing, reference, shownAt, value, occurredAt, utcOffset, changeId, askedAs }) => ({ writing, reference, shownAt, value, at: occurredAt, utcOffset, changeId, askedAs }))],
    unplaced: onePerText([...records.unplaced, ...unplaced.map(({ writing, reference, value, occurredAt, utcOffset, changeId, askedAs, owners, title, reason, successors }) => ({
      writing, reference, value, at: occurredAt, utcOffset, changeId, askedAs, owners, title, successors: successors.map((successor) => successor.reference), canDecide: reason !== "unknown",
    }))]),
  };
}

/** The service gives a text once in each program, and once for each reason why it waits. Here it is one, with all its owners and successors. */
function onePerText(texts: readonly Unplaced[]): Unplaced[] {
  return [...Map.groupBy(texts, ({ writing }) => writing).values()].flatMap((same) => {
    const [first] = same;
    return first === undefined ? [] : [{
      ...first,
      owners: [...new Set(same.flatMap(({ owners }) => owners))],
      successors: [...new Set(same.flatMap(({ successors }) => successors))],
      canDecide: same.every(({ canDecide }) => canDecide),
    }];
  });
}
