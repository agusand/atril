import { useState, type JSX } from "react";
import { aheadOf, type BackupsAnswer } from "server/protocol";
import { Icon } from "../shell/Icon.tsx";
import { Tool } from "../shell/Tool.tsx";
import { texts } from "../texts.ts";
import { awayOf, failureOf, lastCopyOf, newerOf } from "./copies-state.ts";
import type { Keeper } from "./keeper.ts";

const words = texts.copies;

type Ahead = NonNullable<ReturnType<typeof aheadOf>>;
interface Props { copies: BackupsAnswer; keeper: Keeper }

/** How the copies are: when the last one was made, what is wrong, and how to put one back. */
export function Copies({ copies, keeper }: Props): JSX.Element {
  const [ahead, failure, last, away] = [aheadOf(copies), failureOf(copies), lastCopyOf(copies), awayOf(copies)];
  return (
    <section className="copies">
      <h3>{words.title}</h3>
      {away?.kind === "public" && <p><strong>{words.away(away)}</strong></p>}
      <p>{last === null ? words.none : words.last(last)}</p>
      {failure !== null && <p>{words.failed(failure.code, failure.where)}</p>}
      <NewerCopies copies={copies} />
      {away !== null && away.kind !== "public" && <p>{words.away(away)} {away.kind === "unknown" && words.awayHow}</p>}
      {ahead !== null && <AheadWarning ahead={ahead} copies={copies} keeper={keeper} />}
      {ahead === null && <details><summary className="tool"><Icon name="back" /><span>{words.recover}</span></summary><Recovering copies={copies} /></details>}
    </section>
  );
}

/** A slip on the home, only when there is something to decide or to repair. */
export function CopiesNote({ copies, keeper }: Props): JSX.Element | null {
  const [ahead, failure, away] = [aheadOf(copies), failureOf(copies), awayOf(copies)];
  const isPublic = away?.kind === "public";
  if (ahead === null && failure === null && !isPublic && newerOf(copies).length === 0) return null;
  return (
    <aside className="slip note" aria-label={words.title}>
      <div className="ahead">
        {isPublic && <p><strong>{words.away(away)}</strong></p>}
        {failure !== null && <p>{words.failed(failure.code, failure.where)}</p>}
        {ahead === null && failure?.code === "damaged" && <details><summary className="tool"><Icon name="back" /><span>{words.recover}</span></summary><Recovering copies={copies} /></details>}
        {ahead !== null && <AheadWarning ahead={ahead} copies={copies} keeper={keeper} />}
        <NewerCopies copies={copies} />
      </div>
    </aside>
  );
}

/** They are not damaged, and they can have what is nowhere else: updating is what lets one use them. */
function NewerCopies({ copies }: { copies: BackupsAnswer }): JSX.Element | null {
  const newer = newerOf(copies);
  return newer.length === 0 ? null : <p>{words.newer(newer)}</p>;
}

function AheadWarning({ ahead, copies, keeper }: { ahead: Ahead } & Props): JSX.Element {
  const [hasFailed, setFailed] = useState(false);
  const know = async (): Promise<void> => setFailed(!(await keeper.knowAbout(ahead.branch)));
  return (
    <div className="ahead">
      <p><strong>{words.ahead(ahead.time, ahead.missing)}</strong> {ahead.later > 0 && words.later(ahead.later)} {words.whatNow}</p>
      <details><summary className="tool"><Icon name="back" /><span>{words.bringBack}</span></summary><Recovering copies={copies} /></details>
      <Tool icon="saved" onClick={() => void know()}>{words.iKnow}</Tool>
      {hasFailed && <p role="status">{words.notSaid}</p>}
    </div>
  );
}

function Recovering({ copies }: { copies: BackupsAnswer }): JSX.Element {
  const [isCopied, setCopied] = useState(false);
  const { recoverCommand: command } = copies;
  return (
    <div className="recovering">
      <ol>{words.steps.map((step) => <li key={step}>{step}</li>)}</ol>
      <pre tabIndex={0}><code>{command}</code></pre>
      <Tool icon="paper" onClick={() => void navigator.clipboard.writeText(command).then(() => setCopied(true), () => setCopied(false))}>{isCopied ? words.copied : words.copy}</Tool>
      <p>{words.nothingIsDeleted}</p>
    </div>
  );
}
