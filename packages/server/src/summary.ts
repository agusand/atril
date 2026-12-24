import type { Activity, Program } from "academic-content";
import type { ProgramSummary } from "./protocol.ts";
import type { Recorded, StudyState } from "./study-state.ts";

// What was done of a program, in counts and dates. It is always worked out from what is recorded now, so what was undone or begun again
// does not count. How much of it that is, how long it took and on how many days in a row are not said on purpose.

type Made = Pick<Recorded<unknown>, "occurredAt" | "utcOffset">;

export interface Done {
  /** What the program covers, in order of study. */
  scope: readonly string[];
  activityOf: (id: string) => Activity | undefined;
  /** What something shows now, also when it was recorded for an old identifier. */
  recordOf: (reference: string) => Recorded<StudyState> | undefined;
  /** How a problem went since it was begun again. */
  outcomeOf: (problem: string) => ProgramSummary["problems"][number]["outcome"];
  openDoubts: number;
  /** The earliest moment of what goes in `done`. */
  since: number;
}

type StatusOf = (reference: string) => StudyState["value"]["status"] | undefined;

export function summaryOf(program: Program, { scope, activityOf, recordOf, outcomeOf, openDoubts, since }: Done): ProgramSummary {
  const statusOf: StatusOf = (reference) => recordOf(reference)?.state.value.status;
  const activities = scope.filter((reference) => reference.startsWith("activity:"));
  return {
    id: program.id,
    readings: countOf(activities, statusOf),
    books: booksOf(activities, activityOf).map(([edition, readings]) => ({ edition, ...countOf(readings, statusOf) })),
    closedPhases: closedPhasesOf(program, recordOf),
    problems: scope.flatMap((reference) => {
      const record = recordOf(reference);
      return record?.state.field !== "problem" ? [] : [{ reference, status: record.state.value.status, outcome: outcomeOf(reference), ...whenOf(record) }];
    }),
    openDoubts,
    done: scope.flatMap((reference) => {
      const record = recordOf(reference);
      return record === undefined || !isDone(record.state) || record.occurredAt < since ? [] : [{ field: record.state.field, reference, ...whenOf(record), source: record.source }];
    }).sort((one, other) => (other.occurredAt - one.occurredAt) || (other.source - one.source)).map(({ source: _source, ...each }) => each),
  };
}

/** To understand a concept is not something that is finished on a day, and what is skipped was not done. */
function isDone(state: StudyState): state is Extract<StudyState, { field: "activity" | "reading" | "problem" }> {
  return state.field !== "understanding" && ["completed", "read", "done"].includes(state.value.status);
}

function countOf(readings: readonly string[], statusOf: StatusOf): ProgramSummary["readings"] {
  const having = (status: string) => readings.filter((reference) => statusOf(reference) === status).length;
  return { written: readings.length, completed: having("completed"), skipped: having("skipped") };
}

/** The readings of each edition that is their main work, in order of study. One that is read with two books is of both. */
function booksOf(activities: readonly string[], activityOf: Done["activityOf"]): [edition: string, readings: string[]][] {
  const books = new Map<string, string[]>();
  for (const reference of activities) {
    const main = (activityOf(reference.replace("activity:", ""))?.resources ?? []).filter(({ role = "core" }) => role === "core");
    for (const edition of new Set(main.map((resource) => `edition:${resource.edition}`))) books.set(edition, [...books.get(edition) ?? [], reference]);
  }
  return [...books];
}

/** A phase is closed when all that it asks to read was completed or skipped, and its problem is done. It is since the last of those. */
function closedPhasesOf({ id, route, alternativeRoutes = [] }: Program, recordOf: Done["recordOf"]): ProgramSummary["closedPhases"] {
  const phases = [route, ...alternativeRoutes].flatMap((each) => each?.stages ?? []).flatMap((stage) => stage.phases ?? []);
  return phases.flatMap(({ id: phase, steps = [], closing }) => {
    if (steps.length === 0 || closing === undefined) return [];
    const needed = [...steps.filter(({ optional }) => optional !== true).map(({ activity }) => `activity:${activity}`), `exercise:${closing}`].map(recordOf);
    const over = needed.flatMap((record) => (record !== undefined && ["completed", "skipped", "done"].includes(record.state.value.status) ? [record] : []));
    const last = over.sort((one, other) => other.occurredAt - one.occurredAt)[0];
    return over.length < needed.length || last === undefined ? [] : [{ reference: `phase:${id}/${phase}`, ...whenOf(last) }];
  });
}

function whenOf({ occurredAt, utcOffset }: Made): Made {
  return { occurredAt, utcOffset };
}
