import { Suspense, useEffect, useMemo, useState, useSyncExternalStore, type JSX } from "react";
import { flushSync } from "react-dom";
import { Home } from "./home/Home.tsx";
import { useSummary } from "./home/use-summary.ts";
import { InSession } from "./InSession.tsx";
import { Library } from "./library/Library.tsx";
import { useNavigation, type Link } from "./navigation.ts";
import { Notes } from "./notes/Notes.tsx";
import { OnPaper } from "./problem/OnPaper.tsx";
import { Problems } from "./problem/Problems.tsx";
import { Study } from "./reading/Study.tsx";
import { Route } from "./route/Route.tsx";
import { useUnfolded } from "./route/use-unfolded.ts";
import { CopiesNote } from "./saving/Copies.tsx";
import { awayOf } from "./saving/copies-state.ts";
import { Elsewhere } from "./saving/Elsewhere.tsx";
import type { Keeper } from "./saving/keeper.ts";
import { LeftBehind } from "./saving/LeftBehind.tsx";
import { Opening } from "./saving/Opening.tsx";
import { Outdated } from "./saving/Outdated.tsx";
import { Saved } from "./saving/Saved.tsx";
import type { StudyReader } from "./saving/reader.ts";
import { Unplaced } from "./saving/Unplaced.tsx";
import { Arriving } from "./shell/Arriving.tsx";
import { BenchContext, type Bench } from "./shell/bench.ts";
import { crumbsOf, sectionOf } from "./shell/crumbs.ts";
import { HandTool } from "./shell/Hand.tsx";
import { useMood } from "./shell/mood.ts";
import { ordersOf } from "./shell/orders.ts";
import { Page } from "./shell/Page.tsx";
import { Icon } from "./shell/Icon.tsx";
import { Palette, placesToFind } from "./shell/Palette.tsx";
import { Shell, type Layer } from "./shell/Shell.tsx";
import { useShortcuts } from "./shell/Shortcuts.tsx";
import { Keys } from "./shell/Tool.tsx";
import { useSaying } from "./shell/use-saying.ts";
import { addressOf, addressOfBook, addressOfPart, addressOfProblem, addressOfProgram, HOME, LIBRARY, MARKING, NOTES, placeOf, PROBLEMS, ROUTE, STUDY, type Place } from "./study/address.ts";
import { goToTutor } from "./tutor/focus.ts";
import { Panel } from "./tutor/Panel.tsx";
import { canAsk } from "./tutor/live.ts";
import { spotOf, spotOfSubject } from "./tutor/spot.ts";
import type { Talk } from "./tutor/talk.ts";
import type { Contents } from "./study/contents.ts";
import { actToResume } from "./study/home.ts";
import { everyNotebookOf, isLight, nowOf, problemNamed, stepNamed } from "./study/route.ts";
import { readingsOfBooks } from "./study/shelves.ts";
import { progressOf, sessionOf } from "./study/studies.ts";
import type { LibraryBook, Notebook, Program, StudySession, Step, Subject, WholeProblem } from "./study/study-session.ts";
import { texts } from "./texts.ts";

export interface AppProps {
  programs: readonly Program[];
  library: readonly LibraryBook[];
  /** The words of each session and of each problem. */
  contents: { sessions: Contents<StudySession>; problems: Contents<WholeProblem> };
  keeper: Keeper;
  talk: Talk;
  /** What the study puts together of everything: the texts and the counts. */
  reader: StudyReader;
}

/** The right address of a place, also when it was written with something that does not exist. */
function rightAddress(place: Place, act: ReturnType<typeof actToResume> | null): string {
  switch (place.screen) {
    case "home": return HOME;
    case "study": return STUDY;
    case "marking": return MARKING;
    case "problems": return PROBLEMS;
    case "notes": return NOTES;
    case "route": return place.program === null ? ROUTE : place.part === null ? addressOfProgram(place.program.id) : addressOfPart(place.program.id, place.part);
    case "library": return place.book === null ? LIBRARY : addressOfBook(place.book);
    case "problem": return addressOfProblem(place.problem.exercise);
    case "step": return act === null ? STUDY : addressOf(place.step, act);
  }
}

export function App({ programs, library, contents, keeper, talk, reader }: AppProps): JSX.Element {
  const view = useSyncExternalStore(keeper.subscribe, () => keeper.view);
  const { studies, phase } = view;
  // Only these two of the conversation: the rest changes with each letter, and belongs to its panel.
  const isTalking = useSyncExternalStore(talk.subscribe, () => talk.view.isOpen);
  const canAskNow = useSyncExternalStore(talk.subscribe, () => canAsk(talk.standing));
  const readings = useMemo(() => readingsOfBooks(programs), [programs]);
  /** The program that was chosen or used last. */
  const [chosen, choose] = useState<string | null>(null);
  const [layer, setLayer] = useState<Layer>(null);
  const { path, linkTo, goTo, replace, title, hasBack, hasForward, isBack } = useNavigation();
  const [mood, switchMood] = useMood();
  const saying = useSaying(keeper);

  const place = placeOf(programs, library, path);
  const step = place.screen === "step" ? place.step : null;
  const problem = place.screen === "problem" ? place.problem : null;
  const act = place.screen === "step" ? place.act ?? actToResume(place.step, studies) : null;
  const owner = place.screen === "route" ? place.program?.id ?? null
    : programs.find((each) => (step !== null && stepNamed([each], step.activity) !== null) || (problem !== null && problemNamed([each], problem.exercise) !== null))?.id ?? null;
  const program = programs.find(({ id }) => id === (owner ?? chosen)) ?? programs[0];
  const now = program === undefined ? null : nowOf(program, studies);
  const summary = useSummary(reader, place.screen === "home" && phase === "ready", view.saving);
  const { open, onUnfold } = useUnfolded(program, now, place, path);

  const address = rightAddress(place, act);
  // Until the study arrives nobody knows in which act a step was left, so an address that does not say it stays as it is.
  useEffect(() => { if (phase === "ready" && path !== address) replace(address); });
  useEffect(() => { if (owner !== null) choose(owner); }, [owner]);
  useEffect(() => { if (step !== null && act !== null && phase === "ready") keeper.record(step, { type: "enter", act }); }, [keeper, step, act, phase]);

  const spot = program === undefined ? null : spotOf(program, place, now);
  useEffect(() => { if (phase === "ready") void talk.start(); }, [talk, phase]);
  useEffect(() => { if (phase === "ready" && spot !== null) talk.setSpot(spot, address); });

  /** The address of a reading or a problem, where one left it. */
  const addressOfSubject = (subject: Subject): string => ("exercise" in subject ? addressOfProblem(subject.exercise) : addressOf(subject, actToResume(subject, studies)));
  const toSubject = (subject: Notebook, at?: string): Link => {
    if ("phase" in subject) return linkTo(`${ROUTE}/${subject.phase}`);
    if ("exercise" in subject || at === undefined) return linkTo(addressOfSubject(subject));
    const link = linkTo(addressOf(subject, "leer"));
    // To go to a page opens the reading again, so one that is over stays at its own: looking does not undo a mark.
    const isOver = progressOf(subject, studies) === "closed" || progressOf(subject, studies) === "skipped";
    return { ...link, onClick: (event) => { if (!isLight(subject) && !isOver) keeper.record(subject, { type: "go-to", place: at }); link.onClick(event); } };
  };
  /** After marking a reading as read one stays with it, with what one must know. A session has that at its end. */
  const stayWith = (read: Step): void => goTo(addressOf(read, isLight(read) ? "leer" : "terminar"));
  const looked: Subject | null = place.screen === "study" ? now : step !== null && isLight(step) ? step : null;

  const orders = ordersOf({ place, looked, studies, saying, mood, goTo, onRead: stayWith, onSwitchMood: switchMood, onShortcuts: () => setLayer("shortcuts"), onTutor: () => { if (isTalking) flushSync(() => talk.backToTalk()); else void talk.open(); goToTutor(); } });
  useShortcuts(phase !== "ready" ? {} : {
    ...Object.fromEntries(orders.flatMap(({ keys, run }) => (keys === undefined ? [] : [[keys, run]]))),
    "Ctrl K": () => setLayer(layer === "palette" ? null : "palette"),
  });

  if (phase !== "ready" || program === undefined) return <div className="shell bare"><title>{texts.brand}</title><Opening view={view} /></div>;

  const tutor: Bench["tutor"] = {
    canAsk: canAskNow,
    ask: (text, subject) => { void talk.askAbout(text, spotOfSubject(program, subject)); goToTutor(); },
    offer: (text, subject) => { void talk.offer(text, spotOfSubject(program, subject)); goToTutor(); },
  };
  const bench: Bench = { programs, library, readings, program, now, view, reader, tutor, say: saying.say, record: (subject, event) => keeper.record(subject, event), to: (target) => linkTo(target), toSubject };
  const subjects = everyNotebookOf(programs);
  const crumbs = crumbsOf(program, place, address);

  const screen = (): JSX.Element => {
    switch (place.screen) {
      case "home": return <Home summary={summary} onChoose={choose} away={view.copies === null ? null : awayOf(view.copies)} title={title} />;
      case "study": return <Study subject={now} contents={contents} title={title} onRead={stayWith} />;
      case "route": case "marking": return <Route key={program.id + place.screen} chosen={place.screen === "route" ? place.part : null} begins={place.screen === "marking" ? "marking" : "looking"} isBack={isBack} unfolded={open} onUnfold={onUnfold} title={title} />;
      case "problems": return <Problems title={title} />;
      case "notes": return <Notes title={title} />;
      case "library": return <Library open={place.book} isBack={isBack} title={title} />;
      case "problem": return (
        <Arriving contents={contents.problems} id={place.problem.exercise}>{(whole) => (
          <OnPaper problem={place.problem} whole={whole} state={sessionOf(place.problem, studies)} dispatch={(event) => keeper.record(place.problem, event)} title={title} />
        )}</Arriving>
      );
      case "step": return <Study subject={place.step} contents={contents} title={title} onRead={stayWith} />;
    }
  };
  const isSession = step !== null && act !== null && !isLight(step);
  const shell = (
    <Shell section={sectionOf(place)} crumbs={crumbs} navigation={{ hasBack, hasForward }} mood={mood} onSwitchMood={switchMood} layer={layer} onLayer={setLayer} onChoose={choose}
      said={saying.told} onUndo={() => saying.undo?.()} onDismiss={saying.dismiss}
      tools={<>{isSession && <HandTool key={step.activity} contents={contents.sessions} step={step} earlier={sessionOf(step, studies).earlier} />}<Saved keeper={keeper} view={view} subjects={subjects} />
        <button type="button" className="tool tutor-tool" aria-expanded={isTalking} onClick={() => (isTalking ? talk.close() : void talk.open())}><Icon name="tutor" /><span>{texts.tutor.title}</span><Keys>T</Keys></button></>}
      tutor={isTalking ? <Panel talk={talk} /> : null}
      notices={(
        <Elsewhere keeper={keeper} notice={view.notice}>
          {view.isOutdated && <Outdated keeper={keeper} />}
          <LeftBehind keeper={keeper} left={view.left} subjects={subjects} />
          {place.screen === "home" && view.copies !== null && <CopiesNote copies={view.copies} keeper={keeper} />}
          {step !== null && <Unplaced unplaced={sessionOf(step, studies).unplaced} dispatch={(event) => keeper.record(step, event)} />}
          {problem !== null && <Unplaced unplaced={sessionOf(problem, studies).unplaced} dispatch={(event) => keeper.record(problem, event)} />}
        </Elsewhere>
      )}>
      {isSession ? <Arriving contents={contents.sessions} id={step.activity}>{(session) => <InSession key={step.activity} act={act} step={step} session={session} title={title} />}</Arriving>
        : <Page id={place.screen === "route" ? ROUTE : place.screen === "library" ? LIBRARY : address}>{screen()}</Page>}
    </Shell>
  );
  // Going to another screen, the one that there was stays until the words of the next one arrive.
  return (
    <BenchContext value={bench}>
      <title>{`${crumbs.at(-1)?.text ?? texts.brand} · ${texts.brand}`}</title>
      <Suspense fallback={<div className="shell bare"><Opening view={view} /></div>}>{shell}</Suspense>
      <Palette isOpen={layer === "palette"} onClose={() => setLayer(null)} orders={orders} places={() => placesToFind(programs, library, goTo, (found) => goTo(addressOfSubject(found)))} />
    </BenchContext>
  );
}
