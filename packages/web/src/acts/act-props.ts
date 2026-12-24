import type { Dispatch, RefObject } from "react";
import type { Link } from "../navigation.ts";
import type { Act } from "../study/acts.ts";
import type { SessionEvent, SessionState } from "../study/session-state.ts";
import type { StudySession } from "../study/study-session.ts";

/** What every act receives. */
export interface ActProps {
  session: StudySession;
  state: SessionState;
  dispatch: Dispatch<SessionEvent>;
  linkTo: (act: Act) => Link;
  /** Opens another activity where the person left it. */
  linkToStep: (activity: string) => Link;
  /** What comes after this activity, or null at the end. */
  nextTitle: string | null;
  /** Goes on the title of the act, which takes the focus when the act changes. */
  title: RefObject<HTMLHeadingElement | null>;
}
