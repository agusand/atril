import type { JSX } from "react";
import { useBench } from "../shell/bench.ts";
import { mainBookOf, nameOfReading } from "../shell/places.ts";
import { Sign } from "../shell/Sign.tsx";
import { Button } from "../shell/Tool.tsx";
import { problemOf, standingOfProblem, statusOf } from "../study/route.ts";
import { isOpen, sessionOf } from "../study/studies.ts";
import type { Phase, Step } from "../study/study-session.ts";
import { texts } from "../texts.ts";

const words = texts.programa;

/** What one is choosing to mark: some readings, or everything until one. */
export interface Choosing { chosen: ReadonlySet<string>; toggle: (steps: readonly Step[]) => void; until: (step: Step) => void }

/** The readings of a phase, in order, and the problem that closes it. */
export function Readings({ phase, choosing }: { phase: Phase; choosing: Choosing | null }): JSX.Element {
  const { program } = useBench();
  const problem = problemOf([program], phase.closing);
  if (phase.steps.length === 0) return <p className="outcome">{words.phasePlanned}</p>;
  return (
    <ol className="readings">
      {phase.steps.map((step) => <li key={step.activity} className="row-with-box"><ReadingRow step={step} choosing={choosing} /></li>)}
      {problem !== null && <li className="row-with-box">{choosing !== null && <span className="box" />}<ProblemRow exercise={problem.exercise} /></li>}
      {problem === null && phase.id !== null && <li className="outcome">{words.noClosing}</li>}
    </ol>
  );
}

export function ReadingRow({ step, choosing }: { step: Step; choosing: Choosing | null }): JSX.Element {
  const { view: { studies }, now, toSubject } = useBench();
  const main = mainBookOf(step);
  const inside = (
    <>
      <Sign status={statusOf(step, studies, now)} />
      <span className="row-book">{main === null ? <b>{step.title}</b> : <><b>{main.book.short}</b> {main.where}</>}</span>
      <span className="row-about">{main !== null && step.title}{step.optional && words.optional}</span>
    </>
  );
  if (choosing === null) return <a className="row reading" {...toSubject(step)}>{inside}</a>;
  const isRead = !isOpen(step, studies);
  return (
    <>
      <Box name={nameOfReading(step)} steps={[step]} choosing={choosing} />
      <button type="button" className="row reading" tabIndex={-1} disabled={isRead} onClick={() => choosing.toggle([step])}>{inside}</button>
      {!isRead && <Button kind="quiet" aria-label={words.untilWhat(nameOfReading(step))} onClick={() => choosing.until(step)}>{words.until}</Button>}
    </>
  );
}

function ProblemRow({ exercise }: { exercise: string }): JSX.Element | null {
  const { program, view: { studies }, now, toSubject } = useBench();
  const problem = problemOf([program], exercise);
  if (problem === null) return null;
  const state = sessionOf(problem, studies);
  const said = state.judgement !== null ? texts.problemas.judgements[state.judgement] : state.begun ? texts.problemas.standing[standingOfProblem(state)] : "";
  return (
    <a className="row reading" {...toSubject(problem)}>
      <Sign isProblem status={statusOf(problem, studies, now)} /><span className="row-book"><b>{words.problem}</b> {words.onPaper}</span>
      <span className="row-about">{problem.title}</span><span className="row-datum">{said}</span>
    </a>
  );
}

/** Chooses one reading, or all of a phase. What was already read is chosen and cannot change here. */
export function Box({ name, steps, choosing: { chosen, toggle } }: { name: string; steps: readonly Step[]; choosing: Choosing }): JSX.Element {
  const { view: { studies } } = useBench();
  const pending = steps.filter((step) => isOpen(step, studies));
  const count = pending.filter(({ activity }) => chosen.has(activity)).length;
  return (
    <label className="box">
      <input type="checkbox" aria-label={name} checked={count === pending.length} disabled={pending.length === 0} onChange={() => toggle(steps)}
        ref={(field) => { if (field !== null) field.indeterminate = count > 0 && count < pending.length; }} />
    </label>
  );
}
