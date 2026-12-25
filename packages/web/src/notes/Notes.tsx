import { useState, type JSX, type RefObject } from "react";
import type { Link } from "../navigation.ts";
import { placeIn, subjectOfReference } from "../saving/translate.ts";
import { useBench } from "../shell/bench.ts";
import { Choices } from "../shell/Choices.tsx";
import { Icon } from "../shell/Icon.tsx";
import { nameOf, nameOfPlace } from "../shell/places.ts";
import { Button } from "../shell/Tool.tsx";
import { notesOf, type Note, type NoteKind } from "../study/notes.ts";
import { everyNotebookOf, isLight } from "../study/route.ts";
import { keyOf } from "../study/studies.ts";
import type { Notebook } from "../study/study-session.ts";
import { texts } from "../texts.ts";
import { useTexts, type Listed } from "./use-texts.ts";
import { Written } from "./Written.tsx";

const words = texts.notas;
type Filter = keyof typeof words.filters;
const filters = [["all", words.filters.all], ["note", words.filters.note], ["doubt", words.filters.doubt]] as const satisfies readonly (readonly [Filter, string])[];

/** A text as it is shown, whether the service found it or it is the one of this page. */
interface Row { key: string; kind: NoteKind; text: string; at: number; where: string; link: Link | null }

/** Everything that the person wrote, to look through and to search. Each thing has the way to where it was, and is changed there. */
export function Notes({ title }: { title: RefObject<HTMLHeadingElement | null> }): JSX.Element {
  const { programs, view: { studies, saving }, reader, toSubject } = useBench();
  const [filter, setFilter] = useState<Filter>("all");
  const [asked, ask] = useState("");
  const { state, texts: found, more } = useTexts(reader, { words: asked, ...(filter === "all" ? {} : { kind: filter }) }, saving);
  const subjects = everyNotebookOf(programs);
  // Without the service there is still what this page has, without the search.
  const rows = state === "unknown" ? notesOf(programs, studies).filter(({ kind, isOpenDoubt }) => filter === "all" || kind === filter || (filter === "doubt" && isOpenDoubt)).map((note) => rowOfNote(note, toSubject)) : found.map((text) => rowOfText(text, subjects, toSubject));
  return (
    <div className="sheet-page">
      <header className="page-heading"><div><h1 ref={title} tabIndex={-1} className="page-title">{words.title}</h1><p className="soft">{words.what}</p></div></header>
      <div className="note-tools">
        <label className="search-field"><Icon name="search" /><input type="text" aria-label={words.search} placeholder={words.search} maxLength={200} value={asked} onChange={(event) => ask(event.target.value)} /></label>
        <Choices name={words.filter} value={filter} options={filters} onChoose={setFilter} />
      </div>
      {state === "unknown" && <p className="help" role="status">{words.unknown}</p>}
      {rows.length === 0 ? state !== "asking" && <p className="empty">{asked.trim() === "" ? words.none[filter] : words.nothingFound(asked.trim())}</p>
        : <ul className="notes">{rows.map(({ key, kind, text, at, where, link }) => (
          <li key={key}>
            <Icon name={kind === "doubt" ? "doubt" : "note"} />
            <div><Written text={text} /><p className="faint">{words.kinds[kind]}, {words.day(at)}. {link === null ? where : <a {...link}>{where}</a>}</p></div>
          </li>
        ))}</ul>}
      {more !== null && state === "known" && <p className="actions"><Button onClick={more}>{words.more}</Button></p>}
    </div>
  );
}

type ToSubject = (subject: Notebook, place?: string) => Link;

/** What it is about, and where in it if it has pages. */
function whereOf(subject: Notebook, place: string | null): string {
  const at = place === null || !("activity" in subject) || isLight(subject) ? null : nameOfPlace(subject, place);
  return at === null ? nameOf(subject) : `${nameOf(subject)}, ${words.at(at)}`;
}

function rowOfNote({ subject, kind, text, at, place }: Note, toSubject: ToSubject): Row {
  return { key: `${keyOf(subject)} ${kind} ${at} ${place ?? ""}`, kind, text, at, where: whereOf(subject, place), link: toSubject(subject, place ?? undefined) };
}

function rowOfText({ writing, reference, value, occurredAt, owners, shownAt, title }: Listed, subjects: readonly Notebook[], toSubject: ToSubject): Row {
  const [subject] = [...owners, ...shownAt].flatMap((owner) => subjectOfReference(subjects, owner) ?? []);
  const place = subject === undefined || value.place === undefined ? null : placeIn(subject, value.place) ?? null;
  const kind = value.kind === "note" || value.kind === "doubt" ? value.kind : reference.startsWith("exercise:") ? "result" : "answer";
  return {
    key: writing, kind, text: value.text, at: occurredAt,
    where: subject === undefined ? title ?? words.gone : whereOf(subject, place), link: subject === undefined ? null : toSubject(subject, place ?? undefined),
  };
}
