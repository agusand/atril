import type { Dispatch, RefObject } from "react";
import type { Link } from "../navigation.ts";
import type { Act } from "../study/acts.ts";
import type { SessionEvent, SessionState } from "../study/session-state.ts";
import type { StudySession, Subject } from "../study/study-session.ts";

/** What every act receives. */
export interface ActProps {
  session: StudySession;
  state: SessionState;
  dispatch: Dispatch<SessionEvent>;
  linkTo: (act: Act) => Link;
  /** Opens another activity where the person left it. */
  linkToStep: (activity: string) => Link;
  linkToProblem: (exercise: string) => Link;
  /** Where to go on after closing this activity: the next reading or problem of the route. Null when nothing is left. */
  next: Subject | null;
  /** Goes on the title of the act, which takes the focus when the act changes. */
  title: RefObject<HTMLHeadingElement | null>;
}
