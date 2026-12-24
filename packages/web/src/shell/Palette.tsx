import { useEffect, useRef, useState, type JSX, type KeyboardEvent } from "react";
import type { Navigation } from "../navigation.ts";
import { addressOfBook, addressOfPart, addressOfProblem } from "../study/address.ts";
import { closedBy, numberOfPhase, stepsOf } from "../study/route.ts";
import { search, type Entry } from "../study/search.ts";
import type { LibraryBook, Program, Step } from "../study/study-session.ts";
import { surnameOf } from "../study/parts.ts";
import { texts } from "../texts.ts";
import { Dialogue } from "./Dialogue.tsx";
import { Icon, type IconName } from "./Icon.tsx";
import { nameOfReading } from "./places.ts";
import { Keys } from "./Tool.tsx";

const words = texts.shell.palette;

/** Something that the palette offers: something to do, or somewhere to go. */
export interface Order extends Entry { id: string; icon: IconName; keys?: string; run: () => void }

/** Everything that can be looked for in the programs. */
export function placesToFind(programs: readonly Program[], library: readonly LibraryBook[], goTo: Navigation["goTo"], goToStep: (step: Step) => void): Order[] {
  const { groups } = words;
  return [
    ...stepsOf(programs).map((step): Order => ({ id: step.activity, group: groups.steps, text: nameOfReading(step), detail: step.title, also: step.reading?.kind === "book" ? step.reading.sections.map(({ number }) => number).join(" ") : "", icon: "study", run: () => goToStep(step) })),
    ...programs.flatMap((program) => [
      ...program.problems.map((problem): Order => {
        const closed = closedBy(program, problem);
        return { id: `x-${problem.exercise}`, group: groups.problems, text: problem.title, detail: closed === null ? "" : texts.shell.phase(numberOfPhase(program, closed.phase)), icon: "problem", run: () => goTo(addressOfProblem(problem.exercise)) };
      }),
      ...program.stages.flatMap((stage) => [
        ...stage.phases.flatMap((phase): Order[] => (phase.id === null ? [] : [{ id: `p-${phase.id}`, group: groups.route, text: phase.title, detail: texts.shell.phase(numberOfPhase(program, phase)), icon: "route", run: () => goTo(addressOfPart(program.id, phase.id ?? stage.id)) }])),
        { id: `s-${stage.id}`, group: groups.route, text: stage.title, detail: texts.biblioteca.kindOf[stage.kind](stage.number), icon: "route", run: () => goTo(addressOfPart(program.id, stage.id)) } satisfies Order,
      ]),
    ]),
    ...library.map((book): Order => ({ id: `b-${book.id}`, group: groups.books, text: book.title, detail: book.authors.map(surnameOf).join(", "), icon: "books", run: () => goTo(addressOfBook(book.id)) })),
  ];
}

interface Props { isOpen: boolean; onClose: () => void; orders: readonly Order[]; places: () => readonly Order[] }

/** Looks for anything, or does something, without leaving the keyboard. */
export function Palette({ isOpen, onClose, orders, places }: Props): JSX.Element {
  return <Dialogue isOpen={isOpen} onClose={onClose} name={words.name} className="palette"><Finder orders={orders} places={places} onClose={onClose} /></Dialogue>;
}

function Finder({ orders, places, onClose }: Omit<Props, "isOpen">): JSX.Element {
  const [asked, ask] = useState("");
  const [at, setAt] = useState(0);
  const [everywhere] = useState(places);
  const list = useRef<HTMLDivElement>(null);
  const found = asked.trim() === "" ? orders : search([...orders, ...everywhere], asked);
  const chosen = found[at];
  useEffect(() => { list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" }); }, [at, asked]);
  const use = (order: Order | undefined): void => {
    if (order === undefined) return;
    onClose();
    // First the dialogue gives the focus back, and then what opens can take it.
    setTimeout(order.run);
  };
  const press = (event: KeyboardEvent): void => {
    const { key } = event;
    const by = key === "ArrowDown" ? 1 : key === "ArrowUp" ? -1 : 0;
    if (by === 0 && key !== "Enter") return;
    event.preventDefault();
    if (key === "Enter") use(chosen);
    else if (found.length > 0) setAt((at + by + found.length) % found.length);
  };
  return (
    <>
      <div className="palette-field">
        <Icon name="search" />
        <input type="text" autoFocus role="combobox" aria-expanded="true" aria-controls="palette-list" aria-activedescendant={chosen === undefined ? undefined : `o-${chosen.id}`} aria-label={words.name}
          placeholder={words.placeholder} value={asked} onChange={(event) => { ask(event.target.value); setAt(0); }} onKeyDown={press} />
        <button type="button" className="button quiet" onClick={onClose} aria-label={texts.hand.close}><Keys>Esc</Keys><span className="on-phone">{texts.hand.close}</span></button>
      </div>
      <div className="palette-list" id="palette-list" role="listbox" aria-label={words.results} ref={list}>
        {found.length === 0 && <p className="empty">{words.nothing(asked)}</p>}
        {found.map((order, i) => (
          <div key={order.id} role="presentation">
            {found[i - 1]?.group !== order.group && <p className="group" role="presentation">{order.group}</p>}
            <div className="order-row" role="option" id={`o-${order.id}`} aria-selected={i === at} onPointerMove={() => setAt(i)} onClick={() => use(order)}>
              <Icon name={order.icon} /><span>{order.text}</span>{order.detail !== "" && <span className="faint">{order.detail}</span>}{order.keys !== undefined && <Keys>{order.keys}</Keys>}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
