import { use, useState, type JSX } from "react";
import { NEW_NOTE, NotesOf } from "../notes/NotesOf.tsx";
import { Reworded } from "../saving/Reworded.tsx";
import { isOwned } from "../study/shelves.ts";
import type { Contents } from "../study/contents.ts";
import type { Written } from "../study/session-state.ts";
import type { Check, Step, StudySession } from "../study/study-session.ts";
import { texts } from "../texts.ts";
import { useBench } from "./bench.ts";
import { Dialogue } from "./Dialogue.tsx";
import { Fold } from "./Fold.tsx";
import { authorOf, nameOfPlace } from "./places.ts";
import { Rich } from "./Rich.tsx";
import { Tool } from "./Tool.tsx";

const words = texts.hand;

/** What is useful now and then in a session, one gesture away and never in the way. */
export function HandTool({ contents, step, earlier }: { contents: Contents<StudySession>; step: Step; earlier: readonly Written[] }): JSX.Element | null {
  const { library } = useBench();
  const [isOpen, setOpen] = useState(false);
  const session = use(contents.of(step.activity));
  if (session === null) return null;
  const { instructions, reading, prompts, reference } = session;
  const title = words.title(reading?.kind === "text");
  const close = (): void => setOpen(false);
  return (
    <>
      <Tool icon="note" className="hand-tool" data-goes-to={NEW_NOTE} aria-haspopup="dialog" aria-expanded={isOpen} aria-label={title} onClick={() => setOpen(true)}>{title}</Tool>
      <Dialogue isOpen={isOpen} onClose={close} name={title} className="drawer">
        <header><h2>{title}</h2><Tool icon="close" tip={words.close} side="left" onClick={close} /></header>
        <div className="drawer-inside">
          <NotesOf subject={step} />
          {instructions !== "" && <section><h3>{words.notation}</h3><Rich html={instructions} className="notation" /></section>}
          {reading?.kind === "text" && reading.passages.length > 0 && <Fold name={words.text}>{reading.passages.map(({ title: name, html }) => (
            <section key={name}><Rich as="h3" html={name} /><Rich html={html} /></section>
          ))}</Fold>}
          {prompts.guide.length > 0 && <Fold name={words.questions}><ol>{prompts.guide.map(({ reference: id, text }) => <Rich key={id} as="li" html={text} />)}</ol></Fold>}
          {reading?.kind === "book" && reading.books.map((book) => <Fold key={book.title} name={isOwned(library, book.id) ? words.copy(book.title) : texts.libro.note(authorOf(book.short))}><Rich as="p" html={book.edition} /><Rich html={book.note} /></Fold>)}
          {earlier.length > 0 && <Fold name={words.earlier}>{earlier.map(({ about, text, at, utcOffset, askedAs }) => (
            <section key={about + at}><Asked session={session} about={about} /><p className="my-words">{text}</p><p className="faint">{words.writtenOn(at, utcOffset)}</p><Reworded askedAs={askedAs} open /></section>
          ))}</Fold>}
          {reference.prerequisites.length > 0 && <Fold name={words.prerequisites}><ul>{reference.prerequisites.map(({ name, relation, note }) => (
            <li key={name}><Rich as="span" className="strong" html={name} />. {words.relations[relation]}. <Rich as="span" html={note} /></li>
          ))}</ul></Fold>}
          <Fold name={words.checks}>{reference.checks.map((check, i) => <Checked key={i} check={check} />)}</Fold>
        </div>
      </Dialogue>
    </>
  );
}

/** What asked for a text: its question, or the place of a doubt. */
function Asked({ session, about }: { session: StudySession; about: string }): JSX.Element {
  const prompt = [...Object.values(session.prompts).flat(), ...session.evaluations.flatMap(({ questions }) => questions)].find(({ reference }) => reference === about);
  return prompt === undefined ? <h3>{words.doubtOf(nameOfPlace(session, about))}</h3> : <Rich as="h3" html={prompt.text} />;
}

export function Checked({ check: { about, checkedOn, note, sources } }: { check: Check }): JSX.Element {
  return (
    <section>
      <h3>{about}</h3>
      <p>{checkedOn === null ? words.unverified : words.verified(checkedOn)}. <Rich as="span" html={note} /></p>
      <ul>{sources.map(({ citation, locator, url }) => (
        <li key={citation + locator}>
          {url === null ? <Rich as="span" html={citation} /> : <a href={url} rel="noreferrer" dangerouslySetInnerHTML={{ __html: citation }} />}
          {locator !== "" && <>. <Rich as="span" html={locator} /></>}
        </li>
      ))}</ul>
    </section>
  );
}
