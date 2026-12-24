import type { JSX, RefObject } from "react";
import type { ActProps } from "./acts/act-props.ts";
import { Attempt } from "./acts/Attempt.tsx";
import { Begin } from "./acts/Begin.tsx";
import { Compare } from "./acts/Compare.tsx";
import { Converse } from "./acts/Converse.tsx";
import { Finish } from "./acts/Finish.tsx";
import { ReadBook } from "./acts/ReadBook.tsx";
import { ReadText } from "./acts/ReadText.tsx";
import { Rebuild } from "./acts/Rebuild.tsx";
import { Recall } from "./acts/Recall.tsx";
import { useBench } from "./shell/bench.ts";
import { Ledge } from "./shell/Ledge.tsx";
import { Page } from "./shell/Page.tsx";
import type { Act } from "./study/acts.ts";
import { addressOf, addressOfProblem, HOME } from "./study/address.ts";
import { followingOf, stepsOf } from "./study/route.ts";
import { sessionOf } from "./study/studies.ts";
import type { Step, StudySession } from "./study/study-session.ts";

const screens: Record<Act, (props: ActProps) => JSX.Element> = {
  empezar: Begin, retomar: Recall, intentar: Attempt, reconstruir: Rebuild, comparar: Compare, terminar: Finish,
  leer: Read,
  conversar: (props) => <Converse {...props} later={false} />,
  despues: (props) => <Converse {...props} later />,
};

/** With a book on the desk, or a text of ours on the screen. */
function Read(props: ActProps): JSX.Element {
  const { reading } = props.session;
  if (reading === null) return <></>;
  return reading.kind === "text" ? <ReadText {...props} reading={reading} /> : <ReadBook {...props} reading={reading} />;
}

/** `step` is the reading as the route has it, and `session` the same with its words. */
interface Props { act: Act; step: Step; session: StudySession; title: RefObject<HTMLHeadingElement | null> }

/** One act of a session, with the thread of all of them below and the way on. */
export function InSession({ act, step, session, title }: Props): JSX.Element {
  const { program, programs, view: { studies }, record, to, toSubject } = useBench();
  const Shown = screens[act];
  const props: ActProps = {
    session, title, state: sessionOf(step, studies), next: followingOf(program, studies, step),
    dispatch: (event) => record(step, event), linkTo: (target) => to(addressOf(step, target)), linkToProblem: (exercise) => to(addressOfProblem(exercise)),
    linkToStep: (activity) => {
      const target = stepsOf(programs).find((each) => each.activity === activity);
      return target === undefined ? to(HOME) : toSubject(target);
    },
  };
  return <Page id={`${step.activity} ${act}`} foot={<Ledge {...props} act={act} toHome={to(HOME)} />}><div className="session" data-act={act}><Shown {...props} /></div></Page>;
}
