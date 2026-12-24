import { useId, type Dispatch, type JSX, type RefObject } from "react";
import { Writing } from "../acts/Writing.tsx";
import type { Link } from "../navigation.ts";
import { Reworded } from "../saving/Reworded.tsx";
import { Unplaced } from "../saving/Unplaced.tsx";
import { Icon } from "../shell/Icon.tsx";
import { Rich } from "../shell/Rich.tsx";
import { Screen } from "../shell/Screen.tsx";
import { Tool } from "../shell/Tool.tsx";
import { standingOfProblem } from "../study/route.ts";
import type { Judgement, SessionEvent, SessionState } from "../study/session-state.ts";
import { referenceOf } from "../study/studies.ts";
import type { WholeProblem } from "../study/study-session.ts";
import { texts } from "../texts.ts";

const words = texts.problema;
const judgements: readonly Judgement[] = ["understood", "review"];
/** The fold of the last question, which belongs to the screen. */
const FURTHER = "further";

interface Props {
  problem: WholeProblem;
  state: SessionState;
  dispatch: Dispatch<SessionEvent>;
  /** The name of the phase that it closes, or null when it belongs to a session. */
  closes: string | null;
  toRoute: Link;
  linkToStep: (activity: string) => Link;
  title: RefObject<HTMLHeadingElement | null>;
}

/** A problem that is solved on paper: its statement, and what one asks for or writes about it. */
export function OnPaper(props: Props): JSX.Element {
  const { problem, state, dispatch, closes, title } = props;
  const { statement, source, materials, time } = problem;
  return (
    <>
      <Unplaced unplaced={state.unplaced} dispatch={dispatch} />
      <Screen id={problem.exercise}>
        <article className="sheet folded on-paper-problem">
          <div>
            <p className="eyebrow">{closes === null ? words.loose : words.closes(closes)}</p>
            <h1 ref={title} tabIndex={-1}>{problem.title}</h1>
            {statement !== "" ? <Rich className="prose" html={statement} /> : <p>{words.where} <Rich as="span" html={source} /></p>}
            {materials.length > 0 && <section><h2>{words.materials}</h2><ul>{materials.map((html) => <Rich key={html} as="li" html={html} />)}</ul></section>}
            {time !== "" && <section><h2>{words.time}</h2><Rich as="p" html={time} /></section>}
          </div>
          <div>
            <Hints {...props} />
            <section className="came-out">
              <Writing prompt={{ reference: referenceOf(problem) }} label={words.label} placeholder={words.placeholder} state={state} dispatch={dispatch} />
            </section>
            <Solution {...props} />
            <How state={state} dispatch={dispatch} />
            <Further problem={problem} state={state} dispatch={dispatch} />
            {state.earlier.length > 0 && <details><summary className="tool"><Icon name="notes" /><span>{words.earlier}</span></summary>{state.earlier.map(({ about, text, at, utcOffset, askedAs }) => (
              <section key={about + at}><p className="my-words">{text}</p><p className="aside">{texts.hand.writtenOn(at, utcOffset)}</p><Reworded askedAs={askedAs} open /></section>
            ))}</details>}
          </div>
        </article>
      </Screen>
      <ProblemLedge {...props} />
    </>
  );
}

/** One at a time, from the lightest. Those that were opened stay. */
function Hints({ problem: { clues }, state: { hints }, dispatch }: Props): JSX.Element | null {
  if (clues.length === 0) return null;
  return (
    <section>
      <h2>{words.hints}</h2>
      <ol className="hints">{clues.slice(0, hints).map((html, i) => <li key={i} aria-label={words.hintNumber(i + 1)}><Rich html={html} /></li>)}</ol>
      {hints < clues.length && <Tool icon="hint" className="surface" onClick={() => dispatch({ type: "hint" })}>{words.hint(hints + 1, clues.length)}</Tool>}
    </section>
  );
}

function Solution({ problem, state, dispatch, linkToStep }: Props): JSX.Element {
  const { solution, criteria, mistakes, prerequisites } = problem;
  const about = referenceOf(problem);
  if (solution === null) return <section><h2>{words.solution}</h2><p className="quiet">{words.none}</p></section>;
  if (!state.opened.includes(about)) {
    return <section><h2>{words.solution}</h2><p className="quiet">{words.sealed}</p><button type="button" className="outlined" onClick={() => dispatch({ type: "open", about })}>{words.open}</button></section>;
  }
  const { answer, reasoning, check } = solution;
  return (
    <section className="answer unfolded">
      <h2>{words.solution}</h2>
      <Rich html={answer} />
      {criteria.length > 0 && <><h3>{words.criteria}</h3><ul>{criteria.map((html) => <Rich key={html} as="li" html={html} />)}</ul></>}
      {reasoning !== "" && <details><summary>{words.reasoning}</summary><Rich html={reasoning} /></details>}
      {mistakes.length > 0 && <details><summary>{words.mistakes}</summary><ul>{mistakes.map((html) => <Rich key={html} as="li" html={html} />)}</ul></details>}
      {prerequisites.length > 0 && <details><summary>{words.brings}</summary><ul>{prerequisites.map(({ name, note, step }) => (
        <li key={name}>{step === null ? <Rich as="span" html={name} /> : <a {...linkToStep(step)}><Rich as="span" html={name} /></a>}{note !== "" && <>. <Rich as="span" html={note} /></>}</li>
      ))}</ul></details>}
      <details><summary>{words.check}</summary><p>{check.checkedOn === null ? texts.hand.unverified : texts.hand.verified(check.checkedOn)}. <Rich as="span" html={check.note} /></p></details>
    </section>
  );
}

/** How it went is what the person says. It changes nothing else. */
function How({ state: { judgement }, dispatch }: Pick<Props, "state" | "dispatch">): JSX.Element {
  const name = useId();
  return (
    <section role="group" aria-labelledby={name}>
      <h2 id={name}>{words.judge}</h2>
      <div className="choices">{judgements.map((each) => (
        <button key={each} type="button" className="choice" aria-pressed={judgement === each} onClick={() => dispatch({ type: "judge", judgement: each })}>{words.judgements[each]}</button>
      ))}</div>
    </section>
  );
}

function Further({ problem: { further }, state, dispatch }: Pick<Props, "problem" | "state" | "dispatch">): JSX.Element | null {
  if (further === null) return null;
  return (
    <section>
      <h2>{words.further}</h2>
      <Rich html={further.question} />
      {further.answer === "" ? <p className="quiet">{words.openQuestion}</p>
        : state.opened.includes(FURTHER) ? <Rich className="unfolded" html={further.answer} />
        : <button type="button" className="outlined" onClick={() => dispatch({ type: "open", about: FURTHER })}>{words.openFurther}</button>}
    </section>
  );
}

function ProblemLedge({ state, dispatch, toRoute }: Props): JSX.Element {
  const standing = standingOfProblem(state);
  const isOver = standing === "done" || standing === "postponed";
  return (
    <footer className="ledge light">
      <p role="status">{words.standing[standing]}</p>
      <span className="marks">
        {standing !== "untouched" && <Tool icon="again" onClick={() => dispatch({ type: "start-again" })}>{isOver ? words.pending : words.again}</Tool>}
        {!isOver && <Tool icon="forward" onClick={() => dispatch({ type: "mark", closed: "halfway" })}>{words.postpone}</Tool>}
      </span>
      {standing === "done" ? <a className="go" data-lead {...toRoute}>{texts.toRoute}</a>
        : <button type="button" className="go" data-ready onClick={() => dispatch({ type: "mark", closed: "whole" })}>{words.done}</button>}
    </footer>
  );
}
