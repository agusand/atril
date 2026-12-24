import { useLayoutEffect, useRef, useState, type JSX } from "react";
import { Icon, type IconName } from "../shell/Icon.tsx";
import { Tool } from "../shell/Tool.tsx";
import { keyOf } from "../study/studies.ts";
import type { Subject } from "../study/study-session.ts";
import { texts } from "../texts.ts";
import { Copies } from "./Copies.tsx";
import type { Keeper } from "./keeper.ts";
import type { Saving, View, Waiting } from "./view.ts";

const words = texts.saving;
const icons = { none: "unsaved", saved: "saved", saving: "saving", offline: "unsaved", attention: "attention" } as const satisfies Record<Saving, IconName>;
/** How long it goes on saying that it is saving after it was saved, so that the word does not blink. */
const REST_MS = 900;

interface Props { keeper: Keeper; view: View; subjects: readonly Subject[] }

/** Whether what one does is saved, without asking for attention while all goes well, and what there is to know about it. */
export function Saved({ keeper, view, subjects }: Props): JSX.Element {
  const drawer = useRef<HTMLDialogElement>(null);
  const [isOpen, setOpen] = useState(false);
  const state = useCalm(view.saving);
  const open = (): void => {
    void keeper.lookAtCopies();
    drawer.current?.showModal();
    setOpen(true);
  };
  return (
    <>
      <button type="button" className="tool keeping" data-state={state} aria-haspopup="dialog" aria-expanded={isOpen} aria-label={words.about(words.state[state])} onClick={open}>
        <Icon name={icons[state]} /><span>{words.state[state]}</span>
      </button>
      {/* Only what changes something for the person is said aloud. */}
      <span className="visually-hidden" role="status">{state === "offline" || state === "attention" ? words.explained[state] : ""}</span>
      <dialog ref={drawer} className="hand" aria-labelledby="keeping-title" onClose={() => setOpen(false)} onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
        <div className="hand-inside">
          <header>
            <h2 id="keeping-title">{words.title}</h2>
            <Tool icon="close" tip={texts.hand.close} className="icon-only" onClick={() => drawer.current?.close()} />
          </header>
          <p className="lead">{words.explained[state]}</p>
          <Problems keeper={keeper} view={view} subjects={subjects} />
          {state !== "none" && view.copies !== null && <Copies copies={view.copies} keeper={keeper} />}
          {state !== "none" && <section className="kept-here"><h3>{words.hereTitle}</h3><p>{words.here}</p></section>}
        </div>
      </dialog>
    </>
  );
}

/** What is not saved is said at once. That it is saved can wait a moment: it is late, but never false. */
function useCalm(saving: Saving): Saving {
  const [isResting, setResting] = useState(false);
  const last = useRef(saving);
  useLayoutEffect(() => {
    const wasSaving = last.current === "saving";
    last.current = saving;
    if (saving !== "saved" || !wasSaving) return setResting(false);
    setResting(true);
    const timer = setTimeout(() => setResting(false), REST_MS);
    return () => clearTimeout(timer);
  }, [saving]);
  return saving === "saved" && isResting ? "saving" : saving;
}

/** What was not accepted, whole, so that nothing is lost although it is never accepted. */
function Problems({ keeper, view: { waiting, isShelfFull, isShelfSilent, isBroken }, subjects }: Props): JSX.Element | null {
  const refused = waiting.filter(({ problem }) => problem !== null);
  if (refused.length === 0 && !isShelfFull && !isShelfSilent && !isBroken) return null;
  return (
    <section className="problems">
      {isShelfFull && <p>{words.shelfFull}</p>}
      {isShelfSilent && <p>{words.shelfSilent}</p>}
      {isBroken && <p>{words.broken}</p>}
      <ul>{refused.map((change) => (
        <li key={change.id}>
          <h3>{subjects.find((subject) => keyOf(subject) === change.activity)?.title ?? (change.problem === "unreadable" ? words.unreadableTitle : words.unknownStep)}</h3>
          <Refused change={change} />
          <Discard onDiscard={() => keeper.discard(change.id)} />
        </li>
      ))}</ul>
      {(isShelfFull || isBroken || refused.some(({ problem }) => problem !== "unreadable")) && <button type="button" className="outlined" onClick={() => keeper.retry()}>{words.retry}</button>}
    </section>
  );
}

function Refused({ change: { text, problem } }: { change: Waiting }): JSX.Element {
  return (
    <>
      <p>{problem === "unreadable" ? words.unreadable : `${text === null ? words.aMark : words.aText} ${words.because(problem ?? "")}`}</p>
      {text !== null && <p className={problem === "unreadable" ? "raw" : "my-words"}>{text}</p>}
    </>
  );
}

function Discard({ onDiscard }: { onDiscard: () => void }): JSX.Element {
  const [asking, setAsking] = useState(false);
  if (!asking) return <Tool icon="close" onClick={() => setAsking(true)}>{words.discard}</Tool>;
  return (
    <div className="asking" role="group" aria-label={words.discard}>
      <p role="status">{words.willDiscard}</p>
      <button type="button" className="outlined" onClick={onDiscard}>{words.discardIt}</button>
      <button type="button" className="outlined" autoFocus onClick={() => setAsking(false)}>{words.keepIt}</button>
    </div>
  );
}
