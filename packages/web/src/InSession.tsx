import type { JSX } from "react";
import type { ActProps } from "./acts/act-props.ts";
import { Attempt } from "./acts/Attempt.tsx";
import { Begin } from "./acts/Begin.tsx";
import { Compare } from "./acts/Compare.tsx";
import { Converse } from "./acts/Converse.tsx";
import { Finish } from "./acts/Finish.tsx";
import { ReadBook } from "./acts/ReadBook.tsx";
import { ReadLight } from "./acts/ReadLight.tsx";
import { ReadText } from "./acts/ReadText.tsx";
import { Rebuild } from "./acts/Rebuild.tsx";
import { Recall } from "./acts/Recall.tsx";
import type { Link } from "./navigation.ts";
import { Ledge } from "./shell/Ledge.tsx";
import { Marks } from "./shell/Marks.tsx";
import { Screen } from "./shell/Screen.tsx";
import type { Act } from "./study/acts.ts";
import { isLight } from "./study/route.ts";
import { progressOf, type Studies } from "./study/studies.ts";
import type { StudySession } from "./study/study-session.ts";
import { texts } from "./texts.ts";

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
  if (reading.kind === "text") return <ReadText {...props} reading={reading} />;
  return isLight(props.session) ? <ReadLight {...props} /> : <ReadBook {...props} reading={reading} />;
}

/** The sheet of an act on its ledge. */
export function InSession({ act, address, studies, toHome, ...props }: ActProps & { act: Act; address: string; studies: Studies; toHome: Link }): JSX.Element {
  const Shown = screens[act];
  return (
    <>
      <Screen id={address}><Shown {...props} /></Screen>
      {isLight(props.session) ? <LightLedge {...props} studies={studies} toHome={toHome} /> : <Ledge {...props} act={act} toHome={toHome} />}
    </>
  );
}

/** Of a light reading there is only to say how it is, and to go on. */
function LightLedge({ session, dispatch, linkToStep, next, studies, toHome }: { session: StudySession; studies: Studies; toHome: Link } & Pick<ActProps, "dispatch" | "linkToStep" | "next">): JSX.Element {
  const progress = progressOf(session, studies);
  return (
    <footer className="ledge light">
      <p role="status">{texts.lectura.progress[progress]}</p>
      <Marks step={session} studies={studies} onMark={(_step, event) => dispatch(event)} />
      {(progress === "closed" || progress === "skipped") && (next === null ? <a className="go" data-lead {...toHome}>{texts.toHome}</a> : <a className="go" data-lead {...linkToStep(next.activity)}>{texts.lectura.following(next.title)}</a>)}
    </footer>
  );
}
