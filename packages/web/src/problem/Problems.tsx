import type { JSX, RefObject } from "react";
import { useBench } from "../shell/bench.ts";
import { Sign } from "../shell/Sign.tsx";
import { closedBy, isBehind, keptOutside, numberOfPhase, standingOfProblem, statusOf } from "../study/route.ts";
import { sessionOf } from "../study/studies.ts";
import type { Problem } from "../study/study-session.ts";
import { texts } from "../texts.ts";

const words = texts.problemas;

/** The problems of the program: those that close its phases, in order, and those of its sessions. */
export function Problems({ title }: { title: RefObject<HTMLHeadingElement | null> }): JSX.Element {
  const { program, view: { studies } } = useBench();
  const closing = program.problems.filter((problem) => closedBy(program, problem) !== null);
  const others = program.problems.filter((problem) => !closing.includes(problem));
  return (
    <div className="sheet-page wide">
      <header className="page-heading"><div><h1 ref={title} tabIndex={-1} className="page-title">{words.title}</h1><p className="soft">{words.what}</p></div></header>
      {[{ name: words.closing, what: null, list: closing }, { name: words.others, what: words.othersWhat, list: others }, { name: texts.programa.outside, what: words.outsideWhat, list: keptOutside(program, studies).problems }].filter(({ list }) => list.length > 0).map(({ name, what, list }) => (
        <section key={name} className="part"><h2>{name}{what !== null && <span className="faint">{what}</span>}</h2><ul className="rows">{list.map((problem) => <Row key={problem.exercise} problem={problem} />)}</ul></section>
      ))}
    </div>
  );
}

function Row({ problem }: { problem: Problem }): JSX.Element {
  const { program, view: { studies }, now, toSubject } = useBench();
  const closed = closedBy(program, problem);
  const state = sessionOf(problem, studies);
  const standing = standingOfProblem(state);
  const isReady = closed === null || closed.phase.steps.every((step) => isBehind(step, studies));
  const said = standing === "done" ? (state.judgement === null ? words.standing.done : words.judgements[state.judgement]) : standing !== "untouched" ? words.standing[standing] : isReady ? words.ready : words.readFirst;
  return (
    <li><a className="row problem" {...toSubject(problem)}>
      <Sign isProblem status={statusOf(problem, studies, now)} />
      <span className="row-title">{problem.title}</span>
      <span className="row-about">{closed !== null && words.inPhase(numberOfPhase(program, closed.phase), closed.phase.title)}</span>
      <span className="row-datum">{said}</span>
    </a></li>
  );
}
