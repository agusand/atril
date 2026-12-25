import { useId, useState, type JSX, type KeyboardEvent } from "react";
import { useBench } from "../shell/bench.ts";
import { Icon } from "../shell/Icon.tsx";
import { Button, Tool } from "../shell/Tool.tsx";
import { useMedia } from "../shell/use-media.ts";
import type { Notebook } from "../study/study-session.ts";
import { texts } from "../texts.ts";
import { FIELD } from "./focus.ts";
import { canAsk } from "./live.ts";
import { composed, emptyDraft } from "./question.ts";
import type { Talk, TalkView } from "./talk.ts";

const words = texts.tutor;

interface Props { talk: Talk; view: TalkView; isCopying: boolean; onCopying: (isCopying: boolean) => void }

/** Where one writes, with the paragraph of the book if there is one. It is only emptied by sending it, or by the person. */
export function Composer({ talk, view: { draft, live, unsent, conversation, reading }, isCopying, onCopying }: Props): JSX.Element {
  const passage = useId();
  // On a screen that is touched, Enter is for another line.
  const hasKeyboard = useMedia("(hover: hover)");
  const canSend = composed(draft) !== "" && reading === "known" && unsent?.asked.conversation !== conversation && canAsk(talk.standing);
  const send = (): void => {
    if (canSend && live === null) onCopying(false);
    void talk.send();
  };
  const press = (event: KeyboardEvent, isLine: boolean): void => {
    const { key, shiftKey, ctrlKey, nativeEvent } = event;
    if (key !== "Enter" || nativeEvent.isComposing || shiftKey || !(ctrlKey || (hasKeyboard && isLine))) return;
    event.preventDefault();
    send();
  };
  const hasPassage = isCopying || draft.passage !== "";
  return (
    <form className="composer" onSubmit={(event) => { event.preventDefault(); send(); }}>
      {hasPassage && (
        <div className="passage">
          <div><label htmlFor={passage}>{words.passage}</label><Tool icon="close" tip={words.withoutPassage} side="left" onClick={() => { talk.write({ passage: "" }); onCopying(false); }} /></div>
          <textarea id={passage} rows={3} autoFocus={isCopying} spellCheck={false} placeholder={words.passagePlaceholder} value={draft.passage}
            onChange={({ target }) => talk.write({ passage: target.value })} onKeyDown={(event) => press(event, false)} />
        </div>
      )}
      <div className="asking-field">
        <textarea id={FIELD} rows={2} aria-label={words.field} placeholder={words.placeholder} value={draft.text} onChange={({ target }) => talk.write({ text: target.value })} onKeyDown={(event) => press(event, true)} />
        {live === null ? <button type="submit" className="tool send" aria-label={words.send} disabled={!canSend}><Icon name="send" /></button>
          : <button type="button" className="tool send" aria-label={words.cut} onClick={() => void talk.cut()}><Icon name="stop" /></button>}
      </div>
      {!hasPassage && <Tool icon="paper" onClick={() => onCopying(true)}>{words.addPassage}</Tool>}
    </form>
  );
}

/** What one was writing when there is nobody to ask: it can become a note of this place. */
export function LeftUnsent({ talk, view: { draft, spot }, subject }: { talk: Talk; view: TalkView; subject: Notebook | null }): JSX.Element | null {
  const { record } = useBench();
  const [isKept, setKept] = useState(false);
  const text = composed(draft);
  if (isKept) return <p className="left-unsent" role="status">{words.inNotes(spot?.title ?? "")}</p>;
  if (text === "") return null;
  const keep = (): void => {
    if (subject === null) return;
    record(subject, { type: "note", id: crypto.randomUUID(), text });
    talk.write(emptyDraft);
    setKept(true);
  };
  return <div className="left-unsent"><p className="faint">{words.waitingText}</p><p className="my-words">{text}</p>{subject !== null && <Button icon="note" onClick={keep}>{words.keepText}</Button>}</div>;
}
