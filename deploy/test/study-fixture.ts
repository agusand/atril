import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { createStudy, makeBackups, openStudy, type Study } from "../../packages/server/src/index.ts";
import { repository } from "./fixtures.ts";

const DAY_MS = 24 * 60 * 60 * 1000;

/** A real study, of which copies are made on the day that is said, counted from January 15, 2027. */
export function studyIn(data: string) {
  const contentDirectory = join(repository, "content");
  let day = 0;
  const now = () => Date.UTC(2027, 0, 15, 12) + day * DAY_MS;
  const withStudy = async (open: () => Study, work: (study: Study) => void) => {
    const study = open();
    try {
      await study.content.refresh();
      work(study);
    } finally {
      study.close();
    }
  };
  return {
    create: async () => {
      mkdirSync(data, { recursive: true });
      await withStudy(() => createStudy({ dataDirectory: data, contentDirectory, now }), () => undefined);
    },
    /** Writes texts on a day, and makes the copy of that day. Returns its name. */
    write: async (onDay: number, ...texts: string[]): Promise<string> => {
      day = onDay;
      await withStudy(() => openStudy({ dataDirectory: data, contentDirectory, now }), (study) => {
        for (const text of texts) {
          const result = study.record({
            changeId: crypto.randomUUID(), deviceId: "00000000-0000-4000-8000-00000000000a", occurredAt: now(), field: "writing",
            reference: "activity:variational.hamilton-principle", writing: crypto.randomUUID(), basedOn: null, value: { kind: "doubt", text, resolved: false },
          });
          if ("refusal" in result) throw new Error(result.refusal.message);
        }
      });
      const { main } = makeBackups({ dataDirectory: data, now });
      if (main.status === "nothing-recorded") throw new Error("Nothing is recorded.");
      return main.file;
    },
  };
}
