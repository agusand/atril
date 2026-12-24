import { useEffect, useState, useSyncExternalStore, type JSX } from "react";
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
import { useNavigation, type Link } from "./navigation.ts";
import { Outside } from "./Outside.tsx";
import { Elsewhere } from "./saving/Elsewhere.tsx";
import type { Keeper } from "./saving/keeper.ts";
import { LeftBehind } from "./saving/LeftBehind.tsx";
import { Opening } from "./saving/Opening.tsx";
import { Outdated } from "./saving/Outdated.tsx";
import { Saved } from "./saving/Saved.tsx";
import { Unplaced } from "./saving/Unplaced.tsx";
import { Header } from "./shell/Header.tsx";
import { Ledge } from "./shell/Ledge.tsx";
import { useMood } from "./shell/mood.ts";
import { Screen } from "./shell/Screen.tsx";
import { actsOf, type Act } from "./study/acts.ts";
import { addressOf, addressOfBook, addressOfStage, HOME, LIBRARY, placeOf, ROUTE, stepsOf } from "./study/address.ts";
import { actToResume } from "./study/home.ts";
import type { SessionEvent } from "./study/session-state.ts";
import { nextStep, sessionOf } from "./study/studies.ts";
import type { LibraryBook, Program, StudySession } from "./study/study-session.ts";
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

export function App({ programs, library, keeper }: { programs: readonly Program[]; library: readonly LibraryBook[]; keeper: Keeper }): JSX.Element {
  const view = useSyncExternalStore(keeper.subscribe, () => keeper.view);
  const { studies, phase } = view;
  /** The program that was chosen or used last. */
  const [chosen, choose] = useState<string | null>(null);
  const { path, linkTo, goTo, replace, title } = useNavigation();
  const [mood, switchMood] = useMood();
  const place = placeOf(programs, library, path);
  const here = place.screen === "step" ? place : null;
  const session = here?.session;
  const act = here === null ? null : here.act ?? resume(here.session);
  const owner = programs.find(({ stages }) => stages.some(({ steps }) => steps.some((step) => step === session)))?.id ?? null;
  const program = (place.screen === "route" ? place.program : null) ?? programs.find(({ id }) => id === (owner ?? chosen)) ?? programs[0];
  /** What the address of a route opens is also the last one used: the address can lose it, if its stage is not there any more. */
  const routed = place.screen === "route" ? place.program?.id ?? null : null;

  function resume(step: StudySession): Act {
    return actToResume(step, studies);
  }

  const address = here !== null && act !== null ? addressOf(here.session, act)
    : place.screen === "route" ? (place.program === null || place.stage === null ? ROUTE : addressOfStage(place.program.id, place.stage))
    : place.screen === "library" ? (place.book === null ? LIBRARY : addressOfBook(place.book)) : HOME;
  // Until the study arrives nobody knows in which act a step was left, so an address that does not say it stays as it is.
  useEffect(() => { if (phase === "ready" && path !== address) replace(address); });
  useEffect(() => { if (routed !== null) choose(routed); }, [routed]);
  useEffect(() => {
    if (session === undefined || act === null || phase !== "ready") return;
    keeper.record(session, { type: "enter", act });
    if (owner !== null) choose(owner);
  }, [keeper, session, act, owner, phase]);

  const linkToStep = (activity: string, at?: string): Link => {
    const steps = stepsOf(programs);
    const step = steps.find((each) => each.activity === activity);
    if (step === undefined) return linkTo(HOME, "back");
    const link = linkTo(addressOf(step, at === undefined ? resume(step) : "leer"), session !== undefined && steps.indexOf(step) < steps.indexOf(session) ? "back" : "forward");
    if (at === undefined) return link;
    return { ...link, onClick: (event) => { keeper.record(step, { type: "go-to", place: at }); link.onClick(event); } };
  };
  const toHome = linkTo(HOME, "back");
  const toRoute = linkTo(ROUTE, here === null ? "forward" : "back");

  const outdated = view.isOutdated && <Outdated keeper={keeper} />;
  const left = <LeftBehind keeper={keeper} left={view.left} steps={stepsOf(programs)} />;
  const saved = <Saved keeper={keeper} view={view} steps={stepsOf(programs)} />;
  if (phase !== "ready") {
    return (
      <div className="app" data-act="abrir" data-mood={mood}>
        <title>{texts.brand}</title>
        <Header session={null} title="" toHome={toHome} toRoute={toRoute} mood={mood} onSwitchMood={switchMood} />
        <Opening view={view} />
      </div>
    );
  }
  if (session === undefined || act === null) {
    return program === undefined || place.screen === "step" ? <></>
      : <Outside programs={programs} library={library} program={program} place={place} view={view} keeper={keeper} navigation={{ linkTo, goTo, title }} links={{ toHome, toRoute, linkToStep }}
          mood={mood} onSwitchMood={switchMood} onChoose={choose} notices={{ outdated, left, saved }} />;
  }
  const Shown = screens[act];
  const state = sessionOf(session, studies);
  const dispatch = (event: SessionEvent): void => keeper.record(session, event);
  const following = program === undefined ? null : nextStep(stepsOf([program]), studies, session.activity)?.step ?? null;
  const linkToAct: ActProps["linkTo"] = (target) => {
    const acts = actsOf(session);
    return linkTo(addressOf(session, target), acts.indexOf(target) < acts.indexOf(act) ? "back" : "forward");
  };
  return (
    <div className="app" data-act={act === "leer" && session.reading?.kind === "text" ? "texto" : act} data-mood={mood}>
      <title>{`${texts.acts[act]}. ${session.title} · ${texts.brand}`}</title>
      <Header key={session.activity} session={session} title={session.title} toHome={toHome} toRoute={toRoute} mood={mood} onSwitchMood={switchMood} earlier={state.earlier}>{saved}</Header>
      <Elsewhere keeper={keeper} notice={view.notice}>{outdated}{left}<Unplaced unplaced={state.unplaced} dispatch={dispatch} /></Elsewhere>
      <Screen id={address}>
        <Shown session={session} state={state} dispatch={dispatch} linkTo={linkToAct} linkToStep={linkToStep} next={following} title={title} />
      </Screen>
      <Ledge session={session} state={state} act={act} dispatch={dispatch} linkTo={linkToAct} linkToStep={linkToStep} next={following} toHome={toHome} />
    </div>
  );
}
