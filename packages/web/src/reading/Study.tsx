import { useDeferredValue, useLayoutEffect, useRef, type JSX, type RefObject } from "react";
import { toTop } from "../navigation.ts";
import { NotesOf } from "../notes/NotesOf.tsx";
import { Arriving } from "../shell/Arriving.tsx";
import { useBench } from "../shell/bench.ts";
import { BookDoors } from "../shell/Books.tsx";
import { Icon } from "../shell/Icon.tsx";
import { Objectives } from "../shell/Objectives.tsx";
import { nameOfPlace } from "../shell/places.ts";
import { Rich } from "../shell/Rich.tsx";
import { Button } from "../shell/Tool.tsx";
import { ROUTE, STUDY } from "../study/address.ts";
import type { Contents } from "../study/contents.ts";
import { actToResume, hasRead, pendingOf } from "../study/home.ts";
import { closedBy, isBehind, isLight, notebookOf, numberOfPhase, stepsOf } from "../study/route.ts";
import { keyOf, progressOf, sessionOf } from "../study/studies.ts";
import type { Problem, Step, StudySession, Subject, WholeProblem } from "../study/study-session.ts";
import { texts } from "../texts.ts";
import { Following } from "./Following.tsx";
import { Marks } from "./Marks.tsx";
import { Heading, ReadLight } from "./ReadLight.tsx";

const words = texts.estudio;

interface Props {
  /** What is looked at: what to do now or, if one chose it, another reading. */
  subject: Subject | null;
  contents: { sessions: Contents<StudySession>; problems: Contents<WholeProblem> };
  title: RefObject<HTMLHeadingElement | null>;
  /** After marking a reading as read, one stays with it for a moment. */
  onRead: (step: Step) => void;
}

/** One thing to do, large, and what follows. */
export function Study({ subject: asked, contents, title, onRead }: Props): JSX.Element {
  const { now, to, view: { studies } } = useBench();
  // What to do now changes with the state of the study and not with a navigation. So the card that there was stays until the words of the next
  // one arrive.
  const subject = useDeferredValue(asked);
  const key = subject === null ? null : keyOf(subject);
  const shown = useRef(key);
  // What comes next appears where the last one was: at the top, and with the focus if the button that had it is gone.
  useLayoutEffect(() => {
    if (shown.current === key) return;
    shown.current = key;
    toTop();
    if (document.activeElement === document.body) title.current?.focus({ preventScroll: true });
  }, [key, title]);
  if (subject === null) return <Nothing title={title} />;
  return (
    <div className="sheet-page study">
      <div className="now" key={key}>
        {subject !== now && now !== null && !isBehind(subject, studies) && <p className="aside-action"><a className="button plain" {...to(STUDY)}><Icon name="back" />{words.backToNow}</a></p>}
        {"exercise" in subject ? <Arriving contents={contents.problems} id={subject.exercise}>{(whole) => <ProblemCard problem={subject} whole={whole} title={title} />}</Arriving>
          : <Arriving contents={contents.sessions} id={subject.activity}>{(session) => (isLight(subject)
            ? <ReadLight step={subject} session={session} title={title} onRead={() => onRead(subject)} />
            : <SessionCard step={subject} session={session} title={title} onRead={() => onRead(subject)} />)}</Arriving>}
      </div>
      <Following subject={subject} />
    </div>
  );
}

function Nothing({ title }: Pick<Props, "title">): JSX.Element {
  const { program, to } = useBench();
  const isWritten = stepsOf([program]).length > 0;
  return (
    <div className="sheet-page">
      <h1 ref={title} tabIndex={-1} className="page-title">{isWritten ? words.allDone : words.unwritten}</h1>
      <p className="soft">{isWritten ? texts.inicio.done : texts.inicio.unwritten}</p>
      <p className="actions"><a className="button main" {...to(ROUTE)}>{words.toRoute}<Icon name="forward" /></a></p>
    </div>
  );
}

/** A reading with questions along the way: what it is, and the door to where it was left. */
function SessionCard({ step, session, title, onRead }: { step: Step; session: StudySession; title: Props["title"]; onRead: () => void }): JSX.Element {
  const { view: { studies }, now, toSubject } = useBench();
  const state = sessionOf(step, studies);
  const books = session.reading?.kind === "book" ? session.reading.books : [];
  const isBegun = progressOf(step, studies) === "started";
  const [act, missing] = [actToResume(step, studies), pendingOf(step, studies)];
  const place = hasRead(step, state) ? nameOfPlace(step, state.place) : null;
  return (
    <>
      <Heading step={step} title={title} label={step === now ? words.now : isBegun ? words.begun : words.ahead} isNow={step === now} lead={step.lead} books={books} />
      <div className="actions">
        <a className="button main" {...toSubject(step)}>{isBegun ? words.resume(act, place) : words.start}<Icon name="forward" /></a>
        <BookDoors books={books} />
        <Marks step={step} onMarked={(mark) => { if (mark === "read") onRead(); }} />
      </div>
      <p className="help">{isBegun && missing.length > 0 ? words.missing(missing) : words.how(step.acts, step.reading?.kind ?? null)}</p>
      {step.note !== "" && <Rich as="p" className="help" html={step.note} />}
      <Objectives points={session.reference.objectives} of={step} />
      <NotesOf subject={step} />
    </>
  );
}

function ProblemCard({ problem, whole: { materials, time }, title }: { problem: Problem; whole: WholeProblem; title: Props["title"] }): JSX.Element {
  const { program, say, toSubject } = useBench();
  const closed = closedBy(program, problem);
  return (
    <>
      <header className="now-heading">
        <p className="label" data-now>{words.closes(closed === null ? null : numberOfPhase(program, closed.phase))}</p>
        <h1 ref={title} tabIndex={-1}>{problem.title}</h1>
        <p className="about">{words.problemReady}</p>
        <Rich as="p" className="why" html={[...materials, time].filter(Boolean).join(". ")} />
      </header>
      <div className="actions">
        <a className="button main" {...toSubject(problem)}>{words.openProblem}<Icon name="forward" /></a>
        <Button icon="later" keys="S" onClick={() => say(words.leftForLater, [{ subject: problem, event: { type: "mark", closed: "halfway" } }])}>{words.later}</Button>
      </div>
      {closed !== null && <Objectives points={closed.phase.objectives} of={notebookOf(program, closed.phase)} phase={numberOfPhase(program, closed.phase)} />}
    </>
  );
}
