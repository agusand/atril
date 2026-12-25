import { Fragment, useDeferredValue, useEffect, useLayoutEffect, useRef, type JSX } from "react";
import { subjectOfReference } from "../saving/translate.ts";
import { useBench } from "../shell/bench.ts";
import { nameOf } from "../shell/places.ts";
import { Fold } from "../shell/Fold.tsx";
import { Button } from "../shell/Tool.tsx";
import { everyNotebookOf } from "../study/route.ts";
import type { Notebook } from "../study/study-session.ts";
import { texts } from "../texts.ts";
import { Answer } from "./Answer.tsx";
import { canAsk, type Live } from "./live.ts";
import { Attempts, Question, Reply } from "./Message.tsx";
import { SentParts } from "./SentParts.tsx";
import { spotOfReference } from "./spot.ts";
import { DELETED_ELSEWHERE, type Talk, type TalkView, type Unsent } from "./talk.ts";

const words = texts.tutor;
/** So near the end, in pixels, one is following what arrives. */
const NEAR = 40;

/** What was said, the last thing in sight, and what is arriving. */
export function Conversation({ talk, view }: { talk: Talk; view: TalkView }): JSX.Element {
  const { programs } = useBench();
  const { conversation, messages, reading, isGone, unsent, loose, sent, isTold } = view;
  const live = view.live?.asked.conversation === conversation ? view.live : null;
  const place = useRef<HTMLDivElement>(null);
  const isFollowing = useRef(true);
  const asked = live !== null;
  // Another conversation, or a question that was just asked, is seen from its end.
  useLayoutEffect(() => { isFollowing.current = true; }, [conversation, asked]);
  // It also grows by itself, when what draws an answer arrives.
  useEffect(() => {
    const [log, said] = [place.current, place.current?.firstElementChild];
    if (log === null || said == null) return;
    const watch = new ResizeObserver(() => { if (isFollowing.current) log.scrollTop = log.scrollHeight; });
    watch.observe(said);
    watch.observe(log);
    return () => watch.disconnect();
  }, []);
  /** Whoever reads or unfolds something stays where they are. */
  const stay = (): void => { if (!asked) isFollowing.current = false; };

  const subjects = everyNotebookOf(programs);
  const subjectOf = (about: string): Notebook | null => subjectOfReference(subjects, about) ?? null;
  const canSay = view.live === null && canAsk(talk.standing);
  const last = messages.at(-1);
  const own = unsent?.asked.conversation === conversation ? unsent : null;
  const isBlank = messages.length === 0 && live === null && own === null && loose === null;
  return (
    <div className="talk" role="log" aria-label={words.talk} aria-busy={asked} tabIndex={0} ref={place}
      onPointerDown={stay} onKeyDown={stay} onScroll={({ currentTarget: { scrollTop, scrollHeight, clientHeight } }) => {
        const isNear = scrollHeight - scrollTop - clientHeight < NEAR;
        if (asked || !isNear) isFollowing.current = isNear;
      }}>
      <div>
      {reading === "asking" && messages.length === 0 && <p className="soft">{words.reading}</p>}
      {reading === "unknown" && <div className="soft"><p>{words.unread}</p><Button icon="again" onClick={() => void talk.show(conversation)}>{words.retry}</Button></div>}
      {isGone && <p className="ending" role="status">{words.gone}</p>}
      {isBlank && reading === "known" && canAsk(talk.standing) && <p className="soft">{words.empty}</p>}
      {messages.map((message, i) => (
        <Fragment key={message.message}>
          {message.about !== messages[i - 1]?.about && <Place about={subjectOf(message.about)} title={message.title} />}
          {message.by === "person" ? <Question text={message.text} />
            : <Reply message={message} subject={subjectOf(message.about)} sent={sent.get(message.answers) ?? null} onGoOn={message === last && canSay ? () => void talk.say(words.goOnSaid) : null} />}
        </Fragment>
      ))}
      {last?.by === "person" && live === null && reading === "known" && view.state?.answering !== conversation && (
        <div className="ending"><p>{words.unanswered}</p>{canSay && <Button onClick={() => void talk.say(last.text, spotOfReference(programs, last.about) ?? undefined)}>{words.askAgain}</Button>}</div>
      )}
      {live !== null && <Arriving live={live} isStarting={talk.standing === "starting"} before={last?.about ?? null} subjectOf={subjectOf} />}
      {loose !== null && <><Question text={loose.asked.text} /><div className="reply"><Answer text={loose.text} /><p className="ending" role="alert">{loose.problem?.message}</p><SentParts sent={loose.sent} /></div></>}
      {own !== null && <NotSent talk={talk} unsent={own} canSay={canSay && reading === "known"} />}
      {!isTold && live === null && reading === "known" && canAsk(talk.standing) && <GoesOut />}
      </div>
    </div>
  );
}

/** Everything that leaves the computer with a question, and to whom, before the first one. */
function GoesOut(): JSX.Element {
  const { title, what, more, detail } = words.goesOut;
  return (
    <section className="goes-out">
      <p>{title}</p>
      <ul>{what.map((each) => <li key={each}>{each}</li>)}</ul>
      <Fold name={more}>{detail.map((each) => <p key={each}>{each}</p>)}</Fold>
    </section>
  );
}

/** What the next messages are about, with the way there. */
function Place({ about, title }: { about: Notebook | null; title: string | null }): JSX.Element {
  const { toSubject } = useBench();
  return <p className="place-of-talk faint">{words.fromHere} {about === null ? title ?? words.past.gone : <a {...toSubject(about)}>{nameOf(about)}</a>}</p>;
}

function Arriving({ live: { asked, phase, text, sent, attempts }, isStarting, before, subjectOf }: { live: Live; isStarting: boolean; before: string | null; subjectOf: (about: string) => Notebook | null }): JSX.Element {
  // What arrives fast is drawn when there is time for it, and what one is writing goes first.
  const shown = useDeferredValue(text);
  return (
    <>
      {asked.about !== before && <Place about={subjectOf(asked.about)} title={asked.title} />}
      <Question text={asked.text} />
      <div className="reply">
        {shown !== "" && <Answer text={shown} isArriving />}
        <p className="thinking" role="status">{words.phases[phase === "accepted" && isStarting ? "starting" : phase]}</p>
        <Attempts attempts={attempts} />
        {sent !== null && <SentParts sent={sent} />}
      </div>
    </>
  );
}

/** The person says what to do with it: it is never sent again by itself. */
function NotSent({ talk, unsent: { asked, problem }, canSay }: { talk: Talk; unsent: Unsent; canSay: boolean }): JSX.Element {
  return (
    <>
      <Question text={asked.text} />
      <div className="ending" role="status">
        <p>{problem === null ? words.notSent : problem.code === DELETED_ELSEWHERE ? words.deletedElsewhere : isForPerson(problem.code) ? problem.message : words.refused}</p>
        <p className="actions">{canSay && <Button icon="again" onClick={() => void talk.sendAgain()}>{words.sendAgain}</Button>}<Button icon="note" onClick={() => talk.change()}>{words.changeIt}</Button></p>
      </div>
    </>
  );
}

/** The service says the other refusals for whoever makes the application. */
const FOR_PERSON: ReadonlySet<string> = new Set(["empty-question", "long-question", "unknown-place", "busy", "deleted-conversation", "turned-off", "unsafe", "closed", "not-installed", "could-not-start"]);
const isForPerson = (code: string): boolean => FOR_PERSON.has(code);
