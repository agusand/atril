// A separate process that records changes until it finishes or is killed. It prints each one once it is stored.
import { openStudy } from "../src/index.ts";

const [dataDirectory = "", contentDirectory = "", prefix = "", count = "0"] = process.argv.slice(2);
const study = openStudy({ dataDirectory, contentDirectory });
for (let number = 1; number <= Number(count); number += 1) {
  const result = study.record({
    changeId: `${prefix}-0000-4000-8000-${String(number).padStart(12, "0")}`, deviceId: `${prefix}-0000-4000-8000-000000000000`,
    occurredAt: Date.now(), field: "reading", reference: "part:book/first/ch1", value: { status: "in-progress", page: `${prefix[0]}${number}` },
  });
  if (!result.ok) throw new Error(result.refusal.message);
  process.stdout.write(`${result.change.seq}\n`);
}
study.close();
