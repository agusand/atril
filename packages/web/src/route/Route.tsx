import { useEffect, useRef, useState, type JSX, type ReactNode, type RefObject } from "react";
import type { Link } from "../navigation.ts";
import { Spine } from "../library/Spine.tsx";
import { Icon } from "../shell/Icon.tsx";
import { materialOf, nameOfPlace } from "../shell/places.ts";
import { Marks } from "../shell/Marks.tsx";
import { Rich } from "../shell/Rich.tsx";
import { Tool } from "../shell/Tool.tsx";
import { useMedia } from "../shell/use-media.ts";
import { isReadingLeft } from "../study/home.ts";
import { sayParts } from "../study/parts.ts";
import { booksInOrder, isLight, MARKS, problemOf, standingOfProblem, stepsOfStage, type Reading } from "../study/route.ts";
import type { SessionEvent } from "../study/session-state.ts";
import { booksOfStage, trunkOf, type Ribbon } from "../study/shelves.ts";
import { isOpen, progressOf, sessionOf, type Studies } from "../study/studies.ts";
import { stageKinds, type LibraryBook, type Phase, type Program, type Stage, type StageKind, type Step, type Work } from "../study/study-session.ts";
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
  current: Step | null;
  here: string | null;
  /** The stage that is open. */
  open: string | null;
  linkToStage: (stage: string) => Link;
  linkToStep: (activity: string) => Link;
  linkToProblem: (exercise: string) => Link;
  onMark: (step: Step, event: SessionEvent) => void;
  linkToBook: (book: string) => Link;
  title: RefObject<HTMLHeadingElement | null>;
}

/** The whole career as one thread: where one is, what each stage is for, and what comes after. One stage is open; all of them can be. */
export function Route(props: RouteProps): JSX.Element {
  const { program, open, title } = props;
  // On the phone the open stage goes inside the thread, where it was touched.
  const isNarrow = useMedia("(max-width: 900px)");
  const stage = program.stages.find(({ id }) => id === open);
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
  const stages = program.stages.filter((stage) => stage.kind === kind);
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
        const steps = stepsOfStage(stage);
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

/** What a stage is for, why it comes there, what is read in it, and what it leads to. */
function OpenStage(props: RouteProps & { stage: Stage }): JSX.Element {
  const { program, library, ribbons, stage, linkToStage, linkToBook } = props;
  const isWritten = stepsOfStage(stage).length > 0;
  const books = booksOfStage(library, stage, ribbons);
  const next = stage.leadsTo.flatMap((id) => program.stages.find((each) => each.id === id) ?? []);
  // The sheet changes with this link inside, so the focus goes to the stage that opens.
  const leadTo = (id: string): Link => {
    const link = linkToStage(id);
    return { ...link, onClick: (event) => { link.onClick(event); if (event.defaultPrevented) document.getElementById(idOf(id))?.focus({ preventScroll: true }); } };
  };
  const total = program.stages.filter(({ kind }) => kind === stage.kind).length;
  return (
    <article className="sheet open-stage" aria-labelledby="open-stage">
      <header>
        <p className="eyebrow">{words.place(stage.kind, stage.number, total)}{!isWritten && <span>{words.isPlanned}</span>}</p>
        <h2 id="open-stage">{stage.title}</h2>
        {stage.about !== "" && <Rich as="p" className="about" html={stage.about} />}
      </header>
      <Rich className={isWritten ? "purpose" : "lead"} html={stage.purpose} />
      {stage.phases.length > 0 && <Phases {...props} />}
      <div className="reasons-of-stage">
        {stage.why !== "" && <section><h3>{words.why}</h3><Rich html={stage.why} /></section>}
        {next.length > 0 && <section><h3>{words.leadsTo}</h3><p>{next.map(({ id, title }, i) => <span key={id}>{i > 0 && (i === next.length - 1 ? " y " : ", ")}<a {...leadTo(id)}>{title}</a></span>)}.</p></section>}
      </div>
      {stage.works.length > 0 && <Works works={stage.works} />}
      {books.length > 0 && <div className="stage-books" role="group" aria-label={words.books}>{books.map((standing) => <Spine key={standing.book.id} {...standing} link={linkToBook(standing.book.id)} />)}</div>}
    </article>
  );
}

/** What is planned to be read, in order. */
function Works({ works }: { works: readonly Work[] }): JSX.Element {
  return (
    <section className="what-is-read">
      <h3>{words.reading}</h3>
      <ol>{works.map(({ title, parts, note, isToConsult, remarks, isChecked, doubt }, i) => (
        <li key={i}><strong>{title}.</strong> {parts.length === 0 ? words.whole : capital(sayParts(parts))}.
          {isToConsult && <p className="quiet">{words.toConsult}</p>}
          {note !== "" && <Rich as="p" className="quiet" html={note} />}
          {remarks.map((remark, n) => <p key={n} className="quiet">{words.remarks[remark.kind]} {sayParts(remark.parts)}. <Rich as="span" html={remark.note} /></p>)}
          {!isChecked && <p className="quiet unsure">{words.unsure}</p>}
          {doubt !== "" && <Rich as="p" className="quiet unsure" html={doubt} />}
        </li>
      ))}</ol>
    </section>
  );
}

const capital = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);

/** The stretches of a stage: the one where one is is open. The readings go in order, with each change of book. */
function Phases({ stage, ...props }: RouteProps & { stage: Stage }): JSX.Element {
  const { program, studies, current, linkToProblem } = props;
  const readings = booksInOrder(stepsOfStage(stage));
  const named = stage.phases.filter(({ id }) => id !== null);
  return (
    <>{stage.phases.map((phase) => {
      const own = readings.filter(({ step }) => phase.steps.includes(step));
      const list = <ol className="readings">{own.map((reading) => <ReadingRow key={reading.step.activity} {...props} reading={reading} isCurrent={reading.step === current} />)}</ol>;
      if (phase.id === null) return <div key="steps">{list}</div>;
      const problem = problemOf([program], phase.closing);
      const isHere = own.some(({ step }) => step === current);
      return (
        <Fold key={phase.id} isOpen={isHere}>
          <summary><b>{words.phase(named.indexOf(phase) + 1)}</b> {phase.title}<span className="count">{own.filter(({ step }) => !isOpen(step, studies)).length} / {own.length}</span></summary>
          {phase.outcome !== "" && <p className="quiet">{words.outcome}: <Rich as="span" html={phase.outcome} /></p>}
          {own.length === 0 ? <p>{words.phasePlanned}</p> : list}
          {problem !== null ? <p className="closing"><Icon name="paper" /> {words.closing}: <a {...linkToProblem(problem.exercise)}>{problem.title}</a> <em>{words.problem[standingOfProblem(sessionOf(problem, studies))]}</em></p>
            : own.length > 0 && <p className="quiet">{words.noClosing}</p>}
          <PhaseRead {...props} phase={phase} />
        </Fold>
      );
    })}</>
  );
}

/** It begins open or closed, and from then on only the person moves it: marking the last reading does not close it under their hand. */
function Fold({ isOpen: begins, children }: { isOpen: boolean; children: ReactNode }): JSX.Element {
  const [wasOpen] = useState(begins);
  return <details className="phase" open={wasOpen || undefined}>{children}</details>;
}

/** For whoever read all of it before Atril: each reading can be taken back by itself. */
function PhaseRead({ phase, studies, onMark }: Pick<RouteProps, "studies" | "onMark"> & { phase: Phase }): JSX.Element | null {
  const left = phase.steps.filter((step) => isOpen(step, studies));
  if (left.length < 2) return null;
  return <Tool icon="saved" onClick={() => { for (const step of left) onMark(step, MARKS.read); }}>{words.phaseRead}</Tool>;
}

function ReadingRow({ reading: { step, book, change }, isCurrent, studies, linkToStep, onMark }: Pick<RouteProps, "studies" | "linkToStep" | "onMark"> & { reading: Reading; isCurrent: boolean }): JSX.Element {
  const progress = progressOf(step, studies);
  const state = sessionOf(step, studies);
  const stopped = progress === "started" && isReadingLeft(step, state) ? nameOfPlace(step, state.place) : null;
  const said = progress === "untouched" ? null : stopped !== null ? texts.terminar.stopped(stopped) : progress === "closed" && isLight(step) ? words.read : words.progress[progress];
  return (
    <li data-progress={progress}>
      {change !== null && book !== null && <p className="change-of-book"><Icon name="books" /> {words.changes[change](book.title)}</p>}
      <div className="reading-row">
        <a {...linkToStep(step.activity)} aria-current={isCurrent ? "step" : undefined}>
          <span className="number" aria-hidden="true">{step.place.position}</span>
          <span className="step-title">{step.title}</span>
          <span className="step-what">{materialOf(step)} {said !== null && <em>{said}</em>}</span>
        </a>
        <Marks step={step} studies={studies} onMark={onMark} />
      </div>
      {(step.optional || step.skipIf !== "" || step.note !== "") && <p className="quiet why-skip">
        {step.optional && step.reading !== null && words.optional} {step.skipIf !== "" && <>{words.skipIf} <Rich as="span" html={step.skipIf} /> </>}<Rich as="span" html={step.note} />
      </p>}
    </li>
  );
}

/** The ledge of the route and of the library: where to go on. */
export function RouteLedge({ says, next, linkToStep }: { says: string; next: { step: Step; started: boolean } | null } & Pick<RouteProps, "linkToStep">): JSX.Element {
  return (
    <footer className="ledge">
      <p>{says}</p>
      {next !== null && <a className="go" data-ready={next.started || undefined} data-lead={!next.started || undefined} {...linkToStep(next.step.activity)}>{next.step.title}</a>}
    </footer>
  );
}
