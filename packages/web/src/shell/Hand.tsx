import type { JSX, ReactNode, RefObject } from "react";
import type { Book, Check, StudySession } from "../study/study-session.ts";
import type { Written } from "../study/session-state.ts";
import { texts } from "../texts.ts";
import { nameOfPlace } from "./places.ts";
import { Rich } from "./Rich.tsx";
import { Tool } from "./Tool.tsx";

const words = texts.hand;
const longDate = new Intl.DateTimeFormat("es-AR", { dateStyle: "long", timeZone: "UTC" });
/** The day of the person, not that of UTC. */
const localDate = new Intl.DateTimeFormat("es-AR", { dateStyle: "long" });

/** What is useful now and then, one gesture away and never in the way. */
export function Hand({ session, earlier, ref, onClose }: { session: StudySession; earlier: readonly Written[]; ref: RefObject<HTMLDialogElement | null>; onClose: () => void }): JSX.Element {
  const { instructions, reading, prompts, reference } = session;
  const guides = prompts.guide;
  return (
    <dialog ref={ref} className="hand" onClose={onClose} aria-labelledby="hand-title" onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
      <div className="hand-inside">
        <header>
          <h2 id="hand-title">{words.title(reading?.kind === "text")}</h2>
          <Tool icon="close" tip={words.close} className="icon-only" onClick={() => ref.current?.close()} />
        </header>
        {instructions !== "" && <Drawer title={words.notation} open><Rich html={instructions} className="notation" /></Drawer>}
        {reading?.kind === "text" && reading.passages.length > 0 && <Drawer title={words.text} open>{reading.passages.map(({ title, html }) => (
          <section key={title}><Rich as="h3" html={title} /><Rich html={html} /></section>
        ))}</Drawer>}
        {guides.length > 0 && <Drawer title={words.questions}>
          <ol>{guides.map(({ reference: id, text }) => <Rich key={id} as="li" html={text} />)}</ol>
        </Drawer>}
        {reading?.kind === "book" && reading.books.map((book) => <Copy key={book.title} book={book} />)}
        {earlier.length > 0 && <Drawer title={words.earlier}>{earlier.map(({ about, text, at }) => (
          <section key={about + at}><Asked session={session} about={about} /><p className="my-words">{text}</p><p className="aside">{localDate.format(new Date(at))}</p></section>
        ))}</Drawer>}
        {reference.objectives.length > 0 && <Drawer title={words.objectives}>
          <ul>{reference.objectives.map((html) => <Rich key={html} as="li" html={html} />)}</ul>
        </Drawer>}
        {reference.prerequisites.length > 0 && <Drawer title={words.prerequisites}>
          <ul>{reference.prerequisites.map(({ name, relation, note }) => (
            <li key={name}><Rich as="span" className="strong" html={name} /> <span className="aside">{words.relations[relation]}.</span> <Rich as="span" html={note} /></li>
          ))}</ul>
        </Drawer>}
        <Drawer title={words.checks}>{reference.checks.map((check, i) => <Checked key={i} check={check} />)}</Drawer>
      </div>
    </dialog>
  );
}

/** What asked for a text: its question, or the place of a doubt. */
function Asked({ session, about }: { session: StudySession; about: string }): JSX.Element {
  const prompt = [...Object.values(session.prompts).flat(), ...session.evaluations.flatMap(({ questions }) => questions)].find(({ reference }) => reference === about);
  return prompt === undefined ? <h3>{words.doubtOf(nameOfPlace(session, about))}</h3> : <Rich as="h3" html={prompt.text} />;
}

function Copy({ book: { title, edition, note } }: { book: Book }): JSX.Element {
  return <Drawer title={words.copy(title)}><p>{edition}</p><Rich html={note} /></Drawer>;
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
