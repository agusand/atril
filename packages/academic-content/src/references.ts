import type { Path } from "./problem.ts";
import { parseReference, type EntityKind } from "./schema/common.ts";
import type { Activity } from "./schema/activity.ts";
import type { ContentDocument } from "./schema/document.ts";
import type { Evaluation } from "./schema/evaluation.ts";
import type { Exercise } from "./schema/exercise.ts";
import type { Area, Program, Stage } from "./schema/program.ts";
import type { Resource } from "./schema/resource.ts";
import type { Work } from "./schema/work.ts";

/** A mention, inside a document, of something defined elsewhere. */
export interface Reference {
  kind: EntityKind;
  id: string;
  path: Path;
}

/** Lists everything a document refers to. Of a change, only its successors: what it replaces no longer exists. */
export function referencesOf(document: ContentDocument): Reference[] {
  switch (document.kind) {
    case "concepts":
      return document.concepts.flatMap(({ dependsOn }, index) => plain("concept", dependsOn, ["concepts", index, "dependsOn"]));
    case "program":
      return programReferences(document);
    case "activity":
      return activityReferences(document);
    case "exercise":
      return exerciseReferences(document);
    case "evaluation":
      return evaluationReferences(document);
    case "changes":
      return document.changes.flatMap(({ to }, index) => targets(to, ["changes", index, "to"]));
    case "work":
      return workReferences(document);
    case "dimensions":
      return [];
  }
}

function workReferences({ id: work, editions }: Work): Reference[] {
  return editions.flatMap(({ id: edition, errata = [] }, index) =>
    errata.flatMap(({ parts }, at) =>
      plain("part", parts?.map((part) => `${work}/${edition}/${part}`), ["editions", index, "errata", at, "parts"]),
    ),
  );
}

function programReferences(program: Program): Reference[] {
  return [
    ...(program.evidence?.dimensions ?? []).map(({ dimension }, index): Reference => ({
      kind: "dimension", id: dimension, path: ["evidence", "dimensions", index, "dimension"],
    })),
    ...areas(program.areas, ["areas"]),
    ...stages(program.route?.stages, ["route", "stages"]),
    ...(program.alternativeRoutes ?? []).flatMap((route, index) => stages(route.stages, ["alternativeRoutes", index, "stages"])),
  ];
}

function activityReferences(activity: Activity): Reference[] {
  return [
    ...resources(activity.resources, ["resources"]),
    ...(activity.prompts ?? []).flatMap(({ where, revisit }, index) => [
      ...typed(where === undefined ? [] : [where], () => ["prompts", index, "where"]),
      ...typed(revisit, (at) => ["prompts", index, "revisit", at]),
    ]),
    ...prerequisites(activity.prerequisites, ["prerequisites"]),
    ...conceptUses(activity.concepts),
    ...targets(activity.connections?.earlier, ["connections", "earlier"]),
    ...targets(activity.connections?.later, ["connections", "later"]),
    ...plain("exercise", activity.exercises, ["exercises"]),
    ...plain("evaluation", activity.evaluations, ["evaluations"]),
  ];
}

function exerciseReferences({ concepts, prerequisites: needed, source, criteria }: Exercise): Reference[] {
  return [
    ...conceptUses(concepts),
    ...prerequisites(needed, ["prerequisites"]),
    ...(source?.edition === undefined ? [] : editionAndPart(source.edition, source.part)),
    ...dimensions(criteria, ["criteria"]),
  ];
}

function editionAndPart(edition: string, part: string | undefined): Reference[] {
  return [
    { kind: "edition", id: edition, path: ["source", "edition"] },
    ...(part === undefined ? [] : [{ kind: "part" as const, id: `${edition}/${part}`, path: ["source", "part"] }]),
  ];
}

function evaluationReferences(evaluation: Evaluation): Reference[] {
  return [
    ...plain("concept", evaluation.concepts, ["concepts"]),
    ...evaluation.questions.flatMap((question, index) => [
      ...plain("concept", question.concepts, ["questions", index, "concepts"]),
      ...dimensions(question.answer?.criteria, ["questions", index, "answer", "criteria"]),
    ]),
  ];
}

function dimensions(criteria: Exercise["criteria"] = [], path: Path): Reference[] {
  return criteria.flatMap(({ dimension }, index): Reference[] =>
    dimension === undefined ? [] : [{ kind: "dimension", id: dimension, path: [...path, index, "dimension"] }],
  );
}

function plain(kind: EntityKind, ids: readonly string[] = [], path: Path): Reference[] {
  return ids.map((id, index) => ({ kind, id, path: [...path, index] }));
}

function typed(references: readonly string[] = [], pathOf: (index: number) => Path): Reference[] {
  return references.map((reference, index) => ({ ...parseReference(reference), path: pathOf(index) }));
}

function targets(list: readonly { target: string }[] = [], path: Path): Reference[] {
  return typed(list.map(({ target }) => target), (index) => [...path, index, "target"]);
}

function resources(list: readonly Resource[] = [], path: Path): Reference[] {
  return list.flatMap(({ edition, parts, attention = [], skippable = [], stops = [] }, index) => {
    const inEdition = (ids: readonly string[] | undefined, at: Path) =>
      plain("part", ids?.map((id) => `${edition}/${id}`), [...path, index, ...at]);
    return [
      { kind: "edition" as const, id: edition, path: [...path, index, "edition"] },
      ...inEdition(parts, ["parts"]),
      ...attention.flatMap((remark, at) => inEdition(remark.parts, ["attention", at, "parts"])),
      ...skippable.flatMap((remark, at) => inEdition(remark.parts, ["skippable", at, "parts"])),
      ...stops.flatMap((remark, at) => inEdition(remark.parts, ["stops", at, "parts"])),
    ];
  });
}

function prerequisites(list: Activity["prerequisites"] = [], path: Path): Reference[] {
  return [
    ...targets(list, path),
    ...list.flatMap(({ neededFor }, index) => typed(neededFor, (at) => [...path, index, "neededFor", at])),
  ];
}

function conceptUses(list: Exercise["concepts"] = []): Reference[] {
  return list.map(({ concept }, index) => ({ kind: "concept", id: concept, path: ["concepts", index, "concept"] }));
}

function areas(list: readonly Area[] = [], path: Path): Reference[] {
  return list.flatMap((area, index) => [
    ...plain("activity", area.activities, [...path, index, "activities"]),
    ...areas(area.areas, [...path, index, "areas"]),
  ]);
}

function stages(list: readonly Stage[] = [], path: Path): Reference[] {
  return list.flatMap((stage, index) => [
    ...resources(stage.resources, [...path, index, "resources"]),
    ...prerequisites(stage.prerequisites, [...path, index, "prerequisites"]),
    ...steps(stage.steps, [...path, index, "steps"]),
    ...(stage.phases ?? []).flatMap((phase, at): Reference[] => [
      ...steps(phase.steps, [...path, index, "phases", at, "steps"]),
      ...(phase.closing === undefined ? [] : [{ kind: "exercise" as const, id: phase.closing, path: [...path, index, "phases", at, "closing"] }]),
    ]),
  ]);
}

function steps(list: Stage["steps"] = [], path: Path): Reference[] {
  return list.map(({ activity }, index) => ({ kind: "activity", id: activity, path: [...path, index, "activity"] }));
}
