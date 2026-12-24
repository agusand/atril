import { useEffect, useRef, type JSX, type RefObject } from "react";
import type { Link } from "../navigation.ts";
import { Spine } from "../library/Spine.tsx";
import { Icon } from "../shell/Icon.tsx";
import { materialOf, nameOfPlace } from "../shell/places.ts";
import { Rich } from "../shell/Rich.tsx";
import { useMedia } from "../shell/use-media.ts";
import { isReadingLeft } from "../study/home.ts";
import { booksOfStage, trunkOf, type Ribbon } from "../study/shelves.ts";
import { progressOf, sessionOf, type Studies } from "../study/studies.ts";
import { stageKinds, type CareerStage, type LibraryBook, type Program, type StageKind, type StudySession } from "../study/study-session.ts";
import { texts } from "../texts.ts";

const words = texts.ruta;
/** The link of a stage in the thread, to give it the focus. */
const idOf = (stage: string): string => `stage-${stage}`;

export interface RouteProps {
  program: Program;
  library: readonly LibraryBook[];
  ribbons: ReadonlyMap<string, Ribbon>;
  studies: Studies;
  /** The step where one goes on, and its stage. */
  current: StudySession | null;
  here: string | null;
  /** The stage that is open. */
  open: string | null;
  linkToStage: (stage: string) => Link;
  linkToStep: (activity: string) => Link;
  linkToBook: (book: string) => Link;
  title: RefObject<HTMLHeadingElement | null>;
}

/** The whole career as one thread: where one is, what each stage is for, and what comes after. One stage is open; all of them can be. */
export function Route(props: RouteProps): JSX.Element {
  const { program, open, title } = props;
  // On the phone the open stage goes inside the thread, where it was touched.
  const isNarrow = useMedia("(max-width: 900px)");
  const stage = program.career.find(({ id }) => id === open);
  const { trunk, ready } = trunkOf(program);
  return (
    <div className="route">
      <div className="career-thread">
        <h1 ref={title} tabIndex={-1}>{words.title}</h1>
        <p className="written-so-far">{words.written(trunk.length, ready)}</p>
        {stageKinds.map((kind) => <Stretch key={kind} {...props} kind={kind} inside={isNarrow} />)}
      </div>
      {!isNarrow && stage !== undefined && <OpenStage key={stage.id} {...props} stage={stage} />}
    </div>
  );
}

function Stretch({ kind, inside, ...props }: RouteProps & { kind: StageKind; inside: boolean }): JSX.Element | null {
  const { program, studies, open, here, linkToStage } = props;
  const stages = program.career.filter((stage) => stage.kind === kind);
  const opened = useRef<HTMLLIElement>(null);
  const shown = useRef(here);
  // The one that was open before closes, and what was touched would go out of sight. An address can also open one that is far.
  useEffect(() => {
    if (shown.current !== open && open !== here) opened.current?.scrollIntoView({ block: inside ? "start" : "nearest" });
    shown.current = open;
  }, [inside, open, here]);
  if (stages.length === 0) return null;
  return (
    <section data-kind={kind}>
      {kind !== "trunk" && <><h2>{words.kinds[kind]}</h2><p className="quiet">{words.kindsWhat[kind]}</p></>}
      <ol>{stages.map((stage) => {
        const steps = program.stages.find(({ id }) => id === stage.id)?.steps ?? [];
        const isBegun = steps.some((step) => progressOf(step, studies) !== "untouched");
        return (
          <li key={stage.id} ref={stage.id === open ? opened : undefined} data-written={steps.length > 0 || undefined} data-begun={isBegun || undefined}>
            <a id={idOf(stage.id)} {...linkToStage(stage.id)} aria-current={stage.id === open ? "true" : undefined}>
              <span className="knot" aria-hidden="true" />
              {kind === "trunk" && <span className="stage-number">{stage.number}</span>}
              <span className="stage-name">{stage.title}</span>
              {stage.id === here ? <b className="you-are">{words.here(isBegun)}</b> : steps.length > 0 ? <b>{words.isWritten}</b> : <span className="visually-hidden">{words.isPlanned}</span>}
            </a>
            {inside && stage.id === open && <OpenStage {...props} stage={stage} />}
          </li>
        );
      })}</ol>
    </section>
  );
}

/** What a stage is for, why it comes there, what it has to study, and what it leads to. */
function OpenStage({ program, library, ribbons, studies, current, stage, linkToStage, linkToStep, linkToBook }: RouteProps & { stage: CareerStage }): JSX.Element {
  const steps = program.stages.find(({ id }) => id === stage.id)?.steps ?? [];
  const books = booksOfStage(library, program, stage.id, ribbons);
  const next = stage.leadsTo.flatMap((id) => program.career.find((each) => each.id === id) ?? []);
  // The sheet changes with this link inside, so the focus goes to the stage that opens.
  const leadTo = (id: string): Link => {
    const link = linkToStage(id);
    return { ...link, onClick: (event) => { link.onClick(event); if (event.defaultPrevented) document.getElementById(idOf(id))?.focus({ preventScroll: true }); } };
  };
  const total = program.career.filter(({ kind }) => kind === stage.kind).length;
  return (
    <article className="sheet open-stage" aria-labelledby="open-stage">
      <header>
        <p className="eyebrow">{words.place(stage.kind, stage.number, total)}{steps.length === 0 && <span>{words.isPlanned}</span>}</p>
        <h2 id="open-stage">{stage.title}</h2>
        {stage.about !== "" && <p className="about">{stage.about}</p>}
      </header>
      <Rich as="p" className={steps.length === 0 ? "lead" : "purpose"} html={stage.purpose} />
      {steps.length > 0 && <ol className="steps">{steps.map((step, i) => <Step key={step.activity} step={step} number={i + 1} isCurrent={step === current} studies={studies} link={linkToStep(step.activity)} />)}</ol>}
      <div className="reasons-of-stage">
        {stage.why !== "" && <section><h3>{words.why}</h3><Rich as="p" html={stage.why} /></section>}
        {next.length > 0 && <section><h3>{words.leadsTo}</h3><p>{next.map(({ id, title }, i) => <span key={id}>{i > 0 && (i === next.length - 1 ? " y " : ", ")}<a {...leadTo(id)}>{title}</a></span>)}.</p></section>}
      </div>
      {stage.reading.length > 0 && (
        <details className="what-is-read">
          <summary className="tool"><Icon name="notes" /><span>{words.reading}</span></summary>
          <ol>{stage.reading.map(({ book, what, why, isChecked }, i) => (
            <li key={i}>{book !== "" && <strong>{book}. </strong>}<Rich as="span" html={what} />{why !== "" && <Rich as="p" className="quiet" html={why} />}{!isChecked && <p className="quiet unsure">{words.unsure}</p>}</li>
          ))}</ol>
        </details>
      )}
      {books.length > 0 && <div className="stage-books" role="group" aria-label={words.books}>{books.map((standing) => <Spine key={standing.book.id} {...standing} link={linkToBook(standing.book.id)} />)}</div>}
    </article>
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
        <span className="step-what">{progress === "untouched" ? materialOf(step) : <em>{stopped === null ? words.progress[progress] : texts.terminar.stopped(stopped)}</em>}</span>
      </a>
    </li>
  );
}

/** The ledge of the route and of the library: where to go on. */
export function RouteLedge({ says, next, linkToStep }: { says: string; next: { step: StudySession; started: boolean } | null } & Pick<RouteProps, "linkToStep">): JSX.Element {
  return (
    <footer className="ledge">
      <p>{says}</p>
      {next !== null && <a className="go" data-ready={next.started || undefined} data-lead={!next.started || undefined} {...linkToStep(next.step.activity)}>{words.goOn(next.step.place.position, next.started)}</a>}
    </footer>
  );
}
