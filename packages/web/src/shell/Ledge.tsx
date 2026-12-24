import type { JSX } from "react";
import type { ActProps } from "../acts/act-props.ts";
import type { Link } from "../navigation.ts";
import { actsOf, isDone, type Act } from "../study/acts.ts";
import { texts } from "../texts.ts";
import { nameOfPlace } from "./places.ts";

interface Props extends Omit<ActProps, "title" | "nextTitle"> {
  act: Act;
  /** Of the next step in its own stage, where the numbers start again. */
  nextPosition: number | null;
  toRoute: Link;
}

/** Where everything rests: the thread of the session, and the way on. */
export function Ledge(props: Props): JSX.Element {
  const { session, state, act, linkTo } = props;
  const acts = actsOf(session);
  const here = acts.indexOf(act);
  const next = acts[here + 1];
  return (
    <footer className="ledge">
      <nav aria-label={texts.session}>
        <ol className="thread">{acts.map((stop, i) => (
          <li key={stop} data-reached={i <= here || undefined}>
            <a {...linkTo(stop)} aria-current={stop === act ? "page" : undefined} data-done={(isDone(session, state, stop) && (stop !== "empezar" || here > 0)) || undefined}>
              <span className="knot" aria-hidden="true" /><span className="stop-name">{texts.acts[stop]}</span>
            </a>
          </li>
        ))}</ol>
      </nav>
      {next === undefined ? <WayOut {...props} />
        : <a className="go" data-ready={(act !== "empezar" && isDone(session, state, act)) || undefined} data-lead={act === "empezar" || act === "despues" || undefined} {...linkTo(next)}>{texts.go(next, session.reading?.kind ?? null)}</a>}
    </footer>
  );
}

/** The last act has the way out of the session: first to close it, and then to the next step. */
function WayOut({ session, state, dispatch, linkToStep, nextPosition, toRoute }: Props): JSX.Element {
  const { next } = session.after;
  if (!state.closed) {
    return <button type="button" className="go" data-ready onClick={() => dispatch({ type: "close" })}>{texts.terminar.close(nameOfPlace(session, state.place))}</button>;
  }
  return next === null || nextPosition === null
    ? <a className="go" data-lead {...toRoute}>{texts.toRoute}</a>
    : <a className="go" data-lead {...linkToStep(next)}>{texts.nextStep(nextPosition)}</a>;
}
