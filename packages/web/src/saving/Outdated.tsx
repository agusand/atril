import type { JSX } from "react";
import { Tool } from "../shell/Tool.tsx";
import { texts } from "../texts.ts";
import type { Keeper } from "./keeper.ts";

const words = texts.saving.outdated;

/** The page is from before the last update. Loading it again loses nothing, because what waits is kept in the browser. */
export function Outdated({ keeper }: { keeper: Keeper }): JSX.Element {
  const load = (): void => {
    keeper.willReload();
    keeper.leave();
    location.reload();
  };
  return (
    <aside className="slip note" role="status">
      <div className="ahead">
        <p>{words.what}</p>
        <Tool icon="again" className="surface" onClick={load}>{words.load}</Tool>
        <Tool icon="close" onClick={() => keeper.willReload()}>{words.later}</Tool>
      </div>
    </aside>
  );
}
