import { useState, type JSX, type ReactNode } from "react";
import { ActionFigure, Cases } from "../figures/action/ActionFigure.tsx";
import { Icon } from "../shell/Icon.tsx";
import { nameOfPlace } from "../shell/places.ts";
import { Rich } from "../shell/Rich.tsx";
import { piecesOf, wasOpened, type Piece } from "../study/acts.ts";
import { Reworded } from "../saving/Reworded.tsx";
import type { Prompt } from "../study/study-session.ts";
import { texts } from "../texts.ts";
import { AskDoubt } from "../tutor/AskTutor.tsx";
import type { ActProps } from "./act-props.ts";
import { Answer, Pager } from "./Asked.tsx";

const words = texts.comparar;
/** The doubts have no answer here: only the way back to their page, and to the tutor. */
type Tab = Piece | "doubts";

const views: Readonly<Record<Tab, (props: ActProps) => JSX.Element>> = {
  attempts: Attempts, guides: Guides, closing: Closing, debrief: Debrief, doubts: Doubts,
};

/** One's own words next to the answers, one thing at a time. */
export function Compare(props: ActProps): JSX.Element {
  const { session, state, title } = props;
  const shown: Tab[] = state.doubts.length > 0 ? [...piecesOf(session), "doubts"] : piecesOf(session);
  const [chosen, setChosen] = useState<Tab | undefined>(shown[0]);
  const piece = shown.find((each) => each === chosen) ?? shown[0];
  const Shown = piece === undefined ? null : views[piece];
  return (
    <article className="sheet comparing" data-piece={piece}>
      <header>
        <h1 ref={title} tabIndex={-1} className="minor">{words.title}</h1>
        <nav aria-label={words.title} className="pieces">{shown.map((each) => (
          <button key={each} type="button" aria-current={each === piece ? "true" : undefined} onClick={() => setChosen(each)}
            data-opened={(each !== "doubts" && wasOpened(session, state, each)) || undefined}>
            <span className="whole">{words.pieces[each]}</span><span className="brief" aria-hidden="true">{words.briefly[each]}</span>
          </button>
        ))}</nav>
      </header>
      {Shown !== null && <Shown key={piece} {...props} />}
    </article>
  );
}

function Attempts(props: ActProps): JSX.Element {
  const { session, state, dispatch } = props;
  const prompts = session.prompts.try.filter(({ answer }) => answer !== null);
  const [current, setCurrent] = useState(0);
  const prompt = prompts[current];
  if (prompt === undefined) return <></>;
  const { reference: about } = prompt;
  const figure = state.figures[about];
  return (
    <Pair key={about} {...props} prompt={prompt} act="intentar"
      pager={<Pager prompts={prompts} current={current} isDone={({ reference }) => state.opened.includes(reference)} onChoose={setCurrent} />}
      figure={figure !== undefined && prompt.figure !== null && (
        <ActionFigure experiment={figure.experiment} onChange={(experiment) => dispatch({ type: "move-figure", about, experiment })} measuring explained fixedForce={prompt.figure.onlyThisForce} />
      )}
      cases={figure !== undefined && prompt.figure !== null && !prompt.figure.onlyThisForce && <Cases onChoose={(experiment) => dispatch({ type: "move-figure", about, experiment })} />}
    />
  );
}

interface PairProps extends ActProps {
  prompt: Prompt;
  /** Where one would write what is missing. */
  act: "intentar" | "reconstruir";
  pager?: JSX.Element;
  figure?: JSX.Element | false;
  /** What the answer speaks of, to be seen in the figure. */
  cases?: JSX.Element | false;
  criteria?: JSX.Element | false;
}

/** What one said, and the answer, folded until it is asked for. */
function Pair({ prompt, act, pager, figure = false, cases = false, criteria = false, state, dispatch, linkTo }: PairProps): JSX.Element {
  const { reference: about } = prompt;
  const isOpen = state.opened.includes(about);
  const text = state.written[about];
  const without = state.spoken.includes(about) ? words.aloud : state.confirmed.includes(about) ? words.onPaper : null;
  return (
    <div className="halves arriving" data-open={isOpen || undefined} data-figure={(isOpen && figure !== false) || undefined}>
      <div className="yours">
        {pager}
        <Rich as="p" className="reminder" html={prompt.text} />
        {text !== undefined ? <p className="my-words">{text}</p> : <p>{without ?? <>{words.nothing} <a {...linkTo(act)}>{words.write}</a></>}</p>}
        <Reworded askedAs={state.askedBefore[about]} />
      </div>
      <Sealed open={isOpen} onOpen={() => dispatch({ type: "open", about })}><Answer prompt={prompt}><>{cases}{criteria}</></Answer></Sealed>
      {isOpen && figure !== false && <div className="trying">{figure}</div>}
    </div>
  );
}

function Guides({ session, state, dispatch }: ActProps): JSX.Element {
  return (
    <ol className="answers arriving">{session.prompts.guide.map(({ reference, text, long, answer }) => (
      <li key={reference}>
        <div>
          <Rich as="p" className={long ? "asked long" : "asked"} html={text} />
          {state.written[reference] !== undefined && <p className="my-words">{state.written[reference]}</p>}
          <Reworded askedAs={state.askedBefore[reference]} />
        </div>
        {answer !== null && (state.opened.includes(reference)
          ? <Rich className="unfolded" html={answer} />
          : <button type="button" className="outlined" onClick={() => dispatch({ type: "open", about: reference })}>{words.openAnswer}</button>)}
      </li>
    ))}</ol>
  );
}

function Closing(props: ActProps): JSX.Element {
  const { session: { criteria, prompts }, state, dispatch } = props;
  const [current, setCurrent] = useState(0);
  const prompt = prompts.close[current];
  const list = criteria.length > 0 && <section><h2>{words.criteria}</h2><ul>{criteria.map((html) => <Rich key={html} as="li" html={html} />)}</ul></section>;
  if (prompt !== undefined) {
    return (
      <Pair key={prompt.reference} {...props} prompt={prompt} act="reconstruir" criteria={list}
        pager={<Pager prompts={prompts.close} current={current} isDone={({ reference }) => state.opened.includes(reference)} onChoose={setCurrent} />} />
    );
  }
  return <Sealed open={state.opened.includes("criteria")} onOpen={() => dispatch({ type: "open", about: "criteria" })}>{list}</Sealed>;
}

/** The explanation that belongs to no single question. A long one is read piece by piece. */
function Debrief({ session: { debrief }, state, dispatch }: ActProps): JSX.Element {
  const [current, setCurrent] = useState(0);
  const passage = debrief[current];
  if (!state.opened.includes("debrief")) return <Sealed open={false} hint={words.debrief} onOpen={() => dispatch({ type: "open", about: "debrief" })} />;
  return (
    <div className="debrief unfolded" data-single={debrief.length === 1 || undefined}>
      {debrief.length > 1 && <nav aria-label={words.pieces.debrief}><ol className="index">{debrief.map(({ name, title }, i) => (
        <li key={name}><button type="button" aria-current={i === current ? "true" : undefined} data-turned={i < current || undefined} onClick={() => setCurrent(i)}><Rich as="span" html={title === "" ? words.pieces.debrief : title} /></button></li>
      ))}</ol></nav>}
      {passage !== undefined && (
        <div key={current} className="piece arriving">
          {passage.title !== "" && <Rich as="h2" html={passage.title} />}<Rich className="prose" html={passage.html} />
          {current + 1 < debrief.length && <footer><button type="button" className="outlined" onClick={() => setCurrent(current + 1)}>{texts.goOn}</button></footer>}
        </div>
      )}
    </div>
  );
}

/** The doubts, each with the way back to its place. */
function Doubts({ session, state, dispatch, linkTo }: ActProps): JSX.Element {
  const reading = linkTo("leer");
  return (
    <ul className="doubts arriving">{state.doubts.map(({ place, text }) => (
      <li key={place}>
        <p className="my-words">{text}</p>
        <a className="tool" {...reading} onClick={(event) => { dispatch({ type: "go-to", place }); reading.onClick(event); }}><Icon name="back" /><span>{words.backTo(nameOfPlace(session, place) ?? "")}</span></a>
        <AskDoubt subject={session} text={text} place={nameOfPlace(session, place)} />
      </li>
    ))}</ul>
  );
}

/** The explanation stays folded until it is asked for. */
function Sealed({ open, onOpen, hint = words.sealed, children }: { open: boolean; onOpen: () => void; hint?: string; children?: ReactNode }): JSX.Element {
  return open ? <div className="explained">{children}</div> : (
    <div className="explained sealed">
      <p>{hint}</p>
      <button type="button" className="solid" onClick={onOpen}>{words.open}</button>
    </div>
  );
}
