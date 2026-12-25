import { useId, type JSX, type RefObject } from "react";
import { NotesOf } from "../notes/NotesOf.tsx";
import { OtherTexts } from "../saving/OtherTexts.tsx";
import { Reworded } from "../saving/Reworded.tsx";
import { useBench } from "../shell/bench.ts";
import { Fold } from "../shell/Fold.tsx";
import { BookDoors, BookNotes, Extra, WhichBooks } from "../shell/Books.tsx";
import { Checked } from "../shell/Hand.tsx";
import { Icon } from "../shell/Icon.tsx";
import { Objectives } from "../shell/Objectives.tsx";
import { OtherWays } from "../shell/OtherWays.tsx";
import { mainBookOf, nameOf, nameOfReading } from "../shell/places.ts";
import { Rich } from "../shell/Rich.tsx";
import { ROUTE } from "../study/address.ts";
import { followingOf, isPhaseClosed, notebookOf, numberOfPhase, phaseOf } from "../study/route.ts";
import { isOwned } from "../study/shelves.ts";
import { placesOf } from "../study/session-state.ts";
import { progressOf, sessionOf } from "../study/studies.ts";
import type { BookInHand, Step, StudySession } from "../study/study-session.ts";
import { texts } from "../texts.ts";
import { AskDoubt } from "../tutor/AskTutor.tsx";
import { Marks } from "./Marks.tsx";

const words = texts.estudio;
/** Longer than this, what is read goes on a line of its own under the book. */
const SHORT = 22;

interface Props { step: Step; session: StudySession; title: RefObject<HTMLHeadingElement | null>; onRead?: (() => void) | undefined }

/** A reading with a book and nothing to answer: what to read, what for, and what to know at the end. One marks it, comes back to that, and goes on. */
export function ReadLight({ step, session, title, onRead }: Props): JSX.Element {
  const { program, view: { studies }, now, to, toSubject } = useBench();
  const progress = progressOf(step, studies);
  const books = session.reading?.kind === "book" ? session.reading.books : [];
  const isOver = progress === "closed" || progress === "skipped";
  const following = isOver ? followingOf(program, studies, step) : null;
  const phase = phaseOf(program, step);
  const closes = phase !== null && progress === "closed" && phase.objectives.length > 0 && isPhaseClosed(program, phase, studies) ? phase : null;
  const label = progress === "closed" ? words.read : progress === "skipped" ? words.skipped : step === now ? words.now : progress === "started" ? words.begun : words.ahead;
  return (
    <>
      <Heading step={step} title={title} label={step.optional ? `${label}, ${words.optional}` : label} isNow={step === now} lead={step.lead} books={books} />
      {progress === "closed" && <Objectives points={session.reference.objectives} of={step} isOver />}
      {closes !== null && <Objectives points={closes.objectives} of={notebookOf(program, closes)} phase={numberOfPhase(program, closes)} isBare />}
      <div className="actions">
        {isOver && <a className="button main" {...(following === null ? to(ROUTE) : toSubject(following))}>{following === null ? words.toRoute : words.goOn(nameOf(following))}<Icon name="forward" /></a>}
        <Marks step={step} isMain onMarked={(mark) => { if (mark === "read") onRead?.(); }}><BookDoors books={books} /></Marks>
      </div>
      {!isOver && step.skipIf !== "" && <p className="help">{words.skipIf} <Rich as="span" html={step.skipIf} /></p>}
      {step.note !== "" && <Rich as="p" className="help" html={step.note} />}
      {progress !== "closed" && <Objectives points={session.reference.objectives} of={step} />}
      <BookNotes key={step.activity} books={books} />
      <While session={session} />
      <OtherWays session={session} />
      <Doubt step={step} />
      <NotesOf subject={step} />
      <Extras session={session} />
      <Folds step={step} session={session} />
    </>
  );
}

/** What one takes from the shelf, large, and why. */
export function Heading({ step, title, label, isNow, lead, books }: { step: Step; title: RefObject<HTMLHeadingElement | null>; label: string; isNow: boolean; lead: string; books: readonly BookInHand[] }): JSX.Element {
  const main = mainBookOf(step);
  // With several books, the title is the only place that names them all.
  const isShort = main === null || main.where.length < SHORT || (step.reading?.kind === "book" && step.reading.books.length > 1);
  return (
    <header className="now-heading">
      <p className="label" data-now={isNow || undefined}>{label}</p>
      <h1 ref={title} tabIndex={-1}>{isShort ? nameOfReading(step) : main.book.short}</h1>
      {!isShort && <p className="where first-capital">{main.where}</p>}
      {main !== null && <p className="about">{step.title}</p>}
      <WhichBooks books={books} />
      <Rich as="p" className="why" html={lead} />
    </header>
  );
}

/** What to have in mind with the book open. */
function While({ session: { reading } }: { session: StudySession }): JSX.Element | null {
  const uses = reading?.kind === "book" ? reading.books.filter(({ use }) => use !== "") : [];
  if (reading?.kind !== "book" || reading.remarks.length + uses.length === 0) return null;
  return (
    <section className="block">
      <h2>{words.while}</h2>
      <ul className="remarks">
        {reading.remarks.map((remark) => (
          <li key={remark.kind + remark.html}><b>{texts.leer.remark(remark)}.</b> {remark.says !== null && <>{texts.leer.says} <Rich as="span" html={remark.says} />. </>}<Rich html={remark.html} /></li>
        ))}
        {uses.map(({ short, use }, i) => (reading.books.length === 1 ? <Rich key={i} as="li" html={use} /> : <li key={i}><b>{short}.</b> <Rich as="span" html={use} /></li>))}
      </ul>
    </section>
  );
}

/** It is saved as one writes, next to its reading. */
function Doubt({ step }: { step: Step }): JSX.Element | null {
  const { view: { studies }, record } = useBench();
  const id = useId();
  const [place] = placesOf(step);
  const state = sessionOf(step, studies);
  if (place === undefined) return null;
  const text = state.doubts.find((doubt) => doubt.place === place)?.text ?? "";
  return (
    <section className="block">
      <h2 id={id}>{words.doubts}</h2>
      <div className="field"><textarea rows={2} aria-labelledby={id} placeholder={words.doubtPlaceholder} value={text}
        onChange={(event) => record(step, { type: "doubt", place, text: event.target.value })} /></div>
      <AskDoubt subject={step} text={text} place={null} />
      <OtherTexts about={place} isDoubt state={state} dispatch={(event) => record(step, event)} />
      {state.doubts.filter((doubt) => doubt.place !== place).map((doubt) => <p key={doubt.place} className="my-words">{doubt.text}</p>)}
      {state.earlier.length > 0 && <Fold name={texts.hand.earlier}>{state.earlier.map(({ about, text, at, utcOffset, askedAs }) => (
        <section key={about + at}><p className="my-words">{text}</p><p className="faint">{texts.hand.writtenOn(at, utcOffset)}</p><Reworded askedAs={askedAs} open /></section>
      ))}</Fold>}
    </section>
  );
}

function Extras({ session: { after } }: { session: StudySession }): JSX.Element | null {
  const { program, toSubject } = useBench();
  if (after.optional.length + after.exercises.length === 0) return null;
  return (
    <section className="block">
      <h2>{words.more}</h2>
      {after.optional.map((book, i) => <Extra key={i} book={book} />)}
      {program.problems.filter(({ exercise }) => after.exercises.some((each) => each.exercise === exercise)).map((problem) => (
        <p key={problem.exercise}>{words.problem} <a {...toSubject(problem)}>{problem.title}</a></p>
      ))}
    </section>
  );
}

/** What is only for whoever doubts: the edition, what it needs, and who checked what. */
function Folds({ step, session: { reading, reference } }: { step: Step; session: StudySession }): JSX.Element {
  const { library } = useBench();
  const books = reading?.kind === "book" ? reading.books.filter(({ id, note }) => note !== "" && isOwned(library, id)) : [];
  const isSingle = reading?.kind === "book" && reading.books.length === 1;
  return (
    <div className="block folds" key={step.activity}>
      {books.map(({ id, title, edition, note }) => <Fold key={id} name={isSingle ? words.edition : texts.hand.copy(title)}><Rich as="p" html={edition} /><Rich html={note} /></Fold>)}
      {reference.prerequisites.length > 0 && <Fold name={texts.hand.prerequisites}><ul>{reference.prerequisites.map(({ name, relation, note }) => (
        <li key={name}><Rich as="span" className="strong" html={name} />. {texts.hand.relations[relation]}. <Rich as="span" html={note} /></li>
      ))}</ul></Fold>}
      <Fold name={words.sources}>{reference.checks.map((check, i) => <Checked key={i} check={check} />)}</Fold>
    </div>
  );
}
