import { useEffect, useState } from "react";
import type { StudyReader, SummaryAnswer, TextsAnswer } from "../saving/reader.ts";
import type { Saving } from "../saving/view.ts";

/** How far back the home looks: the weeks that it shows, and some more. */
const LOOK_BACK_MS = 60 * 24 * 60 * 60 * 1000;
const DOUBTS = 3;

/** What the service counts, and the last doubts that are not solved. */
export interface Summary { programs: SummaryAnswer["programs"]; doubts: TextsAnswer["texts"] }

/** Asked again each time that the saving changes, unless something is being saved, while `isWanted`. `unknown` is that the service does not answer now. */
export function useSummary(reader: StudyReader, isWanted: boolean, saving: Saving): Summary | "asking" | "unknown" {
  const [known, setKnown] = useState<Summary | "asking" | "unknown">("asking");
  useEffect(() => {
    if (!isWanted || saving === "saving") return;
    let isCurrent = true;
    void Promise.all([reader.summary(Date.now() - LOOK_BACK_MS), reader.texts({ kind: "doubt", open: "true", limit: DOUBTS })]).then(([summary, doubts]) => {
      if (isCurrent) setKnown(summary.kind === "ok" && doubts.kind === "ok" ? { programs: summary.value.programs, doubts: doubts.value.texts } : "unknown");
    });
    return () => { isCurrent = false; };
  }, [reader, isWanted, saving]);
  return known;
}
