import { useState, type JSX } from "react";
import { Icon } from "../shell/Icon.tsx";
import { Button, Tool } from "../shell/Tool.tsx";
import { subjectOfReference } from "../saving/translate.ts";
import { useBench } from "../shell/bench.ts";
import { nameOf } from "../shell/places.ts";
import { everyNotebookOf } from "../study/route.ts";
import { hasWords } from "../study/search.ts";
import { texts } from "../texts.ts";
import { beginningOf } from "./question.ts";
import type { Talk, TalkView } from "./talk.ts";
import type { Listed } from "./tutor-service.ts";

const words = texts.tutor.past;

/** Every conversation: first those of this place, or all together when one looks for something. */
export function Past({ talk, view: { list: { state, conversations }, spot, erased, eraseProblem, live } }: { talk: Talk; view: TalkView }): JSX.Element {
  const [asked, ask] = useState("");
  const { programs } = useBench();
  const subjects = everyNotebookOf(programs);
  /** The programmes that have it, by their names. */
  const programsOf = ({ programs: own }: Listed): string[] => programs.filter(({ id }) => own.includes(id)).map(({ title }) => title);
  /** What it is about as the other screens call it, or as the study does. */
  const placesOf = ({ owners, title }: Listed): string[] => {
    const names = owners.flatMap((owner) => subjectOfReference(subjects, owner) ?? []).map(nameOf);
    return names.length > 0 ? names : [title ?? words.gone];
  };
  const found = conversations.filter((each) => hasWords([each.title, each.question, ...placesOf(each), ...programsOf(each)].join(" "), asked));
  const isHere = ({ owners }: Listed): boolean => spot !== null && owners.includes(spot.about);
  const parts = asked.trim() !== "" ? [{ name: words.all, some: found }] : [{ name: words.here, some: found.filter(isHere) }, { name: words.others, some: found.filter((each) => !isHere(each)) }];
  return (
    <div className="past">
      <label className="search-field"><Icon name="search" /><input type="text" aria-label={words.search} placeholder={words.search} value={asked} onChange={({ target }) => ask(target.value)} /></label>
      <div role="status">
        {erased !== null && <div className="ending"><p>{words.erased(beginningOf(erased.question))} {words.remains}</p><Button icon="undo" autoFocus onClick={() => void talk.bringBack()}>{words.undo}</Button></div>}
        {eraseProblem !== null && <p className="ending">{words.notErased(eraseProblem)}</p>}
        {state === "unknown" && <p className="soft">{words.unknown}</p>}
        {state === "asking" && conversations.length === 0 && <p className="soft">{words.asking}</p>}
        {state === "known" && found.length === 0 && <p className="soft">{asked.trim() === "" ? words.none : words.nothingFound(asked.trim())}</p>}
      </div>
      {parts.filter(({ some }) => some.length > 0).map(({ name, some }) => (
        <section key={name}><h3>{name}</h3><ul>{some.map((each) => (
          <li key={each.conversation}>
            <button type="button" className="past-one" onClick={() => void talk.show(each.conversation)}>
              <span>{beginningOf(each.question)}</span><span className="faint">{words.about(placesOf(each).join("; "), words.day(each.occurredAt), each.messages)}</span>
            </button>
            {live?.asked.conversation !== each.conversation && <Tool icon="erase" tip={words.erase} side="left" onClick={() => void talk.erase(each)} />}
          </li>
        ))}</ul></section>
      ))}
    </div>
  );
}
