import { useState, type JSX } from "react";
import { Fold } from "../shell/Fold.tsx";
import { Tool } from "../shell/Tool.tsx";
import { texts } from "../texts.ts";
import type { Sent } from "./live.ts";

const words = texts.tutor;

/** Everything that went out with a question, for whoever asks. `sent` is null when this page does not know it. */
export function SentParts({ sent }: { sent: Sent | null }): JSX.Element {
  if (sent === null) return <Fold name={words.sentTitle}><p>{words.sentUnknown}</p></Fold>;
  return (
    <Fold name={words.sentTitle}>
      <p>{words.sentWhat}</p>
      <dl className="sent-parts">{sent.parts.map((part) => <Part key={part.name} {...part} />)}</dl>
      <h4>{words.addedTitle}</h4>
      <p>{sent.addedByClaude}</p>
    </Fold>
  );
}

/** What the person did not open yet stays covered until they say so. */
function Part({ name, text, isPrivate, isCut }: Sent["parts"][number]): JSX.Element {
  const [isShown, show] = useState(!isPrivate);
  return (
    <div>
      <dt>{name}</dt>
      <dd>
        {isShown ? <p className="as-sent">{text}</p> : <><p className="faint">{words.isPrivate}</p><Tool icon="eye" onClick={() => show(true)}>{words.showPrivate}</Tool></>}
        {isCut && <p className="faint">{words.isCut}</p>}
      </dd>
    </div>
  );
}
