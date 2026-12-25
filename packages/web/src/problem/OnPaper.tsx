import { useId, type Dispatch, type JSX, type RefObject } from "react";
import { Writing } from "../acts/Writing.tsx";
import { NotesOf } from "../notes/NotesOf.tsx";
import { Reworded } from "../saving/Reworded.tsx";
import { useBench } from "../shell/bench.ts";
import { Fold } from "../shell/Fold.tsx";
import { Icon } from "../shell/Icon.tsx";
import { Objectives } from "../shell/Objectives.tsx";
import { nameOf } from "../shell/places.ts";
import { Rich } from "../shell/Rich.tsx";
import { Button } from "../shell/Tool.tsx";
import { STUDY } from "../study/address.ts";
import { closedBy, followingOf, isBehind, isPhaseClosed, notebookOf, numberOfPhase, standingOfProblem } from "../study/route.ts";
import { hasWork, type Judgement, type SessionEvent, type SessionState } from "../study/session-state.ts";
import { referenceOf } from "../study/studies.ts";
import type { Problem, WholeProblem } from "../study/study-session.ts";
import { texts } from "../texts.ts";
import { AskProblem } from "../tutor/AskTutor.tsx";

const words = texts.problemas;
const judgements: readonly Judgement[] = ["understood", "review"];
/** The fold of the last question, which belongs to the screen. */
const FURTHER = "further";

interface Props {
  /** As the route has it, and with its words. */
  problem: Problem;
  whole: WholeProblem;
  state: SessionState;
  dispatch: Dispatch<SessionEvent>;
  title: RefObject<HTMLHeadingElement | null>;
}

/** A problem that is solved on paper: its statement, what one asks for, and what one writes about it. */
export function OnPaper(props: Props): JSX.Element {
  const { problem, whole: { statement, source }, state, dispatch, title } = props;
  const { program } = useBench();
  const closed = closedBy(program, problem);
  return (
    <div className="sheet-page on-paper-page">
      <article>
        <p className="label">{closed === null ? words.loose : words.closes(numberOfPhase(program, closed.phase), closed.phase.title)}</p>
        <h1 ref={title} tabIndex={-1}>{problem.title}</h1>
        {statement !== "" ? <Rich className="prose statement" html={statement} /> : <p>{words.where} <Rich as="span" html={source} /></p>}
        <section className="block came-out">
          <Writing prompt={{ reference: referenceOf(problem) }} label={words.label} placeholder={words.placeholder} state={state} dispatch={dispatch} />
          {state.earlier.length > 0 && <Fold name={words.earlier}>{state.earlier.map(({ about, text, at, utcOffset, askedAs }) => (
            <section key={about + at}><p className="my-words">{text}</p><p className="faint">{texts.hand.writtenOn(at, utcOffset)}</p><Reworded askedAs={askedAs} open /></section>
          ))}</Fold>}
        </section>
        <Solution {...props} />
        <Ending {...props} />
        <NotesOf subject={problem} />
      </article>
      <Beside {...props} />
    </div>
  );
}

/** What helps, one hint at a time from the lightest, and what one needs. */
function Beside({ problem, whole: { clues, materials, time }, state: { hints, written }, dispatch }: Props): JSX.Element {
  const { program, view: { studies }, toSubject } = useBench();
  const closed = closedBy(program, problem);
  const before = closed?.phase.steps.filter((step) => !isBehind(step, studies)) ?? [];
  const [first] = before;
  return (
    <aside className="beside" aria-label={words.forIt}>
      {clues.length > 0 && <section>
        <h2>{words.hints} <span className="faint">{words.hintsSeen(hints, clues.length)}</span></h2>
        <ol className="hints" aria-live="polite">{clues.slice(0, hints).map((html, i) => <Rich key={i} as="li" className="arriving" html={html} />)}</ol>
        {hints < clues.length ? <Button icon="hint" onClick={() => dispatch({ type: "hint" })}>{words.hint(hints + 1)}</Button> : <p className="faint">{words.allHints}</p>}
      </section>}
      <AskProblem subject={problem} hasWork={written[referenceOf(problem)] !== undefined} />
      <dl>
        {materials.length > 0 && <div><dt>{words.materials}</dt><dd>{materials.map((html, i) => <Rich key={html} as="span" html={i === 0 ? html : `, ${html}`} />)}</dd></div>}
        {time !== "" && <div><dt>{words.time}</dt><Rich as="dd" html={time} /></div>}
        {first !== undefined && <div><dt>{words.before}</dt><dd><a {...toSubject(first)}>{words.beforeWhat(before.length)}</a></dd></div>}
      </dl>
    </aside>
  );
}

/** It is nowhere until it is asked for. */
function Solution({ problem, whole: { solution, criteria, mistakes, prerequisites }, state, dispatch }: Props): JSX.Element {
  const { program, toSubject } = useBench();
  const about = referenceOf(problem);
  if (solution === null) return <section className="block"><h2>{words.solution}</h2><p className="help">{words.none}</p></section>;
  if (!state.opened.includes(about)) {
    return <section className="block"><p className="actions"><Button kind={state.closed === "whole" ? "plain" : "main"} icon="eye" onClick={() => dispatch({ type: "open", about })}>{words.open}</Button></p><p className="help">{words.sealed}</p></section>;
  }
  const { answer, reasoning, check } = solution;
  const list = (name: string, items: readonly string[]): JSX.Element | false => items.length > 0 && <Fold name={name}><ul>{items.map((html) => <Rich key={html} as="li" html={html} />)}</ul></Fold>;
  return (
    <section className="block arriving">
      <h2>{words.solution}</h2>
      <Rich className="prose" html={answer} />
      <div className="folds">
        {list(words.criteria, criteria)}
        {reasoning !== "" && <Fold name={words.whole}><Rich className="prose" html={reasoning} /></Fold>}
        {list(words.mistakes, mistakes)}
        {prerequisites.length > 0 && <Fold name={words.brings}><ul>{prerequisites.map(({ name, note, step }) => {
          const target = program.stages.flatMap(({ phases }) => phases.flatMap(({ steps }) => steps)).find(({ activity }) => activity === step);
          return <li key={name}>{target === undefined ? <Rich as="span" html={name} /> : <a {...toSubject(target)}><Rich as="span" html={name} /></a>}{note !== "" && <>. <Rich as="span" html={note} /></>}</li>;
        })}</ul></Fold>}
        <Fold name={words.check}><p>{check.checkedOn === null ? texts.hand.unverified : texts.hand.verified(check.checkedOn)}. <Rich as="span" html={check.note} /></p></Fold>
      </div>
    </section>
  );
}

/** How it went, whether it is done, and what the phase asked to know. The first says nothing of the others. */
function Ending({ problem, whole: { further }, state, dispatch }: Props): JSX.Element {
  const { program, view: { studies }, say, to, toSubject } = useBench();
  const id = useId();
  const standing = standingOfProblem(state);
  const phase = closedBy(program, problem)?.phase ?? null;
  const following = followingOf(program, studies, problem);
  const mark = (what: string, event: SessionEvent): void => say(what, [{ subject: problem, event }]);
  const isDone = standing === "done";
  return (
    <>
      {(isDone || state.opened.includes(referenceOf(problem))) && <section className="block" role="group" aria-labelledby={id}>
        <h2 id={id}>{words.judge}</h2>
        <div className="choices-row">{judgements.map((each) => <button key={each} type="button" aria-pressed={state.judgement === each} onClick={() => dispatch({ type: "judge", judgement: each })}>{words.judgements[each]}</button>)}</div>
        <p className="help">{words.judgeWhy}</p>
      </section>}
      {isDone && phase !== null && isPhaseClosed(program, phase, studies) && <><h2 className="closed-phase">{texts.objectives.closed(numberOfPhase(program, phase))}</h2><Objectives points={phase.objectives} of={notebookOf(program, phase)} phase={numberOfPhase(program, phase)} isOver /></>}
      {isDone && further !== null && <section className="block">
        <h2>{words.further}</h2>
        <Rich className="prose" html={further.question} />
        {further.answer === "" ? <p className="help">{words.openQuestion}</p>
          : state.opened.includes(FURTHER) ? <Rich className="prose arriving" html={further.answer} />
          : <p className="actions"><Button onClick={() => dispatch({ type: "open", about: FURTHER })}>{words.openFurther}</Button></p>}
      </section>}
      <div className="block actions">
        {isDone ? <a className="button main" {...(following === null ? to(STUDY) : toSubject(following))}>{following === null ? words.goOn : texts.estudio.goOn(nameOf(following))}<Icon name="forward" /></a>
          : <Button kind={state.opened.includes(referenceOf(problem)) ? "main" : "plain"} icon="check" onClick={() => mark(words.markedDone(problem.title), { type: "mark", closed: "whole" })}>{words.done}</Button>}
        {(standing === "untouched" || standing === "started") && <Button icon="later" onClick={() => mark(texts.estudio.leftForLater, { type: "mark", closed: "halfway" })}>{words.postpone}</Button>}
        {(isDone || standing === "postponed") && <Button icon="undo" onClick={() => mark(words.backToPending(problem.title), hasWork(state) ? { type: "reopen" } : { type: "start-again" })}>{words.pending}</Button>}
        {standing === "started" && <Button kind="quiet" icon="again" onClick={() => dispatch({ type: "start-again" })}>{words.again}</Button>}
      </div>
    </>
  );
}
