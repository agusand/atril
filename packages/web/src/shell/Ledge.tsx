import type { JSX } from "react";
import type { ActProps } from "../acts/act-props.ts";
import type { Link } from "../navigation.ts";
import { actsOf, isDone, type Act } from "../study/acts.ts";
import { texts } from "../texts.ts";
import { Icon } from "./Icon.tsx";
import { nameOf, nameOfPlace } from "./places.ts";

interface Props extends Omit<ActProps, "title"> {
  act: Act;
  toHome: Link;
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
        : <a className={act === "empezar" || act === "despues" || isDone(session, state, act) ? "button main" : "button plain"} {...linkTo(next)}>{texts.go(next, session.reading?.kind ?? null)}<Icon name="forward" /></a>}
    </footer>
  );
}

/** The last act has the way out of the session: first to close it, and then to the next step. */
function WayOut({ session, state, dispatch, linkToStep, linkToProblem, next, toHome }: Props): JSX.Element {
  if (state.closed === null) {
    return <button type="button" className="button main" onClick={() => dispatch({ type: "close" })}>{texts.terminar.close(nameOfPlace(session, state.place))}</button>;
  }
  // Halfway there is nothing to go to: the step waits where it was left.
  return next === null || state.closed === "halfway"
    ? <a className="button main" {...toHome}>{texts.estudio.toHome}</a>
    : <a className="button main" {...("exercise" in next ? linkToProblem(next.exercise) : linkToStep(next.activity))}>{texts.estudio.goOn(nameOf(next))}<Icon name="forward" /></a>;
}
