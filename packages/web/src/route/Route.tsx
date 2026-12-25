import { useEffect, useRef, useState, type JSX, type RefObject } from "react";
import { NotesOf } from "../notes/NotesOf.tsx";
import { useBench } from "../shell/bench.ts";
import { Folding } from "../shell/Fold.tsx";
import { BookDoor } from "../shell/Books.tsx";
import { Icon } from "../shell/Icon.tsx";
import { Objectives } from "../shell/Objectives.tsx";
import { Rich } from "../shell/Rich.tsx";
import { Button } from "../shell/Tool.tsx";
import { addressOfBook, addressOfPart } from "../study/address.ts";
import { sayParts } from "../study/parts.ts";
import { countOf, isPhaseClosed, keptOutside, MARKS, notebookOf, numberOfPhase, phaseOfSubject, problemsEndedBy, stepsOf, stepsOfStage } from "../study/route.ts";
import { isOpen } from "../study/studies.ts";
import { isOwned, neededBy } from "../study/shelves.ts";
import { stageKinds, type LibraryBook, type Phase, type Stage, type Step } from "../study/study-session.ts";
import { texts } from "../texts.ts";
import { Box, ReadingRow, Readings, type Choosing } from "./Readings.tsx";

const words = texts.programa;

interface Props {
  /** A stage or a phase that comes from another screen: it is open and in sight. */
  chosen: string | null;
  /** Whether one came back to it: then it stays where it was left. */
  isBack: boolean;
  /** Whether one came to say what was read before. */
  begins: "looking" | "marking";
  /** What is unfolded. It stays so when one goes and comes back. */
  unfolded: ReadonlySet<string>;
  onUnfold: (unfolded: ReadonlySet<string>) => void;
  title: RefObject<HTMLHeadingElement | null>;
}

/** The whole career: stages that unfold into phases, and phases into readings. */
export function Route({ chosen, isBack, begins, unfolded, onUnfold, title }: Props): JSX.Element {
  const { program, view: { studies }, say } = useBench();
  const [isMarking, setMarking] = useState(begins === "marking");
  const [selected, select] = useState<ReadonlySet<string>>(new Set());
  const sheet = useRef<HTMLDivElement>(null);
  const steps = stepsOf([program]);
  const left = keptOutside(program, studies).steps;

  useEffect(() => { if (chosen !== null && !isBack) sheet.current?.querySelector(`[data-part="${chosen}"]`)?.scrollIntoView({ block: "start" }); }, [chosen, isBack]);
  const finish = (): void => { setMarking(false); select(new Set()); };
  useEffect(() => {
    if (!isMarking) return;
    const leave = ({ key }: KeyboardEvent): void => {
      if (key !== "Escape" || document.querySelector("dialog[open]") !== null) return;
      setMarking(false);
      select(new Set());
    };
    addEventListener("keydown", leave);
    return () => removeEventListener("keydown", leave);
  }, [isMarking]);

  const unread = (some: readonly Step[]): string[] => some.filter((step) => isOpen(step, studies)).map(({ activity }) => activity);
  const choosing: Choosing | null = !isMarking ? null : {
    chosen: selected,
    toggle: (some) => {
      const own = unread(some);
      select(new Set(own.every((id) => selected.has(id)) ? [...selected].filter((id) => !own.includes(id)) : [...selected, ...own]));
    },
    until: (step) => select(new Set(unread(steps.slice(0, steps.indexOf(step) + 1)))),
  };
  const mark = (): void => {
    const read = steps.filter(({ activity }) => selected.has(activity));
    // The problems of the phases that this ends wait in their place: what one read long ago does not stand in the way.
    say(words.markedMany(read.length), [
      ...read.map((subject) => ({ subject, event: MARKS.read })),
      ...problemsEndedBy(program, studies, read).map((subject) => ({ subject, event: { type: "mark", closed: "halfway" } as const })),
    ]);
    finish();
  };
  const toggle = (id: string): void => onUnfold(unfolded.has(id) ? new Set([...unfolded].filter((each) => each !== id)) : new Set([...unfolded, id]));

  return (
    <div className="sheet-page wide" ref={sheet}>
      <header className="page-heading">
        <div><h1 ref={title} tabIndex={-1} className="page-title">{words.title}</h1><p className="soft">{isMarking ? words.marking : words.what}</p></div>
        {steps.length > 0 && <Button icon="many" aria-pressed={isMarking} onClick={() => (isMarking ? finish() : setMarking(true))}>{words.mark}</Button>}
      </header>
      {stageKinds.map((kind) => {
        const stages = program.stages.filter((stage) => stage.kind === kind);
        return stages.length > 0 && (
          <section key={kind} className="part">
            <h2>{words.kinds[kind]}<span className="faint">{words.kindsWhat[kind]}</span></h2>
            <ul className="rows">{stages.map((stage) => <StageRow key={stage.id} stage={stage} unfolded={unfolded} onToggle={toggle} choosing={choosing} />)}</ul>
          </section>
        );
      })}
      {!isMarking && left.length > 0 && (
        <section className="part">
          <h2>{words.outside}<span className="faint">{words.outsideWhat}</span></h2>
          <ol className="readings">{left.map((step) => <li key={step.activity} className="row-with-box"><ReadingRow step={step} choosing={null} /></li>)}</ol>
        </section>
      )}
      {isMarking && (
        <div className="marking-bar" role="region" aria-label={words.bar}>
          <p aria-live="polite">{selected.size === 0 ? words.choose : words.chosen(selected.size)}</p>
          <Button kind="quiet" keys="Esc" onClick={finish}>{words.cancel}</Button>
          <Button kind="main" disabled={selected.size === 0} onClick={mark}>{words.markChosen}</Button>
        </div>
      )}
    </div>
  );
}

interface RowProps { unfolded: ReadonlySet<string>; onToggle: (id: string) => void; choosing: Choosing | null }

function StageRow({ stage, ...row }: { stage: Stage } & RowProps): JSX.Element {
  const { program, view: { studies }, to } = useBench();
  const { id, number, title, about, purpose, why, leadsTo, phases } = stage;
  const isUnfolded = row.unfolded.has(id);
  const steps = stepsOfStage(stage);
  const named = phases.filter((phase) => phase.id !== null);
  const next = leadsTo.flatMap((each) => program.stages.find((other) => other.id === each) ?? []);
  const datum = steps.length === 0 ? words.planned : named.length === 0 ? words.readings(countOf(steps, (step) => !isOpen(step, studies)))
    : words.closedPhases(named.filter((phase) => isPhaseClosed(program, phase, studies)).length, named.length);
  return (
    <li data-part={id}>
      <button type="button" className="row stage" aria-expanded={isUnfolded} aria-controls={`s-${id}`} onClick={() => row.onToggle(id)}>
        <Icon name="unfold" /><span className="row-title"><span className="order">{number}</span>{title}</span><Rich as="span" className="row-about" html={about} /><span className="row-datum">{datum}</span>
      </button>
      <Folding id={`s-${id}`} isOpen={isUnfolded}>
        <div className="inside">
          <Rich html={purpose} />
          {why !== "" && <Rich className="soft" html={why} />}
          {next.length > 0 && <p className="faint">{words.leadsTo} {next.map((each, i) => (
            <span key={each.id}>{i > 0 && (i === next.length - 1 ? " y " : ", ")}<a {...to(addressOfPart(program.id, each.id))}>{each.title}</a></span>
          ))}.</p>}
          <Works stage={stage} />
        </div>
        {phases.map((phase) => (phase.id === null ? <div key="own" className="phase"><Readings phase={phase} choosing={row.choosing} /></div> : <PhaseRow key={phase.id} phase={phase} id={phase.id} {...row} />))}
      </Folding>
    </li>
  );
}

/** What is planned to be read, in order. */
function Works({ stage }: { stage: Stage }): JSX.Element | null {
  const { to, library } = useBench();
  const works = neededBy(stage);
  if (works.length === 0) return null;
  return (
    <>
      <h3>{words.reading}</h3>
      <ol className="works">{works.map(({ book, short, parts, note, isToConsult, remarks, isChecked, doubt }, i) => (
        <li key={i}>
          <a {...to(addressOfBook(book))}>{short}</a>
          <div>
            <span className="first-capital">{parts.length === 0 ? words.whole : sayParts(parts)}</span>
            {note !== "" && <Rich as="p" className="faint" html={note} />}
            {isToConsult && <p className="faint">{words.toConsult}</p>}
            {remarks.map((remark, n) => <p key={n} className="faint">{words.remarks[remark.kind]} {sayParts(remark.parts)}. <Rich as="span" html={remark.note} /></p>)}
            <Having book={library.find(({ id }) => id === book)} isOwned={isOwned(library, book)} />
            {!isChecked && <p className="faint">{words.unsure}</p>}
            {doubt !== "" && <Rich as="p" className="faint" html={doubt} />}
          </div>
        </li>
      ))}</ol>
    </>
  );
}

/** Whether the person has a book that a stage needs or, if not, where it opens. */
function Having({ book, isOwned: isOwn }: { book: LibraryBook | undefined; isOwned: boolean }): JSX.Element | null {
  if (book === undefined) return null;
  if (isOwn) return <p className="faint">{texts.biblioteca.own}.</p>;
  if (book.url !== null) return <p className="actions"><BookDoor url={book.url} how={book} /></p>;
  return <p className="faint">{book.own === null ? texts.libro.missing : texts.biblioteca.maybeOwn}.</p>;
}

function PhaseRow({ phase, id, unfolded, onToggle, choosing }: { phase: Phase; id: string } & RowProps): JSX.Element {
  const { program, view: { studies }, now } = useBench();
  const isUnfolded = unfolded.has(id);
  const number = numberOfPhase(program, phase);
  const name = texts.shell.phase(number);
  const pending = phase.steps.filter((step) => isOpen(step, studies));
  const count = countOf(phase.steps, (step) => !isOpen(step, studies));
  const isHere = now !== null && phaseOfSubject(program, now) === phase;
  const notebook = notebookOf(program, phase);
  const last = phase.steps.at(-1);
  const datum = phase.steps.length === 0 ? words.planned : isPhaseClosed(program, phase, studies) ? words.closed
    : count.done < count.all ? words.readings(count) : words.missingProblem;
  return (
    <div className="phase" data-part={id}>
      <div className="row-with-box">
        {choosing !== null && <Box name={`${name}, ${phase.title}`} steps={phase.steps} choosing={choosing} />}
        <button type="button" className="row" aria-expanded={isUnfolded} aria-controls={`p-${id}`} onClick={() => onToggle(id)}>
          <Icon name="unfold" /><span className="row-title"><span className="order">{name}</span>{phase.title}</span>
          <span className="row-datum">{isHere && <span className="here">{words.here}</span>}<span>{datum}</span></span>
        </button>
        {choosing !== null && pending.length > 0 && last !== undefined && <Button kind="quiet" aria-label={words.untilWhat(`la ${name.toLowerCase()}`)} onClick={() => choosing.until(last)}>{words.until}</Button>}
      </div>
      <Folding id={`p-${id}`} isOpen={isUnfolded}>
        {phase.outcome !== "" && <Rich as="p" className="outcome" html={phase.outcome} />}
        {choosing === null && <Objectives points={phase.objectives} of={notebook} phase={number} isBare />}
        <Readings phase={phase} choosing={choosing} />
        {choosing === null && notebook !== null && <div className="phase-notes"><NotesOf subject={notebook} /></div>}
      </Folding>
    </div>
  );
}
