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
import { Home, HomeLedge } from "./home/Home.tsx";
import { Programs } from "./home/Programs.tsx";
import { useNavigation, type Link } from "./navigation.ts";
import { Route, RouteLedge } from "./route/Route.tsx";
import { Header } from "./shell/Header.tsx";
import { Ledge } from "./shell/Ledge.tsx";
import { useMood } from "./shell/mood.ts";
import { actsOf, type Act } from "./study/acts.ts";
import { addressOf, HOME, placeOf, ROUTE, stepsOf } from "./study/address.ts";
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
  /** The last activity open in each program, and the program that was chosen or used last. */
  const [lasts, setLasts] = useState<Readonly<Record<string, string>>>({});
  const [chosen, choose] = useState<string | null>(null);
  const { path, linkTo, replace, title } = useNavigation();
  const [mood, switchMood] = useMood();
  const place = placeOf(programs, path);
  const here = typeof place === "string" ? null : place;
  const session = here?.session;
  const act = here === null ? null : here.act ?? resume(here.session);
  const owner = programs.find(({ stages }) => stages.some(({ steps }) => steps.some((step) => step === session)))?.id ?? null;
  const program = programs.find(({ id }) => id === (owner ?? chosen)) ?? programs[0];

  function resume(step: StudySession): Act {
    return studies[step.activity]?.act ?? actsOf(step)[0] ?? "terminar";
  }

  const address = here === null || act === null ? (place === "steps" ? ROUTE : HOME) : addressOf(here.session, act);
  useEffect(() => { if (path !== address) replace(address); });
  useEffect(() => {
    if (session === undefined || act === null) return;
    record({ session, event: { type: "enter", act } });
    if (owner === null) return;
    choose(owner);
    setLasts((before) => ({ ...before, [owner]: session.activity }));
  }, [session, act, owner]);

  const linkToStep = (activity: string, at?: string): Link => {
    const steps = stepsOf(programs);
    const step = steps.find((each) => each.activity === activity);
    if (step === undefined) return linkTo(HOME, "back");
    const link = linkTo(addressOf(step, at === undefined ? resume(step) : "leer"), session !== undefined && steps.indexOf(step) < steps.indexOf(session) ? "back" : "forward");
    if (at === undefined) return link;
    return { ...link, onClick: (event) => { record({ session: step, event: { type: "go-to", place: at } }); link.onClick(event); } };
  };
  const toHome = linkTo(HOME, "back");
  const toRoute = linkTo(ROUTE, place === "home" ? "forward" : "back");
  const following = stepsOf(programs).find(({ activity }) => activity === session?.after.next);

  if (session === undefined || act === null) {
    if (program === undefined) return <></>;
    const last = lasts[program.id] ?? null;
    const next = nextStep(stepsOf([program]), studies, last);
    const home = { program, studies, last, linkToStep, toSteps: toRoute };
    return (
      <div className="app" data-act={place === "steps" ? "ruta" : "inicio"} data-mood={mood}>
        <title>{place === "steps" ? `${texts.toRoute} · ${texts.brand}` : texts.brand}</title>
        <Header key="out" session={null} title={programs.length > 1 ? "" : program.title} toHome={toHome} toRoute={toRoute} mood={mood} onSwitchMood={switchMood} />
        <Screen id={place === "steps" ? ROUTE : HOME}>
          <>
            <Programs programs={programs} active={program} onChoose={({ id }) => choose(id)} />
            {place === "steps" ? <Route program={program} current={next?.step.activity ?? null} studies={studies} linkToStep={linkToStep} title={title} /> : <Home {...home} title={title} />}
          </>
        </Screen>
        {place === "steps" ? <RouteLedge next={next} linkToStep={linkToStep} /> : <HomeLedge {...home} />}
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
      <Header key={session.activity} session={session} title={session.title} toHome={toHome} toRoute={toRoute} mood={mood} onSwitchMood={switchMood} />
      <Screen id={address}>
        <Shown session={session} state={state} dispatch={dispatch} linkTo={linkToAct} linkToStep={linkToStep} nextTitle={following?.title ?? null} title={title} />
      </Screen>
      <Ledge session={session} state={state} act={act} dispatch={dispatch} linkTo={linkToAct} linkToStep={linkToStep} nextPosition={following?.place.position ?? null} toHome={toHome} />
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
