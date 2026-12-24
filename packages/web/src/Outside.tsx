import type { JSX, ReactNode } from "react";
import { Home, HomeLedge, type HomeProps } from "./home/Home.tsx";
import { Programs } from "./home/Programs.tsx";
import { Library } from "./library/Library.tsx";
import type { Link, Navigation } from "./navigation.ts";
import { Route, RouteLedge } from "./route/Route.tsx";
import { CopiesNote } from "./saving/Copies.tsx";
import { awayOf } from "./saving/copies-state.ts";
import type { Keeper } from "./saving/keeper.ts";
import type { View } from "./saving/view.ts";
import { Header } from "./shell/Header.tsx";
import type { Mood } from "./shell/mood.ts";
import { Screen } from "./shell/Screen.tsx";
import { addressOfBook, addressOfStage, LIBRARY, ROUTE, type Place } from "./study/address.ts";
import { standingOf } from "./study/home.ts";
import { stepsOf } from "./study/route.ts";
import { ribbonsOf, stageOf } from "./study/shelves.ts";
import { progressOf } from "./study/studies.ts";
import type { LibraryBook, Program } from "./study/study-session.ts";
import { texts } from "./texts.ts";

interface Props {
  programs: readonly Program[];
  library: readonly LibraryBook[];
  /** The one that is open. */
  program: Program;
  place: Exclude<Place, { screen: "step" | "problem" }>;
  view: View;
  keeper: Keeper;
  navigation: Pick<Navigation, "linkTo" | "goTo" | "title">;
  links: { toHome: Link } & Pick<HomeProps, "toRoute" | "linkToStep" | "linkToProblem">;
  mood: Mood;
  onSwitchMood: () => void;
  onChoose: (program: string) => void;
  /** What has to be said on any screen. */
  notices: Readonly<Record<"outdated" | "left" | "saved", ReactNode>>;
}

/** How the styles call each screen. */
const names = { home: "inicio", route: "ruta", library: "biblioteca" } as const;
const headings = { home: null, route: texts.ruta.title, library: texts.biblioteca.title } as const;

/** What there is outside a session: the home, the route of a program and the library. */
export function Outside({ programs, library, program, place, view, keeper, navigation, links, mood, onSwitchMood, onChoose, notices }: Props): JSX.Element {
  const { studies, lasts, copies } = view;
  const { linkTo, goTo, title } = navigation;
  const { toHome, toRoute, linkToStep, linkToProblem } = links;
  const { screen } = place;
  const last = lasts[program.id] ?? null;
  const { step } = standingOf(stepsOf([program]), studies, last);
  const next = step === null ? null : { step, started: progressOf(step, studies) === "started" };
  const home = { program, studies, last, linkToStep, linkToProblem, toRoute, away: copies === null ? null : awayOf(copies) };
  const ribbons = ribbonsOf(programs, studies, lasts);
  const linkToStage = (owner: string, stage: string): Link => linkTo(addressOfStage(owner, stage), screen === "route" ? "stay" : "forward");
  const linkToBook = (book: string): Link => linkTo(addressOfBook(book), screen === "library" ? "stay" : "forward");
  const choose = ({ id }: Program): void => {
    onChoose(id);
    if (screen === "route") goTo(ROUTE, "stay");
  };
  const stage = stageOf(program, next?.step ?? null);
  const heading = headings[screen];
  return (
    <div className="app" data-act={names[screen]} data-mood={mood}>
      <title>{heading === null ? texts.brand : `${heading} · ${texts.brand}`}</title>
      <Header key="out" session={null} title={programs.length > 1 ? "" : program.title} toHome={toHome} toRoute={toRoute} toLibrary={linkTo(LIBRARY)} current={screen === "home" ? null : screen} mood={mood} onSwitchMood={onSwitchMood}>{notices.saved}</Header>
      <Screen id={screen}>
        <>
          {notices.outdated}
          {notices.left}
          {screen === "home" && copies !== null && <CopiesNote copies={copies} keeper={keeper} />}
          {screen !== "library" && <Programs programs={programs} active={program} onChoose={choose} />}
          {place.screen === "library" ? <Library programs={programs} library={library} ribbons={ribbons} open={place.book} linkToBook={linkToBook} linkToStep={linkToStep} linkToStage={linkToStage} onClose={() => goTo(LIBRARY, "stay")} title={title} />
            : place.screen === "route" ? <Route program={program} library={library} ribbons={ribbons} studies={studies} current={next?.step ?? null} here={stage} open={place.stage ?? stage} linkToStage={(id) => linkToStage(program.id, id)} linkToStep={linkToStep} linkToProblem={linkToProblem} linkToBook={linkToBook} onMark={(each, event) => keeper.record(each, event)} title={title} />
            : <Home {...home} title={title} />}
        </>
      </Screen>
      {screen === "home" ? <HomeLedge {...home} /> : <RouteLedge says={screen === "route" ? texts.ruta.open : texts.biblioteca.open} next={next} linkToStep={linkToStep} />}
    </div>
  );
}
