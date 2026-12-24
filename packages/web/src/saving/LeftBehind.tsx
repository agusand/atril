import type { JSX } from "react";
import { Icon } from "../shell/Icon.tsx";
import { Tool } from "../shell/Tool.tsx";
import type { StudySession } from "../study/study-session.ts";
import { texts } from "../texts.ts";
import type { Keeper } from "./keeper.ts";
import type { Left } from "./view.ts";

const words = texts.saving.left;

/** What was on the screen when an older study took the place of the one there was. It is offered until the person decides. */
export function LeftBehind({ keeper, left, steps }: { keeper: Keeper; left: readonly Left[]; steps: readonly StudySession[] }): JSX.Element | null {
  if (left.length === 0) return null;
  return (
    <aside className="slip note">
      <div className="ahead">
        <p><strong>{words.what(left.length)}</strong> {words.why}</p>
        <Tool icon="again" className="surface" onClick={() => void keeper.bringBack()}>{words.bringBack(left.length)}</Tool>
        <details>
          <summary className="tool"><Icon name="eye" /><span>{words.see}</span></summary>
          <ul>{left.map(({ activity, about, text }) => <li key={about + text}><strong>{steps.find((step) => step.activity === activity)?.title}</strong><p>{text}</p></li>)}</ul>
        </details>
        <Tool icon="close" onClick={() => keeper.letGo()}>{words.letGo}</Tool>
      </div>
    </aside>
  );
}
