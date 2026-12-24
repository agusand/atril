import type { JSX, RefObject } from "react";
import type { Link } from "../navigation.ts";
import { Cover, type CoverProps } from "../shell/Book.tsx";
import { toRead } from "../shell/places.ts";
import { Rich } from "../shell/Rich.tsx";
import { progressOf, type Studies } from "../study/studies.ts";
import type { Program, Stage, StudySession } from "../study/study-session.ts";
import { texts } from "../texts.ts";

const words = texts.ruta;

interface Props {
  programs: readonly Program[];
  studies: Studies;
  linkToStep: (activity: string) => Link;
  title: RefObject<HTMLHeadingElement | null>;
}

/** The steps of each stage, all open, with the books that they use. */
export function Route({ programs, studies, linkToStep, title }: Props): JSX.Element {
  return (
    <div className="route">{programs.flatMap(({ stages }) => stages).map((stage, i) => (
      <section key={stage.title} className="stage-of-study">
        <header>
          <h1 {...(i === 0 ? { ref: title } : {})} tabIndex={-1}>{stage.title}</h1>
          <Rich as="p" className="lead" html={stage.purpose} />
        </header>
        <ol className="steps">{stage.steps.map((step, n) => <Step key={step.activity} step={step} number={n + 1} studies={studies} link={linkToStep(step.activity)} />)}</ol>
        <div className="shelf" aria-hidden="true">{booksOf(stage).map((book) => <Cover key={book.title} {...book} />)}</div>
      </section>
    ))}</div>
  );
}

function Step({ step, number, studies, link }: { step: StudySession; number: number; studies: Studies; link: Link }): JSX.Element {
  const progress = progressOf(step, studies);
  return (
    <li data-progress={progress}>
      <a {...link}>
        <span className="number" aria-hidden="true">{number}</span>
        <span className="step-title">{step.title}</span>
        <span className="step-what">{whatOf(step)}{progress !== "untouched" && <em> {words.progress[progress]}</em>}</span>
      </a>
    </li>
  );
}

function whatOf({ reading, optional }: StudySession): string {
  if (reading?.kind === "book") return reading.books.map(({ authors, title }, i) => `${authors[0]?.split(" ").at(-1) ?? title} ${toRead(reading, i)}.`).join(" ");
  if (reading?.kind === "text") return words.text;
  return optional ? words.optional : "";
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
      {next !== null && <a className="go" data-ready {...linkToStep(next.step.activity)}>{words.goOn(next.step.place.position, next.started)}</a>}
    </footer>
  );
}
