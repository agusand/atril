import type { JSX, ReactNode, RefObject } from "react";
import type { Check, StudySession } from "../study/study-session.ts";
import { texts } from "../texts.ts";
import { Rich } from "./Rich.tsx";

const words = texts.hand;
const longDate = new Intl.DateTimeFormat("es-AR", { dateStyle: "long", timeZone: "UTC" });

/** What is useful now and then, one gesture away and never in the way. */
export function Hand({ session, ref }: { session: StudySession; ref: RefObject<HTMLDialogElement | null> }): JSX.Element {
  const { place, recall, reading, reference, book } = session;
  return (
    <dialog ref={ref} className="hand" aria-labelledby="hand-title" onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
      <div className="hand-inside">
        <header>
          <h2 id="hand-title">{words.title}</h2>
          <button type="button" className="plain" onClick={() => ref.current?.close()}>{words.close}</button>
        </header>
        <Drawer title={words.notation} open><Rich html={recall.reference} className="notation" /></Drawer>
        <Drawer title={words.questions}>
          <ol>{reading.questions.map((html) => <Rich key={html} as="li" html={html} />)}</ol>
        </Drawer>
        <Drawer title={words.copy}><Rich html={book.note} /></Drawer>
        <Drawer title={words.place}>
          <p>{place.stage}</p>
          <ol>{place.steps.map(({ title, optional }, i) => (
            <li key={title} aria-current={i + 1 === place.position ? "step" : undefined}>
              {title}{optional && ` (${words.optional})`}{i + 1 === place.position && ` (${words.here})`}
            </li>
          ))}</ol>
        </Drawer>
        <Drawer title={words.objectives}>
          <ul>{reference.objectives.map((html) => <Rich key={html} as="li" html={html} />)}</ul>
        </Drawer>
        <Drawer title={words.prerequisites}>
          <ul>{reference.prerequisites.map(({ name, relation, note }) => (
            <li key={name}><Rich as="span" className="strong" html={name} /> <span className="aside">{words.relations[relation]}.</span> <Rich as="span" html={note} /></li>
          ))}</ul>
        </Drawer>
        <Drawer title={words.checks}>{reference.checks.map((check) => <Checked key={check.about} check={check} />)}</Drawer>
      </div>
    </dialog>
  );
}

function Drawer({ title, open = false, children }: { title: string; open?: boolean; children: ReactNode }): JSX.Element {
  return <details name="hand" open={open}><summary>{title}</summary><div className="drawer">{children}</div></details>;
}

function Checked({ check: { about, checkedOn, note, sources } }: { check: Check }): JSX.Element {
  return (
    <section>
      <h3>{about}</h3>
      <p>{checkedOn === null ? words.unverified : words.verified(longDate.format(new Date(checkedOn)))}. <Rich as="span" html={note} /></p>
      <ul>{sources.map(({ citation, locator, url }) => (
        <li key={citation + locator}>
          {url === null ? <Rich as="span" html={citation} /> : <a href={url} rel="noreferrer" dangerouslySetInnerHTML={{ __html: citation }} />}
          {locator !== "" && <>. <Rich as="span" html={locator} /></>}
        </li>
      ))}</ul>
    </section>
  );
}
