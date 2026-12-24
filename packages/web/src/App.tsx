import { useEffect, useReducer, useState, ViewTransition, type JSX } from "react";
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
import { useNavigation } from "./navigation.ts";
import { Route, RouteLedge } from "./route/Route.tsx";
import { Header } from "./shell/Header.tsx";
import { Ledge } from "./shell/Ledge.tsx";
import { useMood } from "./shell/mood.ts";
import { actsOf, type Act } from "./study/acts.ts";
import { addressOf, locate, ROUTE, stepsOf } from "./study/address.ts";
import type { SessionEvent } from "./study/session-state.ts";
import { advanceStudies, nextStep, sessionOf, type Studies } from "./study/studies.ts";
import type { Program, StudySession } from "./study/study-session.ts";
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
  return reading.kind === "text" ? <ReadText {...props} reading={reading} /> : <ReadBook {...props} reading={reading} />;
}

interface Done { session: StudySession; event: SessionEvent }

export function App({ programs }: { programs: readonly Program[] }): JSX.Element {
  const [studies, record] = useReducer((current: Studies, { session, event }: Done) => advanceStudies(session, current, event), {});
  const [last, setLast] = useState<string | null>(null);
  const { path, linkTo, replace, title } = useNavigation();
  const [mood, switchMood] = useMood();
  const here = locate(programs, path);
  const session = here?.session;
  const act = here === null ? null : here.act ?? resume(here.session);

  function resume(step: StudySession): Act {
    return studies[step.activity]?.act ?? actsOf(step)[0] ?? "terminar";
  }

  const address = here === null || act === null ? ROUTE : addressOf(here.session, act);
  useEffect(() => { if (path !== address) replace(address); });
  useEffect(() => {
    if (session === undefined || act === null) return;
    record({ session, event: { type: "enter", act } });
    setLast(session.activity);
  }, [session, act]);

  const linkToStep: ActProps["linkToStep"] = (activity) => {
    const steps = stepsOf(programs);
    const step = steps.find((each) => each.activity === activity);
    if (step === undefined) return linkTo(ROUTE, "back");
    return linkTo(addressOf(step, resume(step)), session !== undefined && steps.indexOf(step) < steps.indexOf(session) ? "back" : "forward");
  };
  const toRoute = linkTo(ROUTE, "back");
  const following = stepsOf(programs).find(({ activity }) => activity === session?.after.next);

  if (session === undefined || act === null) {
    return (
      <div className="app" data-act="ruta" data-mood={mood}>
        <title>{texts.brand}</title>
        <Header key="ruta" session={null} title={programs[0]?.title ?? ""} toRoute={toRoute} mood={mood} onSwitchMood={switchMood} />
        <Screen id="ruta"><Route programs={programs} studies={studies} linkToStep={linkToStep} title={title} /></Screen>
        <RouteLedge next={nextStep(stepsOf(programs), studies, last)} linkToStep={linkToStep} />
      </div>
    );
  }
  const Shown = screens[act];
  const state = sessionOf(session, studies);
  const dispatch = (event: SessionEvent): void => record({ session, event });
  const linkToAct: ActProps["linkTo"] = (target) => {
    const acts = actsOf(session);
    return linkTo(addressOf(session, target), acts.indexOf(target) < acts.indexOf(act) ? "back" : "forward");
  };
  return (
    <div className="app" data-act={act === "leer" && session.reading?.kind === "text" ? "texto" : act} data-mood={mood}>
      <title>{`${texts.acts[act]}. ${session.title} · ${texts.brand}`}</title>
      <Header key={session.activity} session={session} title={session.title} toRoute={toRoute} mood={mood} onSwitchMood={switchMood} />
      <Screen id={address}>
        <Shown session={session} state={state} dispatch={dispatch} linkTo={linkToAct} linkToStep={linkToStep} nextTitle={following?.title ?? null} title={title} />
      </Screen>
      <Ledge session={session} state={state} act={act} dispatch={dispatch} linkTo={linkToAct} linkToStep={linkToStep} nextPosition={following?.place.position ?? null} toRoute={toRoute} />
    </div>
  );
}

/** Sheets pass along the ledge in the direction of the session. */
function Screen({ id, children }: { id: string; children: JSX.Element }): JSX.Element {
  return (
    <ViewTransition key={id} default="none" enter={{ forward: "from-right", back: "from-left", default: "none" }} exit={{ forward: "to-left", back: "to-right", default: "none" }}>
      <main className="stage">{children}</main>
    </ViewTransition>
  );
}
