import { useReducer, ViewTransition, type JSX } from "react";
import { Compare } from "./acts/Compare.tsx";
import { Explain } from "./acts/Explain.tsx";
import { Finish } from "./acts/Finish.tsx";
import type { ActProps } from "./acts/act-props.ts";
import { Predict } from "./acts/Predict.tsx";
import { Read } from "./acts/Read.tsx";
import { Recall } from "./acts/Recall.tsx";
import { useNavigation } from "./navigation.ts";
import { Header } from "./shell/Header.tsx";
import { Ledge } from "./shell/Ledge.tsx";
import { useMood } from "./shell/mood.ts";
import { advance, startSession, type Act, type SessionEvent, type SessionState } from "./study/session-state.ts";
import type { StudySession } from "./study/study-session.ts";
import { texts } from "./texts.ts";

const screens: Record<Act, (props: ActProps) => JSX.Element> = {
  retomar: Recall, predecir: Predict, leer: Read, explicar: Explain, comparar: Compare, terminar: Finish,
};

export function App({ session }: { session: StudySession }): JSX.Element {
  const [state, dispatch] = useReducer(
    (current: SessionState, event: SessionEvent) => advance(session, current, event), session, startSession,
  );
  const { act, linkTo, title } = useNavigation(session.activity);
  const [mood, switchMood] = useMood();
  const Screen = screens[act];

  return (
    <div className="app" data-act={act} data-mood={mood}>
      <title>{`${texts.acts[act].name}. ${session.title} · ${texts.brand}`}</title>
      <Header session={session} mood={mood} onSwitchMood={switchMood} />
      <ViewTransition key={act} default="none" enter={{ forward: "from-right", back: "from-left", default: "none" }} exit={{ forward: "to-left", back: "to-right", default: "none" }}>
        <main className="stage">
          <Screen session={session} state={state} dispatch={dispatch} linkTo={linkTo} title={title} />
        </main>
      </ViewTransition>
      <Ledge session={session} state={state} act={act} dispatch={dispatch} linkTo={linkTo} />
    </div>
  );
}
