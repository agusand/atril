import { useEffect, useState, useSyncExternalStore, type JSX, type KeyboardEvent } from "react";
import { subjectOfReference } from "../saving/translate.ts";
import { useBench } from "../shell/bench.ts";
import { Icon } from "../shell/Icon.tsx";
import { Safe } from "../shell/Safe.tsx";
import { Button, Tool } from "../shell/Tool.tsx";
import { PHONE, useMedia } from "../shell/use-media.ts";
import { everyNotebookOf } from "../study/route.ts";
import { sessionOf } from "../study/studies.ts";
import { texts } from "../texts.ts";
import { asksOf } from "./asks.ts";
import { Composer, LeftUnsent } from "./Composer.tsx";
import { Conversation } from "./Conversation.tsx";
import { goToTutor, PANEL } from "./focus.ts";
import { canAsk } from "./live.ts";
import { Past } from "./Past.tsx";
import { kindOf, type Spot } from "./spot.ts";
import type { Talk, TalkView } from "./talk.ts";

const words = texts.tutor;

/** The tutor, beside what one is doing. It stays while one moves, and what one was writing in it stays when it closes. */
export function Panel({ talk }: { talk: Talk }): JSX.Element {
  const { programs, view: { studies } } = useBench();
  const view = useSyncExternalStore(talk.subscribe, () => talk.view);
  const [isCopying, copy] = useState(false);
  const isSheet = useMedia(PHONE);
  const { mode, spot, conversation, messages, live, unsent } = view;
  const { standing } = talk;
  const subject = spot === null ? null : subjectOfReference(everyNotebookOf(programs), spot.about) ?? null;

  useEffect(() => {
    const opener = document.activeElement;
    goToTutor();
    // Whoever closes it goes on where they were, unless they are already somewhere else.
    return () => { if (document.activeElement === document.body && opener instanceof HTMLElement) opener.focus({ preventScroll: true }); };
  }, []);

  const press = (event: KeyboardEvent): void => {
    const { key } = event;
    if (key === "Escape") talk.close();
    // The book behind turns its pages with the arrows.
    if (key === "Escape" || key === "ArrowLeft" || key === "ArrowRight") event.stopPropagation();
  };
  // Without connection one can go on writing. When there is nobody to ask, there is nowhere to write.
  const canWrite = canAsk(standing) || standing === "asking" || standing === "lost";
  const hasWork = subject !== null && spot !== null && sessionOf(subject, studies).written[spot.about] !== undefined;
  return (
    <aside className="tutor" id={PANEL} tabIndex={-1} aria-label={words.title} onKeyDown={press}
      // The sheet covers what a link leads to.
      onClick={({ target }) => { if (isSheet && target instanceof Element && target.closest("a") !== null) talk.close(); }}>
      <header>
        <h2>{words.title}</h2>
        {canAsk(standing) && (mode === "list" || messages.length > 0) && <Tool icon="more" tip={words.begin} side="left" onClick={() => { talk.begin(); goToTutor(); }} />}
        <Tool icon="past" tip={words.list} side="left" aria-pressed={mode === "list"} onClick={() => (mode === "list" ? talk.backToTalk() : void talk.showList())} />
        <Tool icon="close" tip={words.close} keys="Esc" side="left" onClick={() => talk.close()} />
      </header>
      {mode === "list" ? <Past talk={talk} view={view} /> : (
        <>
          {spot !== null && canWrite && <Sees spot={spot} isBrief={messages.length > 0} onCopy={() => copy(true)} />}
          <Availability talk={talk} view={view} />
          {(canWrite || messages.length > 0) && <Safe of={conversation} otherwise={<p className="cannot-show">{words.cannotShow}</p>}><Conversation talk={talk} view={view} /></Safe>}
          {live === null && unsent === null && canAsk(standing) && spot !== null && (
            <div className="asks">{asksOf(kindOf(spot), hasWork, messages.length === 0).map(({ name, text, isBeginning }) => (
              <button key={name} type="button" onClick={() => { goToTutor(); if (isBeginning === true) void talk.offer(text, spot); else void talk.say(text); }}>{name}</button>
            ))}</div>
          )}
          {canWrite ? <Composer talk={talk} view={view} isCopying={isCopying} onCopying={copy} /> : <LeftUnsent talk={talk} view={view} subject={subject} />}
        </>
      )}
    </aside>
  );
}

/** What the tutor has in front, and what it has not: the book is on paper, and there one can help it. */
function Sees({ spot, isBrief, onCopy }: { spot: Spot; isBrief: boolean; onCopy: () => void }): JSX.Element {
  // Once one is talking, the room is for the conversation.
  if (isBrief) return <div className="sees"><p><Icon name="eye" size={14} /><span>{words.sees.knows} <b>{spot.title}</b>. <b>{words.sees.not}</b> {words.unseen}</span></p></div>;
  return (
    <div className="sees">
      <p><Icon name="eye" size={14} /><span><b>{words.sees.label}</b> {words.seen[kindOf(spot)](spot.title)}</span></p>
      <p><Icon name="unseen" size={14} /><span><b>{words.sees.not}</b> {words.unseen} <button type="button" className="more-link" onClick={onCopy}>{words.copy}</button> {words.copyWhy}</span></p>
    </div>
  );
}

/** Whether one can ask now and, if not, why and what to do. When all is well it says nothing. */
function Availability({ talk, view: { state, live, conversation } }: { talk: Talk; view: TalkView }): JSX.Element | null {
  const { standing } = talk;
  const problem = state?.problem ?? null;
  if (live !== null && live.asked.conversation !== conversation) return <div className="availability" role="status"><p>{words.inAnother}</p><Button onClick={() => void talk.show(live.asked.conversation)}>{words.goThere}</Button></div>;
  const retry = <Button icon="again" onClick={() => void talk.prepare()}>{words.retry}</Button>;
  switch (standing) {
    case "ready": case "asking": return live !== null || state?.answering == null ? null
      : <div className="availability" role="status"><p>{words.elsewhere}</p><Button icon="stop" onClick={() => void talk.cutOther()}>{words.cutOther}</Button></div>;
    case "starting": return live === null ? <div className="availability" role="status"><p>{words.starting}</p></div> : null;
    case "doubtful": return <div className="availability" role="status"><p>{problem?.message} {words.doubtful}</p></div>;
    case "lost": return <div className="availability" role="status"><p>{words.lost}</p>{retry}</div>;
    case "none": case "off": case "stopped": return (
      <div className="no-tutor" role="status">
        <Icon name="unplugged" size={20} />
        <h3>{words.offTitle}</h3>
        <p>{standing === "none" ? words.noTutor : problem?.message}</p>
        {problem !== null && words.whatToDo[problem.code] !== undefined && <p>{words.whatToDo[problem.code]}</p>}
        {standing === "stopped" && retry}
      </div>
    );
  }
}
