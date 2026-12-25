import type { JSX, RefObject } from "react";
import type { Link } from "../navigation.ts";
import { Written } from "../notes/Written.tsx";
import type { Away } from "../saving/copies-state.ts";
import { subjectOfReference } from "../saving/translate.ts";
import { useBench } from "../shell/bench.ts";
import { Icon } from "../shell/Icon.tsx";
import { nameOf, nameOfPlace, nameOfReading, readingsWith } from "../shell/places.ts";
import { Sign } from "../shell/Sign.tsx";
import { addressOfBook, addressOfPart, addressOfProgram, MARKING, NOTES, STUDY } from "../study/address.ts";
import { leftOpen } from "../study/home.ts";
import { countOf, isPhaseClosed, itemsOf, itemsOfPhase, nowOf, numberOfPhase, phaseOfSubject, problemsOf, statusOf, stepsOf } from "../study/route.ts";
import { keyOf, progressOf, referenceOf, sessionOf, type Studies } from "../study/studies.ts";
import { bookOfEdition } from "../study/shelves.ts";
import type { Notebook, Program, Subject } from "../study/study-session.ts";
import { texts } from "../texts.ts";
import type { Summary, useSummary } from "./use-summary.ts";
import { Weeks } from "./Weeks.tsx";

const words = texts.inicio;
/** How many problems, and how many readings that were left open, are named. */
const [MOST_PROBLEMS, MOST_OPEN] = [5, 2];

const hasBegun = (program: Program, studies: Studies): boolean => itemsOf(program).some((subject) => studies[keyOf(subject)]?.begun === true);

interface Props {
  /** What the study counts of everything that is recorded. */
  summary: ReturnType<typeof useSummary>;
  onChoose: (program: string) => void;
  /** The copy outside of the computer. When it is well nothing is said here, and a public one has a notice of its own. */
  away: Away | null;
  title: RefObject<HTMLHeadingElement | null>;
}

/** The programs, each one with where one is in it, and what was done. */
export function Home({ summary, onChoose, away, title }: Props): JSX.Element {
  const { programs, view: { studies }, to } = useBench();
  const isBegun = programs.some((program) => hasBegun(program, studies));
  return (
    <div className="sheet-page home">
      <h1 ref={title} tabIndex={-1} className="page-title">{words.title}</h1>
      {programs.map((program) => <ProgramCard key={program.id} program={program} onChoose={() => onChoose(program.id)} />)}
      {programs.length === 1 && <p className="other-programs"><Icon name="more" />{words.single}</p>}
      <h2 className="section-title">{words.soFar}</h2>
      {isBegun ? typeof summary === "string" ? <p className="empty" role="status">{words[summary]}</p> : <Figures summary={summary} /> : <><p className="empty">{words.nothing}</p><p className="actions"><a className="button plain" {...to(MARKING)}><Icon name="many" />{words.mark}</a></p></>}
      {away !== null && away.kind !== "kept" && away.kind !== "public" && isBegun && <p className="faint away">{texts.copies.away(away)}</p>}
    </div>
  );
}

function ProgramCard({ program, onChoose }: { program: Program; onChoose: () => void }): JSX.Element {
  const { view: { studies, lasts }, to, toSubject } = useBench();
  const now = nowOf(program, studies);
  const isBegun = hasBegun(program, studies);
  const begun = leftOpen(stepsOf([program]), studies, now, lasts[program.id] ?? null).slice(0, MOST_OPEN);
  // The section that opens is that of this program, so it is chosen before going.
  const choosing = (link: Link): Link => ({ ...link, onClick: (event) => { onChoose(); link.onClick(event); } });
  return (
    <section className="program-card" aria-label={program.title}>
      <div className="program-head">
        <div>
          <h2><a {...choosing(to(addressOfProgram(program.id)))}><Icon name="program" size={18} />{program.title}</a></h2>
          <p className="soft">{whereIn(program, now, isBegun)}</p>
        </div>
        {now === null ? <a className="button plain" {...choosing(to(addressOfProgram(program.id)))}>{words.seeRoute}</a> : (
          <div className="go-on">
            <p><span className="faint">{isBegun ? words.next : words.first}</span><b>{nameOf(now)}</b></p>
            <a className="button main" {...choosing(to(STUDY))}>{isBegun ? words.goOn : words.start}<Icon name="forward" /></a>
          </div>
        )}
      </div>
      <Strip program={program} now={now} />
      {begun.length > 0 && <p className="left-open"><span className="faint">{words.leftOpen}:</span>{begun.map((step) => {
        const place = step.acts.length > 1 ? nameOfPlace(step, sessionOf(step, studies).place) : null;
        return <a key={step.activity} {...toSubject(step)}>{nameOfReading(step)}{place !== null && <span className="faint">, {place}</span>}</a>;
      })}</p>}
    </section>
  );
}

function whereIn(program: Program, now: Subject | null, isBegun: boolean): string {
  if (now === null) return stepsOf([program]).length === 0 ? words.unwritten : words.done;
  const phase = phaseOfSubject(program, now);
  const stage = program.stages.find(({ phases }) => phases.some((each) => each === phase));
  if (phase === null || stage === undefined) return "";
  const named = stage.phases.filter(({ id }) => id !== null).length;
  if (!isBegun && stage === program.stages[0]) return words.begins(stage.title, named);
  return phase.id === null ? words.going(stage.number, null, named, stage.title) : words.going(stage.number, numberOfPhase(program, phase), named, phase.title);
}

/** The stage where one is, at a glance: a stroke for each reading and a square for each problem, by phases. */
function Strip({ program, now }: { program: Program; now: Subject | null }): JSX.Element | null {
  const { view: { studies }, to } = useBench();
  const stage = program.stages.find(({ phases }) => phases.some((phase) => now !== null && itemsOfPhase(program, phase).includes(now)));
  if (stage === undefined) return null;
  return (
    <ol className="strip" aria-label={words.phases(stage.number)}>{stage.phases.filter(({ steps }) => steps.length > 0).map((phase) => {
      const items = itemsOfPhase(program, phase);
      const isHere = now !== null && items.includes(now);
      const part = phase.id ?? stage.id;
      const name = phase.id === null ? stage.title : `${texts.shell.phase(numberOfPhase(program, phase))}, ${phase.title}`;
      return (
        <li key={part} style={{ flexGrow: items.length }}>
          <a {...to(addressOfPart(program.id, part))} aria-current={isHere ? "step" : undefined} data-tip={phase.title || stage.title}
            aria-label={words.phaseIs(name, isPhaseClosed(program, phase, studies) ? "closed" : isHere ? "here" : "open")}>
            <span className="strokes">{items.map((item) => <i key={keyOf(item)} data-problem={"exercise" in item || undefined} data-status={statusOf(item, studies, now)} />)}</span>
            {phase.id !== null && <span className="number">{numberOfPhase(program, phase)}</span>}
          </a>
        </li>
      );
    })}</ol>
  );
}

const sum = (numbers: readonly number[]): number => numbers.reduce((total, each) => total + each, 0);

/** What was done, as the study counts it. */
function Figures({ summary: { programs: counted, doubts } }: { summary: Summary }): JSX.Element {
  const { programs, library, view: { studies }, now, to, toSubject } = useBench();
  const [read, skipped, closed, open] = [sum(counted.map(({ readings }) => readings.completed)), sum(counted.map(({ readings }) => readings.skipped)), sum(counted.map(({ closedPhases }) => closedPhases.length)), sum(counted.map(({ openDoubts }) => openDoubts))];
  const problems = counted.flatMap((program) => program.problems);
  const [done, later] = [problems.filter(({ status }) => status === "done").sort((a, b) => b.occurredAt - a.occurredAt), problems.filter(({ status }) => status === "postponed")];
  const named = [...later, ...done].slice(0, MOST_PROBLEMS);
  const subjects: readonly Notebook[] = [...stepsOf(programs), ...problemsOf(programs)];
  return (
    <div className="figures">
      <section>
        <h3><b>{read}</b> {words.reads(read)}{skipped > 0 && <span className="faint">{words.skipped(skipped)}</span>}</h3>
        <ul className="by-book">{counted.flatMap(({ id, books }) => books.map(({ edition, written, completed }) => {
          const book = bookOfEdition(library, edition);
          const own = programs.find((program) => program.id === id);
          return book !== undefined && own !== undefined && (
            <li key={`${id} ${edition}`}><a {...to(addressOfBook(book.id))}>
              <span>{book.short}</span><span className="faint">{words.ofBook(countOf(readingsWith(stepsOf([own]), book.id), (step) => progressOf(step, studies) === "closed"))}</span>
              <span className="sticks" aria-hidden="true">{Array.from({ length: written }, (_, i) => <i key={i} data-read={i < completed || undefined} />)}</span>
            </a></li>
          );
        }))}</ul>
      </section>
      <section>
        <h3><b>{done.length}</b> {words.solved(done.length)}<span className="faint">{words.closed(closed)}</span></h3>
        <ul className="short-list">{named.flatMap(({ reference, status, outcome }) => {
          const problem = problemsOf(programs).find((each) => referenceOf(each) === reference);
          if (problem === undefined) return [];
          const said = status === "postponed" ? texts.status.later : outcome === null ? texts.status.done : texts.problemas.judgements[outcome === "understood" ? "understood" : "review"];
          return [<li key={reference}><a {...toSubject(problem)}><Sign isProblem status={statusOf(problem, studies, now)} /><span>{problem.title}</span><span className="faint">{said}</span></a></li>];
        })}</ul>
        {named.length === 0 && <p className="empty">{words.noProblems}</p>}
      </section>
      <section>
        <h3><b>{open}</b> {words.doubts(open)}</h3>
        {doubts.length === 0 ? <p className="empty">{words.noDoubts}</p> : <ul className="last-doubts">{doubts.map(({ writing, value, owners, title }) => {
          const [subject] = owners.flatMap((owner) => subjectOfReference(subjects, owner) ?? []);
          return <li key={writing}><Written text={value.text} /><p className="faint">{subject === undefined ? title : <a {...toSubject(subject)}>{nameOf(subject)}</a>}</p></li>;
        })}</ul>}
        <p><a className="more-link" {...to(NOTES)}>{words.allNotes}</a></p>
      </section>
      <Weeks done={counted.flatMap((program) => program.done)} />
    </div>
  );
}
