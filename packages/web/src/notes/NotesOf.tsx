import { useId, useState, type JSX } from "react";
import { useBench } from "../shell/bench.ts";
import { nameOf } from "../shell/places.ts";
import { Button, Tool } from "../shell/Tool.tsx";
import { sessionOf } from "../study/studies.ts";
import type { Notebook } from "../study/study-session.ts";
import { texts } from "../texts.ts";
import { Written } from "./Written.tsx";

const words = texts.notas;
/** Where a note begins, for the shortcut that goes there: the button for a new one or, in a session, the one that opens the drawer with them. */
export const NEW_NOTE = "new-note";

/** What one begins to write comes into sight whole, with its button. */
const intoView = (field: HTMLTextAreaElement | null): void => field?.parentElement?.scrollIntoView({ block: "nearest" });

/** The notes about a reading, a problem or a phase. They are saved as one writes, and shown with their formulas. */
export function NotesOf({ subject }: { subject: Notebook }): JSX.Element {
  const { view: { studies }, record, say } = useBench();
  /** The one that is being written. A new one has its identifier before it has a letter. */
  const [writing, write] = useState<string | null>(null);
  /** The one that was just written, which keeps the focus. */
  const [written, finish] = useState<string | null>(null);
  const title = useId();
  const { notes } = sessionOf(subject, studies);
  const isNew = writing !== null && !notes.some(({ id }) => id === writing);
  return (
    <section className="block" aria-labelledby={title}>
      <h2 id={title}>{words.own}</h2>
      <ul className="own-notes">{[...notes, ...(isNew ? [{ id: writing, text: "" }] : [])].map(({ id, text }) => (id === writing ? (
        <li key={id}>
          <textarea ref={intoView} autoFocus rows={3} aria-label={words.about(nameOf(subject))} placeholder={words.placeholder} value={text} onChange={({ target }) => record(subject, { type: "note", id, text: target.value })} />
          {text.includes("$") && <div className="preview"><Written text={text} /></div>}
          <div className="actions"><Button onClick={() => { write(null); finish(id); }}>{words.done}</Button><span className="faint">{words.savesItself}</span></div>
        </li>
      ) : (
        <li key={id}>
          <Written text={text} />
          <div className="actions">
            <Tool icon="note" autoFocus={id === written} onClick={() => write(id)}>{words.change}</Tool>
            <Tool icon="close" onClick={() => say(words.deleted, [{ subject, event: { type: "note", id, text: "" } }])}>{words.delete}</Tool>
          </div>
        </li>
      )))}</ul>
      {!isNew && <Button icon="note" keys="N" data-goes-to={NEW_NOTE} onClick={() => write(crypto.randomUUID())}>{words.write}</Button>}
    </section>
  );
}
