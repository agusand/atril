import { Fragment, type JSX, type ReactNode } from "react";
import { useBench } from "../shell/bench.ts";
import { nameOfReading } from "../shell/places.ts";
import { Button } from "../shell/Tool.tsx";
import { eventOfMark, marksFor, type Mark } from "../study/route.ts";
import type { Step } from "../study/study-session.ts";
import { texts } from "../texts.ts";
import type { IconName } from "../shell/Icon.tsx";

const icons = { read: "check", known: "skip", pending: "undo" } as const satisfies Record<Mark, IconName>;
/** The letters that do the same, where one sees what they mark. */
export const markKeys = { read: "L", known: "S", pending: undefined } as const satisfies Record<Mark, string | undefined>;

/** What the person can say of a reading. `isMain` is whether the first one is the main action of the screen, and `children` goes after it. */
export function Marks({ step, isMain = false, children, onMarked }: { step: Step; isMain?: boolean; children?: ReactNode; onMarked?: ((mark: Mark) => void) | undefined }): JSX.Element {
  const { view, say } = useBench();
  return (
    <>{marksFor(step, view.studies).map((mark, i) => (
      // The button that was pressed becomes the one that takes it back, so the focus stays.
      <Fragment key={i}><Button kind={isMain && mark === "read" ? "main" : "plain"} icon={icons[mark]} {...(markKeys[mark] === undefined ? {} : { keys: markKeys[mark] })}
        onClick={() => { say(texts.marked[mark](nameOfReading(step)), [{ subject: step, event: eventOfMark(mark, step, view.studies) }]); onMarked?.(mark); }}>
        {mark === "known" && step.optional ? texts.leaveOut : texts.marks[mark]}
      </Button>{i === 0 && children}</Fragment>
    ))}</>
  );
}
