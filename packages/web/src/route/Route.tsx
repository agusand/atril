import type { JSX, RefObject } from "react";
import type { Link } from "../navigation.ts";
import { Cover, type CoverProps } from "../shell/Book.tsx";
import { materialOf, nameOfPlace } from "../shell/places.ts";
import { Rich } from "../shell/Rich.tsx";
import { isReadingLeft } from "../study/home.ts";
import { progressOf, sessionOf, type Studies } from "../study/studies.ts";
import type { Program, Stage, StudySession } from "../study/study-session.ts";
import { texts } from "../texts.ts";

const words = texts.ruta;

interface Props {
  program: Program;
  /** The step where the way on goes. */
  current: string | null;
  studies: Studies;
  linkToStep: (activity: string) => Link;
  title: RefObject<HTMLHeadingElement | null>;
}

/** The steps of each stage, all open, with the books that they use. */
export function Route({ program, current, studies, linkToStep, title }: Props): JSX.Element {
  return (
    <div className="route">{program.stages.map((stage, i) => (
      <section key={stage.title} className="stage-of-study">
        <header>
          <p className="eyebrow">{words.stage(stage.number, program.career.length)}</p>
          <h1 {...(i === 0 ? { ref: title } : {})} tabIndex={-1}>{stage.title}</h1>
          <Rich as="p" className="lead" html={stage.purpose} />
        </header>
        <ol className="steps">{stage.steps.map((step, n) => <Step key={step.activity} step={step} number={n + 1} isCurrent={step.activity === current} studies={studies} link={linkToStep(step.activity)} />)}</ol>
        <div className="shelf" aria-hidden="true">{booksOf(stage).map((book) => <Cover key={book.title} {...book} />)}</div>
      </section>
    ))}</div>
  );
}

function Step({ step, number, isCurrent, studies, link }: { step: StudySession; number: number; isCurrent: boolean; studies: Studies; link: Link }): JSX.Element {
  const progress = progressOf(step, studies);
  const state = sessionOf(step, studies);
  const stopped = progress === "started" && isReadingLeft(step, state) ? nameOfPlace(step, state.place) : null;
  return (
    <li data-progress={progress}>
      <a {...link} aria-current={isCurrent ? "step" : undefined}>
        <span className="number" aria-hidden="true">{number}</span>
        <span className="step-title">{step.title}</span>
        <span className="step-what">{materialOf(step)}{progress !== "untouched" && <em> {stopped === null ? words.progress[progress] : texts.terminar.stopped(stopped)}</em>}{isCurrent && <b> {words.current}</b>}</span>
      </a>
    </li>
  );
}

/** Each book once, in the order in which it appears. */
function booksOf({ steps }: Stage): CoverProps[] {
  const books = steps.flatMap(({ reading }) => (reading?.kind === "book" ? reading.books : []));
  return books.filter(({ title }, i) => books.findIndex((book) => book.title === title) === i).map(({ title, authors, cover }) => ({ title, authors, cover }));
}

/** The ledge of the route: how the steps go, and where to go on. */
export function RouteLedge({ next, linkToStep }: { next: { step: StudySession; started: boolean } | null } & Pick<Props, "linkToStep">): JSX.Element {
  return (
    <footer className="ledge">
      <p>{words.open}</p>
      {next !== null && <a className="go" data-ready={next.started || undefined} data-lead={!next.started || undefined} {...linkToStep(next.step.activity)}>{words.goOn(next.step.place.position, next.started)}</a>}
    </footer>
  );
}
