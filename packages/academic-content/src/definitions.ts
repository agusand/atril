import type { Path } from "./problem.ts";
import type { EntityKind } from "./schema/common.ts";
import type { ContentDocument } from "./schema/document.ts";
import type { Area, Stage } from "./schema/program.ts";
import type { Part } from "./schema/work.ts";

/** An identifier defined by a document. `id` is the full identifier, such as `work/edition/part`. */
export interface Definition {
  kind: EntityKind;
  id: string;
  path: Path;
}

/** Lists every identifier that a document defines, nested ones included. */
export function definitionsOf(document: ContentDocument): Definition[] {
  switch (document.kind) {
    case "work":
      return [
        { kind: "work", id: document.id, path: ["id"] },
        ...document.editions.flatMap((edition, index): Definition[] => {
          const owner = `${document.id}/${edition.id}`;
          return [
            { kind: "edition", id: owner, path: ["editions", index, "id"] },
            ...parts(edition.contents, owner, ["editions", index, "contents"]),
          ];
        }),
      ];
    case "concepts":
      return document.concepts.map(({ id }, index) => ({ kind: "concept", id, path: ["concepts", index, "id"] }));
    case "dimensions":
      return document.dimensions.map(({ id }, index) => ({ kind: "dimension", id, path: ["dimensions", index, "id"] }));
    case "program":
      return [
        { kind: "program", id: document.id, path: ["id"] },
        ...areas(document.areas, document.id, ["areas"]),
        ...stages(document.route?.stages, document.id, ["route", "stages"]),
        ...(document.alternativeRoutes ?? []).flatMap((route, index): Definition[] => [
          { kind: "route", id: `${document.id}/${route.id}`, path: ["alternativeRoutes", index, "id"] },
          ...stages(route.stages, document.id, ["alternativeRoutes", index, "stages"]),
        ]),
      ];
    case "activity":
      return [
        { kind: "activity", id: document.id, path: ["id"] },
        ...(document.prompts ?? []).map(({ id }, index): Definition => ({
          kind: "prompt", id: `${document.id}/${id}`, path: ["prompts", index, "id"],
        })),
      ];
    case "exercise":
      return [{ kind: "exercise", id: document.id, path: ["id"] }];
    case "evaluation":
      return [
        { kind: "evaluation", id: document.id, path: ["id"] },
        ...document.questions.map(({ id }, index): Definition => ({
          kind: "question", id: `${document.id}/${id}`, path: ["questions", index, "id"],
        })),
      ];
    case "changes":
      return [];
  }
}

function parts(list: readonly Part[] = [], owner: string, path: Path): Definition[] {
  return list.flatMap((part, index) => [
    { kind: "part", id: `${owner}/${part.id}`, path: [...path, index, "id"] },
    ...parts(part.parts, owner, [...path, index, "parts"]),
  ]);
}

function areas(list: readonly Area[] = [], owner: string, path: Path): Definition[] {
  return list.flatMap((area, index) => [
    { kind: "area", id: `${owner}/${area.id}`, path: [...path, index, "id"] },
    ...areas(area.areas, owner, [...path, index, "areas"]),
  ]);
}

function stages(list: readonly Stage[] = [], owner: string, path: Path): Definition[] {
  return list.flatMap(({ id, phases = [] }, index): Definition[] => [
    { kind: "stage", id: `${owner}/${id}`, path: [...path, index, "id"] },
    ...phases.map((phase, at): Definition => ({ kind: "phase", id: `${owner}/${phase.id}`, path: [...path, index, "phases", at, "id"] })),
  ]);
}
