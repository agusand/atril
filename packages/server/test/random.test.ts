import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { JournalEntry, Study } from "../src/index.ts";
import { base, changeId, changes, contentOf, ready, shown, stamp, task, type Files, type Outcome } from "./fixtures.ts";

// Random steps with fixed seeds, checked against rules written in another way. STUDY_SCENARIOS asks for more of them.
const SCENARIOS = Number(process.env["STUDY_SCENARIOS"] ?? 12);
const STATUSES = ["pending", "completed"];

/** Mulberry32: the same seed always gives the same numbers. */
function random(seed: number) {
  let state = seed;
  const next = () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32;
  };
  return {
    chance: (probability: number) => next() < probability,
    below: (limit: number) => Math.floor(next() * limit),
    pick<T>(items: readonly T[]): T {
      const item = items[Math.floor(next() * items.length)];
      assert.ok(item !== undefined, "nothing to pick from");
      return item;
    },
  };
}

/** What the activities of the fixtures need. */
const catalogue: Files = { "book.yaml": base["catalogue/book.yaml"], "concepts.yaml": base["catalogue/concepts.yaml"] };

const activities = (ids: readonly string[]): Files => ({
  "programs/physics/program.yaml": contentOf.program("physics", ids),
  ...Object.fromEntries(ids.map((id) => [`${id}.yaml`, contentOf.activity(id)])),
});

describe("journal and current state", () => {
  it("agree after many random changes and undos", async (t) => {
    const ids = ["a", "b", "c"];
    const { study } = await ready(t, { ...catalogue, ...activities(ids) });
    const { chance, below, pick } = random(20261223);
    /** What each thing has: its status and which change left it so. */
    interface Version { status: string | null; setBy: number }
    const nothing: Version = { status: null, setBy: 0 };
    const now = new Map(ids.map((id) => [id, nothing]));
    const made: { id: string; before: Version; after: Version }[] = [];
    let refusals = 0;

    for (let step = 1; step <= 300; step += 1) {
      const target = made[made.length - 1 - below(Math.min(6, made.length))];
      if (target !== undefined && chance(0.5)) {
        const isCurrent = now.get(target.id)?.setBy === target.after.setBy;
        const result = study.undo({ ...stamp(made.length + 1), undoes: changeId(made.indexOf(target) + 1) });
        assert.equal(result.ok, isCurrent, `step ${step}`);
        if (!isCurrent) { refusals += 1; continue; }
        accept(target.id, target.after, target.before);
      } else {
        const id = pick(ids);
        const status = pick(STATUSES);
        assert.ok(study.record({ ...stamp(made.length + 1), ...task(id, status) }).ok);
        accept(id, now.get(id) ?? nothing, { status, setBy: made.length + 1 });
      }
      for (const id of ids) assert.deepEqual(shown(study, "physics", `activity:${id}`).value, valueOf(now.get(id)), `step ${step}`);
    }

    function accept(id: string, before: Version, after: Version) {
      made.push({ id, before, after });
      now.set(id, after);
    }
    function valueOf(version: Version | undefined) {
      return version === undefined || version.status === null ? null : { status: version.status };
    }
    const history = study.history({ limit: 1000 }).reverse();
    assert.deepEqual(
      history.map(({ seq, reference, oldValue, newValue }) => ({ seq, reference, oldValue, newValue })),
      made.map(({ id, before, after }, index) => ({
        seq: index + 1, reference: `activity:${id}`, oldValue: valueOf(before), newValue: valueOf(after),
      })),
    );
    assert.ok(refusals > 20 && history.some(({ undoes }) => undoes !== null));
  });
});

describe("carrying over through random changes of the content", () => {
  for (let seed = 1; seed <= SCENARIOS; seed += 1) {
    it(`shows only what every way there says, and loses nothing (seed ${seed})`, async (t) => {
      const { chance, below, pick } = random(seed);
      const ledger: Outcome[] = [];
      let current = ["n1", "n2", "n3"];
      let names = 3;
      let number = 0;
      /** What led to the subject of each change in the content that its client was showing. */
      const seen: Seen = new Map();
      const contents: string[] = [];
      /** The old identifiers that had a decision. */
      const judged: string[] = [];
      /** Most clients show the content in use. The others show an older one, or do not say which. */
      const client = (subject: string) => {
        const now = study.content.fingerprint() ?? "";
        const contentFingerprint = chance(0.7) ? now : pick(["", ...contents]);
        const knows = contentFingerprint === now;
        seen.set(number, new Set(knows ? waysTo(subject, ledger).flatMap(({ nodes }) => nodes) : []));
        return contentFingerprint === "" ? {} : { contentFingerprint };
      };
      const { study, write } = await ready(t, { ...catalogue, ...activities(current) });

      for (let step = 0; step < 20; step += 1) {
        const suggestion = study.suggestions().find(() => chance(0.5));
        const action = chance(0.45) ? "record" : suggestion !== undefined && chance(0.5) ? "decide" : "evolve";
        if (action === "record" && current.length > 0) {
          number += 1;
          // A device that was offline can still speak of an old identifier.
          const gone = chance(0.5) && judged.length > 0 ? judged : ledger.map(({ from }) => from.replace("activity:", ""));
          const id = gone.length > 0 && chance(0.4) ? pick(gone) : pick(current);
          assert.ok(study.record({ ...stamp(number), ...client(`activity:${id}`), ...task(id, pick(STATUSES)) }).ok);
        } else if (action === "decide" && suggestion !== undefined) {
          number += 1;
          judged.push(suggestion.reference.replace("activity:", ""));
          const successor = suggestion.successors[0]?.reference ?? null;
          const decision = successor === null || suggestion.reason === "already-recorded" ? "declined" : pick(["accepted", "declined"]);
          const request = { field: "succession", reference: suggestion.reference, successor, value: { decision } };
          assert.ok(study.record({ ...stamp(number), ...client(successor ?? suggestion.reference), ...request }).ok);
          assert.ok(!study.suggestions().some(({ reference, successors }) =>
            reference === suggestion.reference && (successor === null || successors.some((left) => left.reference === successor))));
        } else if (current.length > 0) {
          contents.push(study.content.fingerprint() ?? "");
          const old = pick(current);
          const others = current.filter((id) => id !== old);
          const targets = new Set<string>();
          for (let count = below(5) === 0 ? 0 : 1 + below(2); count > 0; count -= 1) {
            targets.add(others.length > 0 && chance(0.4) ? pick(others) : `n${(names += 1)}`);
          }
          const to = [...targets].map((id) => [`activity:${id}`, chance(0.75) ? "full" : "partial"] as const);
          ledger.push({ from: `activity:${old}`, to });
          current = [...new Set([...others, ...targets])];
          write({ ...activities(current), [`${old}.yaml`]: undefined, "changes.yaml": changes(...ledger) });
          assert.deepEqual(await study.content.refresh(), { status: "rebuilt" });
        }
        check(study, ledger, current, seen);
      }
    });
  }
});

/** By the `seq` of each change. */
type Seen = Map<number, ReadonlySet<string>>;

/** Compares what is shown with the ways that lead to each identifier, all of them written out. */
function check(study: Study, ledger: readonly Outcome[], current: readonly string[], seen: Seen): void {
  const history = study.history({ limit: 1000 }).reverse();
  const last = new Map(history.filter(({ field }) => field === "activity").map((entry) => [entry.reference, entry]));
  const seqOf = (node: string) => last.get(node)?.seq ?? Infinity;
  /** The last decision about each value and successor, if the value did not change after it. */
  const decisions = [...new Map(history.flatMap((entry) =>
    entry.field === "succession" ? [[`${entry.reference} ${entry.successor}`, entry] as const] : [])).values()]
    .filter(({ seq, reference }) => seq > seqOf(reference));
  const decided = (node: string, successor: string | undefined, wanted: string) =>
    decisions.some(({ reference, successor: to, newValue }) => reference === node && to === successor && newValue?.decision === wanted);
  const isSame = (one: unknown, other: unknown) => JSON.stringify(one) === JSON.stringify(other);
  const suggestions = study.suggestions();
  const explain = (text: string) => `${text}: ${JSON.stringify({ ledger, history })}`;

  /** Whether the learner put something else in place of this value at a following identifier, knowing that it led there. */
  const isReplacedAt = (next: string, node: string): boolean => {
    const own = last.get(next);
    if (own !== undefined) {
      return isSame(own.newValue, last.get(node)?.newValue) || (own.seq > seqOf(node) && seen.get(own.seq)?.has(node) === true);
    }
    const accepted = decisions.filter(({ successor, newValue }) => successor === next && newValue?.decision === "accepted");
    return accepted.some(({ reference, seq }) => reference !== node && (
      isSame(last.get(reference)?.newValue, last.get(node)?.newValue) || (seq > seqOf(node) && seen.get(seq)?.has(node) === true)));
  };

  for (const id of current) {
    const target = `activity:${id}`;
    const { value, carriedFrom } = shown(study, "physics", target);
    const ways = waysTo(target, ledger);
    if (last.has(target)) {
      assert.deepEqual({ value, carriedFrom }, { value: last.get(target)?.newValue, carriedFrom: [] });
    } else if (!decisions.some(({ reference }) => ways.some((way) => way.nodes.includes(reference)))) {
      // No decision stands on the way: what is shown must be the last thing recorded on every way, with nothing in doubt after it.
      const says = ways.map((way) => lastOn(way, last));
      const [first] = says;
      const expected = first !== undefined && says.every((said) => said !== null && isSame(said, first)) ? first : null;
      assert.deepEqual(value, expected, explain(target));
    }
    for (const origin of carriedFrom) {
      // Nothing is promoted: after the last acceptance that stands, or after the value itself, no step is in doubt.
      const isAllowed = ways.some(({ nodes, isWhole }) => {
        const at = nodes.indexOf(origin);
        const from = nodes.findLastIndex((node, index) => index > at && decided(origin, node, "accepted"));
        return at >= 0 && isWhole.slice(Math.max(at, from)).every(Boolean);
      });
      assert.ok(isAllowed && isSame(value, last.get(origin)?.newValue), explain(`${origin} is promoted to ${target}`));
    }
    for (const { nodes } of ways) {
      for (const [index, node] of nodes.slice(0, -1).entries()) {
        const entry = last.get(node);
        if (entry === undefined) continue;
        const later = nodes.slice(index + 1);
        const isAccountedFor = carriedFrom.includes(node) ||
          suggestions.some(({ reference, successors }) => reference === node && successors.some((left) => left.reference === target)) ||
          later.some((next) => decided(node, next, "declined") || isReplacedAt(next, node));
        assert.ok(isAccountedFor, explain(`${node} is lost on its way to ${target}`));
      }
    }
  }
}

interface Way {
  nodes: readonly string[];
  /** Whether each step after a node carries everything to only one successor. */
  isWhole: readonly boolean[];
}

function waysTo(target: string, ledger: readonly Outcome[]): Way[] {
  const steps = ledger.flatMap(({ from, to }) =>
    to.filter(([successor]) => successor === target).map(([, equivalence]) => ({ from, isWhole: to.length === 1 && equivalence === "full" })));
  if (steps.length === 0) return [{ nodes: [target], isWhole: [] }];
  return steps.flatMap(({ from, isWhole }) =>
    waysTo(from, ledger).map((way) => ({ nodes: [...way.nodes, target], isWhole: [...way.isWhole, isWhole] })));
}

function lastOn({ nodes, isWhole }: Way, last: ReadonlyMap<string, JournalEntry>): unknown {
  const at = nodes.findLastIndex((node) => last.has(node));
  return at >= 0 && isWhole.slice(at).every(Boolean) ? last.get(nodes[at] ?? "")?.newValue ?? null : null;
}
