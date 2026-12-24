import { Suspense, useEffect, useState, useSyncExternalStore, type JSX } from "react";
import type { ActProps } from "./acts/act-props.ts";
import { InSession } from "./InSession.tsx";
import { useNavigation, type Link } from "./navigation.ts";
import { Outside } from "./Outside.tsx";
import { OnPaper } from "./problem/OnPaper.tsx";
import { Elsewhere } from "./saving/Elsewhere.tsx";
import type { Keeper } from "./saving/keeper.ts";
import { LeftBehind } from "./saving/LeftBehind.tsx";
import { Opening } from "./saving/Opening.tsx";
import { Outdated } from "./saving/Outdated.tsx";
import { Saved } from "./saving/Saved.tsx";
import { Unplaced } from "./saving/Unplaced.tsx";
import { Arriving } from "./shell/Arriving.tsx";
import { Header } from "./shell/Header.tsx";
import { useMood } from "./shell/mood.ts";
import type { Act } from "./study/acts.ts";
import { addressOf, addressOfBook, addressOfProblem, addressOfStage, HOME, LIBRARY, placeOf, ROUTE } from "./study/address.ts";
import type { Contents } from "./study/contents.ts";
import { actToResume } from "./study/home.ts";
import { closedBy, isLight, problemsOf, stepsOf } from "./study/route.ts";
import { nextStep, sessionOf } from "./study/studies.ts";
import type { LibraryBook, Program, Step, StudySession, Subject, WholeProblem } from "./study/study-session.ts";
import { texts } from "./texts.ts";

export interface AppProps {
  programs: readonly Program[];
  library: readonly LibraryBook[];
  /** The words of each session and of each problem. */
  contents: { sessions: Contents<StudySession>; problems: Contents<WholeProblem> };
  keeper: Keeper;
}

export function App({ programs, library, contents, keeper }: AppProps): JSX.Element {
  const view = useSyncExternalStore(keeper.subscribe, () => keeper.view);
  const { studies, phase } = view;
  /** The program that was chosen or used last. */
  const [chosen, choose] = useState<string | null>(null);
  const { path, linkTo, goTo, replace, title } = useNavigation();
  const [mood, switchMood] = useMood();
  const place = placeOf(programs, library, path);
  const step = place.screen === "step" ? place.step : null;
  const problem = place.screen === "problem" ? place.problem : null;
  const act = place.screen === "step" ? place.act ?? resume(place.step) : null;
  const owner = programs.find((each) => (step !== null && stepsOf([each]).includes(step)) || (problem !== null && each.problems.includes(problem)))?.id ?? null;
  const program = (place.screen === "route" ? place.program : null) ?? programs.find(({ id }) => id === (owner ?? chosen)) ?? programs[0];
  /** What the address of a route opens is also the last one used: the address can lose it, if its stage is not there any more. */
  const routed = place.screen === "route" ? place.program?.id ?? null : null;

  function resume(each: Step): Act {
    return actToResume(each, studies);
  }

  const address = step !== null && act !== null ? addressOf(step, act)
    : problem !== null ? addressOfProblem(problem.exercise)
    : place.screen === "route" ? (place.program === null || place.stage === null ? ROUTE : addressOfStage(place.program.id, place.stage))
    : place.screen === "library" ? (place.book === null ? LIBRARY : addressOfBook(place.book)) : HOME;
  // Until the study arrives nobody knows in which act a step was left, so an address that does not say it stays as it is.
  useEffect(() => { if (phase === "ready" && path !== address) replace(address); });
  useEffect(() => { if (routed !== null) choose(routed); }, [routed]);
  useEffect(() => { if (owner !== null) choose(owner); }, [owner]);
  useEffect(() => { if (step !== null && act !== null && phase === "ready") keeper.record(step, { type: "enter", act }); }, [keeper, step, act, phase]);

  const linkToStep = (activity: string, at?: string): Link => {
    const steps = stepsOf(programs);
    const target = steps.find((each) => each.activity === activity);
    if (target === undefined) return linkTo(HOME, "back");
    const link = linkTo(addressOf(target, at === undefined ? resume(target) : "leer"), step !== null && steps.indexOf(target) < steps.indexOf(step) ? "back" : "forward");
    if (at === undefined) return link;
    return { ...link, onClick: (event) => { keeper.record(target, { type: "go-to", place: at }); link.onClick(event); } };
  };
  const linkToProblem = (exercise: string): Link => linkTo(addressOfProblem(exercise));
  const toHome = linkTo(HOME, "back");
  const toRoute = linkTo(ROUTE, step === null && problem === null ? "forward" : "back");
  const header = { toHome, toRoute, mood, onSwitchMood: switchMood };

  const subjects: Subject[] = [...stepsOf(programs), ...problemsOf(programs)];
  const outdated = view.isOutdated && <Outdated keeper={keeper} />;
  const left = <LeftBehind keeper={keeper} left={view.left} subjects={subjects} />;
  const saved = <Saved keeper={keeper} view={view} subjects={subjects} />;
  const opening = (
    <div className="app" data-act="abrir" data-mood={mood}>
      <title>{texts.brand}</title>
      <Header {...header} session={null} title="" />
      <Opening view={view} />
    </div>
  );
  const shown = (): JSX.Element => {
    if (phase !== "ready") return opening;
    if (program === undefined) return <></>;
    if (step !== null && act !== null) {
      const state = sessionOf(step, studies);
      const following = nextStep(stepsOf([program]), studies, step.activity)?.step ?? null;
      const dispatch: ActProps["dispatch"] = (event) => keeper.record(step, event);
      const linkToAct: ActProps["linkTo"] = (target) => linkTo(addressOf(step, target), step.acts.indexOf(target) < step.acts.indexOf(act) ? "back" : "forward");
      return (
        <div className="app" data-act={isLight(step) ? "liviana" : act === "leer" && step.reading?.kind === "text" ? "texto" : act} data-mood={mood}>
          <title>{`${isLight(step) ? "" : `${texts.acts[act]}. `}${step.title} · ${texts.brand}`}</title>
          <Arriving contents={contents.sessions} id={step.activity}>{(session) => (
            <>
              <Header {...header} key={step.activity} session={session} title={step.title} earlier={state.earlier}>{saved}</Header>
              <Elsewhere keeper={keeper} notice={view.notice}>{outdated}{left}<Unplaced unplaced={state.unplaced} dispatch={dispatch} /></Elsewhere>
              <InSession act={act} address={address} studies={studies} session={session} state={state} dispatch={dispatch} linkTo={linkToAct} linkToStep={linkToStep} linkToProblem={linkToProblem}
                next={following} title={title} toHome={toHome} />
            </>
          )}</Arriving>
        </div>
      );
    }
    if (problem !== null) {
      return (
        <div className="app" data-act="problema" data-mood={mood}>
          <title>{`${problem.title} · ${texts.brand}`}</title>
          <Header {...header} session={null} title={problem.title} toLibrary={linkTo(LIBRARY)}>{saved}</Header>
          <Elsewhere keeper={keeper} notice={view.notice}>{outdated}{left}</Elsewhere>
          <Arriving contents={contents.problems} id={problem.exercise}>{(whole) => (
            <OnPaper problem={whole} state={sessionOf(problem, studies)} dispatch={(event) => keeper.record(problem, event)} closes={closedBy(program, problem)?.phase.title ?? null}
              toRoute={toRoute} linkToStep={linkToStep} title={title} />
          )}</Arriving>
        </div>
      );
    }
    return place.screen === "step" || place.screen === "problem" ? <></>
      : <Outside programs={programs} library={library} program={program} place={place} view={view} keeper={keeper} navigation={{ linkTo, goTo, title }} links={{ toHome, toRoute, linkToStep, linkToProblem }}
          mood={mood} onSwitchMood={switchMood} onChoose={choose} notices={{ outdated, left, saved }} />;
  };
  // Going to another screen, the one that there was stays until the words of the next one arrive.
  return <Suspense fallback={opening}>{shown()}</Suspense>;
}
