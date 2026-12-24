import type { Dispatch } from "react";
import type { Navigation } from "../navigation.ts";
import type { SessionEvent, SessionState } from "../study/session-state.ts";
import type { StudySession } from "../study/study-session.ts";

/** What every act receives. */
export interface ActProps extends Pick<Navigation, "linkTo" | "title"> {
  session: StudySession;
  state: SessionState;
  dispatch: Dispatch<SessionEvent>;
}
