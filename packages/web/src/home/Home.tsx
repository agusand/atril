import type { JSX, RefObject } from "react";
import type { Link } from "../navigation.ts";
import { Cover } from "../shell/Book.tsx";
import { Icon } from "../shell/Icon.tsx";
import { indexOfPlace, materialOf, nameOfPlace, toRead } from "../shell/places.ts";
import { Rich } from "../shell/Rich.tsx";
import { actsOf, allActs } from "../study/acts.ts";
import { stepsOf } from "../study/address.ts";
import { comingAfter, pendingOf, standingOf, threadToPickUp, type Standing, type Thread } from "../study/home.ts";
import { placesOf } from "../study/session-state.ts";
import { progressOf, sessionOf, type Studies } from "../study/studies.ts";
import type { Program, StudySession } from "../study/study-session.ts";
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
  toSteps: Link;
  /** Whether one failure of the disk would take the study and its copies. */
  isOnOneDisk: boolean;
}

/** The door of Atril: the book on the ledge, where one was, and what comes after. */
export function Home({ program, studies, last, linkToStep, toSteps, isOnOneDisk, title }: HomeProps & { title: RefObject<HTMLHeadingElement | null> }): JSX.Element {
  const steps = stepsOf([program]);
  const standing = standingOf(steps, studies, last);
  const { step, closed } = standing;
  const current = step ?? closed;
  const thread = threadToPickUp(steps, studies);
  const after = step === null ? [] : comingAfter(steps, studies, step);
  return (
    <div className="home" data-book={step?.reading?.kind === "book" || undefined}>
      {step !== null && <OnTheLedge step={step} studies={studies} />}
      <article className="sheet here">
        <p className="eyebrow">{words.standing[standing.kind]}{step !== null && <span>{step.place.stage}, {texts.step(step.place.position, step.place.steps).toLowerCase()}</span>}</p>
        <h1 ref={title} tabIndex={-1}>{step?.title ?? words.allDone}</h1>
        <Where standing={standing} studies={studies} />
        {thread !== null && current !== null && <PickUp thread={thread} current={current} linkToStep={linkToStep} />}
        {closed !== null && step !== null && <Finished step={closed} studies={studies} link={linkToStep(closed.activity)} />}
      </article>
      <aside className="beyond">
        {after.length > 0 && <section>
          <h2>{words.after}</h2>
          <ol className="coming">{after.map((next) => (
            <li key={next.activity}><a {...linkToStep(next.activity)}><strong>{next.title}</strong><span>{materialOf(next)}</span></a></li>
          ))}</ol>
        </section>}
        <a className="tool" {...toSteps}><Icon name="steps" /><span>{texts.toRoute}</span></a>
        <Career program={program} described={standing.kind === "first"} />
        {isOnOneDisk && last !== null && <p className="one-disk">{texts.copies.oneDisk}</p>}
      </aside>
    </div>
  );
}

/** The books of the step, closed, with the ribbon where the reading was left. */
function OnTheLedge({ step, studies }: { step: StudySession; studies: Studies }): JSX.Element | null {
  const { reading } = step;
  if (reading?.kind !== "book") return null;
  const leaf = hasRead(step, studies) ? reading.leaves[indexOfPlace(step, sessionOf(step, studies).place)] : undefined;
  const open = leaf === undefined ? undefined : reading.sections[leaf.section]?.book;
  return (
    <div className="books">{reading.books.map(({ title, authors, cover }, i) => (
      <Cover key={title} title={title} authors={authors} cover={cover} caption={toRead(reading, i)} marker={open === i ? leaf?.page ?? null : null} />
    ))}</div>
  );
}

/** Whether the reading was opened, or a place of it was chosen. */
function hasRead(step: StudySession, studies: Studies): boolean {
  const { act, place } = sessionOf(step, studies);
  return place !== null && (place !== placesOf(step)[0] || (act !== null && allActs.indexOf(act) >= allActs.indexOf("leer")));
}

/** What the step is about, or how far one went and what it still has. */
function Where({ standing: { kind, step }, studies }: { standing: Standing; studies: Studies }): JSX.Element {
  if (step === null) return <p className="lead">{words.allDoneWhat}</p>;
  if (kind !== "resume") {
    return (
      <>
        <Rich as="p" className="lead" html={step.summary} />
        <p className="quiet what-for">{materialOf(step)}</p>
        {kind === "first" && <p className="quiet">{words.how(actsOf(step), step.reading?.kind ?? null)}</p>}
      </>
    );
  }
  const { place } = sessionOf(step, studies);
  const end = placesOf(step).at(-1);
  const [name, last] = [nameOfPlace(step, place), nameOfPlace(step, end ?? null)];
  const read = name === null || last === null ? "" : !hasRead(step, studies) ? "" : place === end ? words.readAll(last) : words.readUntil(name, last);
  const pending = pendingOf(step, studies);
  // A list of everything would be a debt: at the beginning it is enough to say that.
  if (read === "" && pending.length > 3) return <><Rich as="p" className="lead" html={step.summary} /><p className="quiet">{words.justBegun}</p></>;
  return <p className="lead">{read} {pending.length === 0 ? words.onlyClose : words.missing(pending)}</p>;
}

/** The last thing that was left open, in the words of the person. A doubt has the way back to its page. */
function PickUp({ thread: { step, place, text }, current, linkToStep }: { thread: Thread; current: StudySession } & Pick<HomeProps, "linkToStep">): JSX.Element {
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

function Finished({ step, studies, link }: { step: StudySession; studies: Studies; link: Link }): JSX.Element {
  const { judgement } = sessionOf(step, studies);
  return <p className="quiet finished">{words.finished} <a {...link}>{step.title}</a>. {judgement !== null && texts.terminar.judged[judgement]}</p>;
}

/** The steps as knots of the same thread that a session has, and the way in. */
export function HomeLedge({ program, studies, last, linkToStep, toSteps }: HomeProps): JSX.Element {
  const { kind, step, closed } = standingOf(stepsOf([program]), studies, last);
  const stage = program.stages.find(({ steps }) => steps.some((each) => each === (step ?? closed)));
  const isTheirs = step !== null && progressOf(step, studies) !== "untouched";
  return (
    <footer className="ledge">
      <nav aria-label={stage?.title}>
        <ol className="thread of-steps">{stage?.steps.map((each, i) => (
          <li key={each.activity} data-reached={(i > 0 && progressOf(stage.steps[i - 1] ?? each, studies) === "closed") || undefined}>
            <a {...linkToStep(each.activity)} aria-current={each === step ? "step" : undefined} data-progress={progressOf(each, studies)} data-done={progressOf(each, studies) === "closed" || undefined}
              aria-label={`${texts.stepNumber(i + 1)}: ${each.title}`}>
              <span className="knot" aria-hidden="true" /><span className="stop-name">{texts.stepNumber(i + 1)}</span>
            </a>
          </li>
        ))}</ol>
      </nav>
      {step === null ? <a className="go" data-lead {...toSteps}>{texts.toRoute}</a>
        : <a className="go" data-ready={isTheirs || undefined} data-lead={!isTheirs || undefined} {...linkToStep(step.activity)}>{wayIn(kind, step, studies)}</a>}
    </footer>
  );
}

function wayIn(kind: Standing["kind"], step: StudySession, studies: Studies): string {
  if (kind === "first") return words.start;
  if (kind === "next") return texts.nextStep(step.place.position);
  const { act, place } = sessionOf(step, studies);
  return words.goOn(act ?? actsOf(step)[0] ?? "terminar", step.reading?.kind === "book" ? nameOfPlace(step, place) : null);
}
