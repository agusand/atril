import type { JSX } from "react";
import { BesideBooks } from "../shell/Book.tsx";
import { toRead } from "../shell/places.ts";
import { Rich } from "../shell/Rich.tsx";
import { texts } from "../texts.ts";
import type { ActProps } from "./act-props.ts";

const words = texts.lectura;

/** A reading with a book and nothing to answer: what to read, what for, and what can be left out. One marks it and goes on. */
export function ReadLight({ session, linkToProblem, title }: Pick<ActProps, "session" | "linkToProblem" | "title">): JSX.Element {
  const { reading, motivation, note, optional, skipIf, after } = session;
  if (reading?.kind !== "book") return <></>;
  return (
    <BesideBooks session={session}>
      <article className="sheet light-reading">
        <p className="eyebrow">{session.place.stage}<span>{texts.step(session.place.position, session.place.steps).toLowerCase()}</span></p>
        <h1 ref={title} tabIndex={-1}>{session.title}</h1>
        <Rich className="lead" html={motivation} />
        {note !== "" && <Rich as="p" className="quiet" html={note} />}
        <section>
          <h2>{words.read}</h2>
          {reading.books.map(({ id, title: book, use }, i) => (
            <div key={id}><p><strong>{book}</strong>, {toRead(reading, i)}.</p>{use !== "" && <Rich as="p" className="quiet" html={use} />}</div>
          ))}
        </section>
        {reading.remarks.map((remark) => (
          <section key={remark.kind + remark.html}><h2>{texts.leer.remark(remark)}</h2>{remark.says !== null && <p>{texts.leer.says} <Rich as="span" html={remark.says} />.</p>}<Rich html={remark.html} /></section>
        ))}
        {(optional || skipIf !== "") && <p>{optional && words.optional} {skipIf !== "" && <>{words.skip} <Rich as="span" html={skipIf} /></>}</p>}
        {after.optional.length + after.exercises.length > 0 && <section>
          <h2>{words.more}</h2>
          {after.optional.map(({ name, note: why, url }) => <p key={name}>{url === null ? <strong>{name}</strong> : <a href={url} rel="noreferrer">{name}</a>}. <Rich as="span" html={why} /></p>)}
          {after.exercises.map(({ exercise, title: problem }) => <p key={exercise}>{texts.terminar.exercise} <a {...linkToProblem(exercise)}>{problem}</a></p>)}
        </section>}
      </article>
    </BesideBooks>
  );
}
