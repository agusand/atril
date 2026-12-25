import type { JSX } from "react";
import { Objectives } from "../shell/Objectives.tsx";
import { Rich } from "../shell/Rich.tsx";
import type { StudySession } from "../study/study-session.ts";
import { texts } from "../texts.ts";
import type { ActProps } from "./act-props.ts";

const words = texts.empezar;

/** The opening of an activity that has nothing to recall: what it is, what it needs and how it goes. */
export function Begin({ session, linkTo, linkToStep, title }: ActProps): JSX.Element {
  const needed = session.reference.prerequisites.filter(({ relation }) => relation === "strict" || relation === "recommended");
  return (
    <article className="sheet folded beginning">
      <header>
        <h1 ref={title} tabIndex={-1}>{session.title}</h1>
        <Rich as="p" className="lead" html={session.summary} />
        <Rich className="quiet" html={session.motivation} />
        <Objectives points={session.reference.objectives} of={session} />
        {needed.length > 0 && <section>
          <h2>{words.needed}</h2>
          <ul className="needed">{needed.map(({ name, step }) => <li key={name}>{step === null ? <Rich as="span" html={name} /> : <a {...linkToStep(step)}><Rich as="span" html={name} /></a>}</li>)}</ul>
        </section>}
      </header>
      <div className="how">
        {session.reading === null && <Rich html={session.instructions} className="instructions" />}
        <Doors session={session} linkTo={linkTo} />
      </div>
    </article>
  );
}

/** The conversations that an activity offers, each with its door. */
function Doors({ session, linkTo }: { session: StudySession } & Pick<ActProps, "linkTo">): JSX.Element {
  return (
    <ul className="doors">{session.evaluations.map(({ reference, title, later, questions }) => (
      <li key={reference}><a {...linkTo(later ? "despues" : "conversar")}><span>{later ? words.later : words.now}</span><strong>{title}</strong><span>{words.count(questions.length)}</span></a></li>
    ))}</ul>
  );
}
