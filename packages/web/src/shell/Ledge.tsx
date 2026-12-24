import type { Dispatch, JSX } from "react";
import type { Navigation } from "../navigation.ts";
import { acts, isDone, type Act, type SessionEvent, type SessionState } from "../study/session-state.ts";
import type { StudySession } from "../study/study-session.ts";
import { texts } from "../texts.ts";

interface Props extends Pick<Navigation, "linkTo"> { session: StudySession; state: SessionState; act: Act; dispatch: Dispatch<SessionEvent> }

/** Where everything rests: the thread of the session, and the way on. */
export function Ledge({ session, state, act, dispatch, linkTo }: Props): JSX.Element {
  const here = acts.indexOf(act);
  const next = acts[here + 1];
  const back = linkTo("leer");
  return (
    <footer className="ledge">
      <nav aria-label={texts.session}>
        <ol className="thread">{acts.map((stop, i) => (
          <li key={stop} data-reached={i <= here || undefined}>
            <a {...linkTo(stop)} aria-current={stop === act ? "page" : undefined} data-done={isDone(session, state, stop) || undefined}>
              <span className="knot" aria-hidden="true" /><span className="stop-name">{texts.acts[stop].name}</span>
            </a>
          </li>
        ))}</ol>
      </nav>
      {next !== undefined && (
        <a className="go" data-ready={isDone(session, state, act) || undefined} {...linkTo(next)}>{texts.acts[next].go}</a>
      )}
      {next === undefined && (state.closed
        ? <a className="go" {...back} onClick={(event) => { dispatch({ type: "reopen" }); back.onClick(event); }}>{texts.terminar.reopen}</a>
        : <button type="button" className="go" data-ready onClick={() => dispatch({ type: "close" })}>{texts.terminar.close(state.page)}</button>)}
    </footer>
  );
}
