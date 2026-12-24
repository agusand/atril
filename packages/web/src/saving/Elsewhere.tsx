import type { JSX, ReactNode } from "react";
import { Tool } from "../shell/Tool.tsx";
import { texts } from "../texts.ts";
import type { Keeper } from "./keeper.ts";
import type { Notice } from "./view.ts";

/** That something changed in another tab or device, and what was done about it. It stays until the person closes it. */
export function Elsewhere({ keeper, notice, children }: { keeper: Keeper; notice: Notice | null; children: ReactNode }): JSX.Element {
  return (
    <div role="status" className="elsewhere">
      {children}
      {notice !== null && <div className="slip note"><p>{texts.saving.notices[notice]}</p><Tool icon="close" tip={texts.hand.close} className="icon-only" onClick={() => keeper.dismissNotice()} /></div>}
    </div>
  );
}
