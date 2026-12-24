import { useState } from "react";
import type { Place } from "../study/address.ts";
import { phaseOfSubject } from "../study/route.ts";
import type { Program, Subject } from "../study/study-session.ts";

/** The parts of the route that are unfolded: stages and phases, by their identifiers. */
export interface Unfolded { open: ReadonlySet<string>; onUnfold: (parts: ReadonlySet<string>) => void }

/** At first, where one is. What comes in an address is open too, until the person moves something. It stays so when one goes and comes back. */
export function useUnfolded(program: Program | undefined, now: Subject | null, place: Place, path: string): Unfolded {
  /** `since` is in which address the person moved them last. */
  const [unfolded, unfold] = useState<{ parts: ReadonlySet<string>; since: string } | null>(null);
  const stages = program?.stages ?? [];
  const part = place.screen === "route" ? place.part : null;
  const partStage = part === null ? null : stages.find(({ id, phases }) => id === part || phases.some((each) => each.id === part))?.id;
  const lookedPhase = program === undefined || now === null ? null : phaseOfSubject(program, now);
  const lookedStage = stages.find(({ phases }) => phases.some((each) => each === lookedPhase))?.id;
  const isSettled = unfolded !== null && unfolded.since === path;
  return {
    open: new Set([...unfolded?.parts ?? [lookedStage, lookedPhase?.id], ...(isSettled ? [] : [part, partStage])].filter((id) => id != null)),
    onUnfold: (parts) => unfold({ parts, since: path }),
  };
}
