import { useState, type JSX } from "react";
import type { ConversationMessage } from "server/protocol";
import { Written } from "../notes/Written.tsx";
import { useBench } from "../shell/bench.ts";
import { nameOf } from "../shell/places.ts";
import { Button, Tool } from "../shell/Tool.tsx";
import { NOTES } from "../study/address.ts";
import type { Notebook } from "../study/study-session.ts";
import { texts } from "../texts.ts";
import { Answer } from "./Answer.tsx";
import { goToTutor } from "./focus.ts";
import type { Sent } from "./live.ts";
import { partsOf } from "./question.ts";
import { SentParts } from "./SentParts.tsx";

const words = texts.tutor;

export function Question({ text }: { text: string }): JSX.Element {
  const { passage, text: asked } = partsOf(text);
  return (
    <div className="question">
      <span className="visually-hidden">{words.you}</span>
      {passage !== "" && <blockquote><p className="faint">{words.copied}</p><Written text={passage} /></blockquote>}
      {asked !== "" && <Written text={asked} />}
    </div>
  );
}

interface Props {
  message: Extract<ConversationMessage, { by: "tutor" }>;
  /** Where its notes go, or null when what it was about has none. */
  subject: Notebook | null;
  /** What went with its question, or null when this page does not know it. */
  sent: Sent | null;
  /** Null when nothing can go on from here. */
  onGoOn: (() => void) | null;
}

/** What the tutor said, how it ended, and what can be done with it. */
export function Reply({ message: { text, ending, attempts }, subject, sent, onGoOn }: Props): JSX.Element {
  const { record, to } = useBench();
  const [keeping, keep] = useState<"no" | "choosing" | "kept">("no");
  const choice = subject === null || keeping !== "choosing" ? undefined : {
    onCancel: () => { keep("no"); goToTutor(); },
    onKeep: (note: string) => { record(subject, { type: "note", id: crypto.randomUUID(), text: note }); keep("kept"); goToTutor(); },
  };
  return (
    <div className="reply">
      <span className="visually-hidden">{words.tutor}</span>
      {text === "" ? <p className="soft">{words.nothingSaid}</p> : <Answer text={text} keeping={choice} />}
      {ending !== "complete" && <p className="ending">{words.endings[ending]} {onGoOn !== null && text !== "" && <Button kind="quiet" onClick={onGoOn}>{words.goOn}</Button>}</p>}
      {/de memoria/i.test(text) && <p className="faint">{words.fromMemory}</p>}
      <Attempts attempts={attempts} />
      <div className="about-reply">
        {subject !== null && text !== "" && (keeping === "no" ? <Tool icon="note" onClick={() => keep("choosing")}>{words.toNote}</Tool>
          : keeping === "kept" && <p className="faint" role="status">{words.inNotes(nameOf(subject))} <a {...to(NOTES)}>{words.seeNotes}</a></p>)}
        <SentParts sent={sent} />
      </div>
    </div>
  );
}

/** Something asked of the tutor what it cannot do. It did not happen, so it is told without alarm. */
export function Attempts({ attempts }: { attempts: readonly string[] }): JSX.Element | null {
  if (attempts.length === 0) return null;
  return (
    <div className="attempts">
      <p>{words.attempts(attempts.length)}:</p>
      <ul>{attempts.map((what, i) => <li key={i}>{what}</li>)}</ul>
      <p className="faint">{words.attemptsWhy}</p>
    </div>
  );
}
