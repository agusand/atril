import type { JSX } from "react";
import { MARKS, marksFor, type Mark } from "../study/route.ts";
import type { SessionEvent } from "../study/session-state.ts";
import type { Studies } from "../study/studies.ts";
import type { Step } from "../study/study-session.ts";
import { texts } from "../texts.ts";
import type { IconName } from "./Icon.tsx";
import { Tool } from "./Tool.tsx";

const icons = { read: "saved", known: "forward", pending: "back" } as const satisfies Record<Mark, IconName>;

/** What the person can say of a reading, wherever it is shown. */
export function Marks({ step, studies, onMark }: { step: Step; studies: Studies; onMark: (step: Step, event: SessionEvent) => void }): JSX.Element {
  return (
    <span className="marks">{marksFor(step, studies).map((mark, i) => {
      const name = mark === "known" && step.optional ? texts.ruta.leaveOut : texts.ruta.marks[mark];
      // The button that was pressed becomes the one that takes it back, so the focus stays.
      return <Tool key={i} icon={icons[mark]} aria-label={texts.ruta.markOf(name, step.title)} onClick={() => onMark(step, MARKS[mark])}>{name}</Tool>;
    })}</span>
  );
}
