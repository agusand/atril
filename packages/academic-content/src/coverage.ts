import type { LoadedFile } from "./ledger.ts";
import { isPlanned, routesOf, type PlacedStage } from "./route.ts";
import type { Activity } from "./schema/activity.ts";
import type { Program } from "./schema/program.ts";

const HEADINGS = ["Stage", "Phases", "Readings", "Problems", "Objectives", "Only planned"] as const;

/** Each program with a table of its main route: what each stage has, and what of it is only planned. */
export function describeCoverage(files: readonly LoadedFile[]): string {
  const activities = new Map(files.flatMap(({ document }) => (document.kind === "activity" ? [[document.id, document] as const] : [])));
  return files.flatMap(({ document }) => (document.kind === "program" ? [describeProgram(document, activities)] : [])).join("\n");
}

function describeProgram(program: Program, activities: ReadonlyMap<string, Activity>): string {
  const title = `${program.title} (${program.id} ${program.version})\n\n`;
  const stages = program.route === undefined ? [] : routesOf({ ...program, alternativeRoutes: [] }).flatMap((route) => route.stages);
  if (stages.length === 0) return `${title}It has no route.\n`;

  const rows = stages.map((stage) => countIn(stage, activities));
  const sum = (count: (row: Counts) => number) => rows.reduce((total, row) => total + count(row), 0);
  const unwritten = rows.filter(({ readings }) => readings === 0).length;
  const total: Counts = {
    phases: sum(({ phases }) => phases), readings: sum(({ readings }) => readings), problems: sum(({ problems }) => problems),
    withObjectives: sum(({ withObjectives }) => withObjectives), planned: unwritten === 0 ? "" : amount(unwritten, "stage"),
  };
  return title + table([
    HEADINGS, ...rows.map((row, index) => cells(`${index + 1}. ${stages[index]?.stage.title}`, row)), cells("Total", total),
  ]);
}

interface Counts {
  phases: number;
  readings: number;
  problems: number;
  /** Phases and readings that say what one must know at the end. */
  withObjectives: number;
  planned: string;
}

function countIn(placed: PlacedStage, activities: ReadonlyMap<string, Activity>): Counts {
  const { stage, stretches } = placed;
  const phases = stretches.flatMap(({ phase }) => phase ?? []);
  const readings = stretches.flatMap(({ steps }) => steps.flatMap(({ activity }) => activities.get(activity) ?? []));
  return {
    phases: phases.length, readings: readings.length,
    problems: new Set([...phases.flatMap(({ closing }) => closing ?? []), ...readings.flatMap(({ exercises = [] }) => exercises)]).size,
    withObjectives: [...phases, ...readings].filter(({ objectives = [] }) => objectives.length > 0).length,
    planned: describePlan(placed, readings.length, new Set((stage.resources ?? []).map(({ edition }) => edition)).size),
  };
}

function describePlan(placed: PlacedStage, readings: number, works: number): string {
  if (readings === 0) return `The whole stage: ${amount(works, "work")}`;
  return isPlanned(placed) ? `${amount(placed.stretches.filter(({ steps }) => steps.length === 0).length, "phase")} without readings` : "";
}

function cells(name: string, { phases, readings, problems, withObjectives, planned }: Counts): string[] {
  const whole = phases + readings;
  return [name, `${phases}`, `${readings}`, `${problems}`, whole === 0 ? "-" : `${withObjectives} of ${whole}`, planned];
}

function amount(count: number, noun: string): string {
  return `${count} ${noun}${count === 1 ? "" : "s"}`;
}

/** A Markdown table, aligned so that it can be read in a terminal too. */
function table([headings, ...rows]: readonly (readonly string[])[]): string {
  if (headings === undefined) return "";
  const widths = headings.map((_, column) => Math.max(...[headings, ...rows].map((row) => row[column]?.length ?? 0)));
  const line = (row: readonly string[]) => `| ${widths.map((width, column) => (row[column] ?? "").padEnd(width)).join(" | ")} |\n`;
  return [line(headings), line(widths.map((width) => "-".repeat(width))), ...rows.map(line)].join("");
}
