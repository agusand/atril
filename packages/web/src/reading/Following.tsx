import type { JSX } from "react";
import { useBench } from "../shell/bench.ts";
import { Icon } from "../shell/Icon.tsx";
import { nameOfReading } from "../shell/places.ts";
import { Sign } from "../shell/Sign.tsx";
import { addressOfPart } from "../study/address.ts";
import { booksInOrder, countOf, isBehind, itemsOfPhase, numberOfPhase, phaseOfSubject, statusOf, stepsOfStage } from "../study/route.ts";
import type { Subject } from "../study/study-session.ts";
import { texts } from "../texts.ts";

const words = texts.estudio;

/** The phase where one is, with what comes and the next change of book, which one has to take from the shelf. */
export function Following({ subject }: { subject: Subject }): JSX.Element | null {
  const { program, view: { studies }, now, to, toSubject } = useBench();
  const phase = phaseOfSubject(program, subject);
  const stage = program.stages.find(({ phases }) => phase !== null && phases.includes(phase));
  if (phase === null || stage === undefined) return null;
  const items = itemsOfPhase(program, phase);
  const from = items.indexOf(subject);
  const changes = booksInOrder(stepsOfStage(stage)).filter(({ step, change }) => change !== null && items.indexOf(step) > from);
  const [next] = changes;
  const named = stage.phases.filter(({ id }) => id !== null);
  const number = numberOfPhase(program, phase);
  const coming = named[number];
  const count = countOf(phase.steps, (step) => isBehind(step, studies));
  return (
    <aside className="following" aria-label={words.following}>
      <p className="faint">{phase.id === null ? texts.biblioteca.kindOf[stage.kind](stage.number) : words.phaseOf(number, named.length)}</p>
      <h2><a {...to(addressOfPart(program.id, phase.id ?? stage.id))}>{phase.id === null ? stage.title : phase.title}</a></h2>
      <ol>{items.map((item) => {
        const isProblem = "exercise" in item;
        return (
          <li key={isProblem ? item.exercise : item.activity}>
            {next !== undefined && next.step === item && next.book !== null && next.change !== null && <p className="change-of-book"><Icon name="change" size={12} />{words.changes[next.change](next.book.short)}</p>}
            <a className="item" {...toSubject(item)} aria-current={item === subject ? "true" : undefined}>
              <Sign status={statusOf(item, studies, now)} isProblem={isProblem} />
              <span><b>{isProblem ? words.onPaper : nameOfReading(item)}</b><span className="faint">{item.title}</span></span>
            </a>
          </li>
        );
      })}</ol>
      <p className="faint">{words.left(count)}{coming !== undefined && words.then(`${texts.shell.phase(number + 1).toLowerCase()}, ${coming.title}`)}</p>
    </aside>
  );
}
