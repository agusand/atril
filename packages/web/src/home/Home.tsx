import type { JSX, RefObject } from "react";
import type { Link } from "../navigation.ts";
import type { Away } from "../saving/copies-state.ts";
import { Cover } from "../shell/Book.tsx";
import { Icon } from "../shell/Icon.tsx";
import { materialOf, nameOfPlace, toRead } from "../shell/places.ts";
import { Rich } from "../shell/Rich.tsx";
import { actToResume, comingAfter, hasRead, leftOpen, pendingOf, standingOf, threadToPickUp, type Standing, type Thread } from "../study/home.ts";
import { isLight, phaseOf, problemToDo, stepsOf } from "../study/route.ts";
import { indexOfPlace, placesOf } from "../study/session-state.ts";
import { isOpen, progressOf, sessionOf, type Studies } from "../study/studies.ts";
import type { Program, Step } from "../study/study-session.ts";
import { texts } from "../texts.ts";
import { Career } from "./Career.tsx";

const words = texts.inicio;

export interface HomeProps {
  program: Program;
  studies: Studies;
  /** The last activity that was open. */
  last: string | null;
  /** Opens a step where it was left, or at a place of its reading. */
  linkToStep: (activity: string, place?: string) => Link;
  linkToProblem: (exercise: string) => Link;
  toRoute: Link;
  /** The copy outside of the computer. When it is well nothing is said here, and a public one has a slip of its own. */
  away: Away | null;
}

/** The door of Atril: the book on the ledge, where one was, and what comes after. */
export function Home({ program, studies, last, linkToStep, linkToProblem, toRoute, away, title }: HomeProps & { title: RefObject<HTMLHeadingElement | null> }): JSX.Element {
  const steps = stepsOf([program]);
  const standing = standingOf(steps, studies, last);
  const { step, closed } = standing;
  const current = step ?? closed;
  const thread = threadToPickUp(steps, studies);
  const after = step === null ? [] : comingAfter(steps, studies, step);
  const begun = leftOpen(steps, studies, last).slice(0, 2);
  const problem = problemToDo(program, studies);
  return (
    <div className="home" data-book={step?.reading?.kind === "book" || undefined}>
      {step !== null && <OnTheLedge step={step} studies={studies} />}
      <article className="sheet here">
        <p className="eyebrow">{words.standing[standing.kind]}{step !== null && <span>{step.place.stage}, {texts.step(step.place.position, step.place.steps).toLowerCase()}</span>}</p>
        <h1 ref={title} tabIndex={-1}>{step?.title ?? (standing.kind === "unwritten" ? words.unwritten : words.allDone)}</h1>
        <Where standing={standing} studies={studies} />
        {thread !== null && current !== null && <PickUp thread={thread} current={current} linkToStep={linkToStep} />}
        {closed !== null && step !== null && <Finished step={closed} studies={studies} link={linkToStep(closed.activity)} />}
      </article>
      <aside className="beyond">
        {begun.length > 0 && <section><h2>{words.leftOpen}</h2><Coming steps={begun} linkToStep={linkToStep} /></section>}
        {problem !== null && <section><h2>{words.toClose}</h2><ol className="coming"><li><a {...linkToProblem(problem.exercise)}><strong>{problem.title}</strong><span>{texts.problema.loose}</span></a></li></ol></section>}
        {after.length > 0 && <section>
          <h2>{words.after}</h2>
          <Coming steps={after} linkToStep={linkToStep} />
        </section>}
        <Career program={program} described={standing.kind === "first"} toRoute={toRoute} />
        {away !== null && away.kind !== "kept" && away.kind !== "public" && last !== null && <p className="away">{texts.copies.away(away)}</p>}
      </aside>
    </div>
  );
}

function Coming({ steps, linkToStep }: { steps: readonly Step[] } & Pick<HomeProps, "linkToStep">): JSX.Element {
  return (
    <ol className="coming">{steps.map((step) => (
      <li key={step.activity}><a {...linkToStep(step.activity)}><strong>{step.title}</strong><span>{materialOf(step)}</span></a></li>
    ))}</ol>
  );
}

/** The books of the step, closed, with the ribbon where the reading was left. */
function OnTheLedge({ step, studies }: { step: Step; studies: Studies }): JSX.Element | null {
  const { reading } = step;
  if (reading?.kind !== "book") return null;
  const leaf = hasRead(step, sessionOf(step, studies)) ? reading.leaves[indexOfPlace(step, sessionOf(step, studies).place)] : undefined;
  const open = leaf === undefined ? undefined : reading.sections[leaf.section]?.book;
  return (
    <div className="books">{reading.books.map(({ title, authors, cover }, i) => (
      <Cover key={title} title={title} authors={authors} cover={cover} caption={toRead(reading, i)} marker={open === i ? leaf?.page ?? null : null} />
    ))}</div>
  );
}

/** What the step is about, or how far one went and what it still has. */
function Where({ standing: { kind, step }, studies }: { standing: Standing; studies: Studies }): JSX.Element {
  if (step === null) return <p className="lead">{kind === "unwritten" ? words.unwrittenWhat : words.allDoneWhat}</p>;
  if (kind !== "resume") {
    return (
      <>
        <Rich as="p" className="lead" html={step.lead} />
        <p className="quiet what-for">{materialOf(step)}</p>
        {(step.optional || step.skipIf !== "") && <p className="quiet">{step.optional && texts.lectura.optional} {step.skipIf !== "" && <>{texts.lectura.skip} <Rich as="span" html={step.skipIf} /></>}</p>}
        {kind === "first" && <p className="quiet">{isLight(step) ? words.howLight : words.how(step.acts, step.reading?.kind ?? null)}</p>}
      </>
    );
  }
  const { place } = sessionOf(step, studies);
  const end = placesOf(step).at(-1);
  const [name, last] = [nameOfPlace(step, place), nameOfPlace(step, end ?? null)];
  const read = name === null || last === null ? "" : !hasRead(step, sessionOf(step, studies)) ? "" : place === end ? words.readAll(last) : words.readUntil(name, last);
  const pending = pendingOf(step, studies);
  // A list of everything would be a debt: at the beginning it is enough to say that.
  if (read === "" && pending.length > 3) return <><Rich as="p" className="lead" html={step.lead} /><p className="quiet">{words.justBegun}</p></>;
  return <p className="lead">{read} {pending.length === 0 ? words.onlyClose : words.missing(pending)}</p>;
}

/** The last thing that was left open, in the words of the person. A doubt has the way back to its page. */
function PickUp({ thread: { step, place, text }, current, linkToStep }: { thread: Thread; current: Step } & Pick<HomeProps, "linkToStep">): JSX.Element {
  const name = nameOfPlace(step, place);
  const elsewhere = step === current ? null : step.title;
  return (
    <section className="pick-up">
      <h2>{place === null ? words.wrote(elsewhere) : words.doubt(elsewhere)}</h2>
      <p className="my-words">{text}</p>
      {place !== null && name !== null && <a className="tool" {...linkToStep(step.activity, place)}><Icon name="back" /><span>{texts.comparar.backTo(name)}</span></a>}
    </section>
  );
}

function Finished({ step, studies, link }: { step: Step; studies: Studies; link: Link }): JSX.Element {
  const { judgement } = sessionOf(step, studies);
  return <p className="quiet finished">{words.finished} <a {...link}>{step.title}</a>. {judgement !== null && texts.terminar.judged[judgement]}</p>;
}

/** The steps of the phase as knots of the same thread that a session has, and the way in. */
export function HomeLedge({ program, studies, last, linkToStep, toRoute }: HomeProps): JSX.Element {
  const { kind, step, closed } = standingOf(stepsOf([program]), studies, last);
  const current = step ?? closed;
  const phase = current === null ? null : phaseOf(program, current);
  const isTheirs = step !== null && progressOf(step, studies) !== "untouched";
  return (
    <footer className="ledge">
      <nav aria-label={phase?.title || current?.place.stage}>
        <ol className="thread of-steps">{phase?.steps.map((each, i) => (
          <li key={each.activity} data-reached={(i > 0 && !isOpen(phase.steps[i - 1] ?? each, studies)) || undefined}>
            <a {...linkToStep(each.activity)} aria-current={each === step ? "step" : undefined} data-progress={progressOf(each, studies)} data-done={!isOpen(each, studies) || undefined}
              aria-label={`${texts.stepNumber(each.place.position)}: ${each.title}`}>
              <span className="knot" aria-hidden="true" /><span className="stop-name">{texts.stepNumber(each.place.position)}</span>
            </a>
          </li>
        ))}</ol>
      </nav>
      {step === null ? <a className="go" data-lead {...toRoute}>{texts.toRoute}</a>
        : <a className="go" data-ready={isTheirs || undefined} data-lead={!isTheirs || undefined} {...linkToStep(step.activity)}>{wayIn(kind, step, studies)}</a>}
    </footer>
  );
}

function wayIn(kind: Standing["kind"], step: Step, studies: Studies): string {
  if (kind === "first") return words.start;
  if (kind === "next") return texts.nextStep(step.place.position);
  const { place } = sessionOf(step, studies);
  return words.goOn(actToResume(step, studies), step.reading?.kind === "book" ? nameOfPlace(step, place) : null);
}
