import type { JSX } from "react";
import type { Status } from "../study/route.ts";
import { texts } from "../texts.ts";

/** How a reading (a circle) or a problem (a square) is. The shape is enough without the colour, and its name is for whoever does not see it. */
export function Sign({ status, isProblem = false }: { status: Status; isProblem?: boolean }): JSX.Element {
  return (
    <svg className="sign" data-status={status} width="16" height="16" viewBox="0 0 16 16" role="img" aria-label={texts.status[status]}>
      <g className="outline">{isProblem ? <rect x="2.25" y="2.25" width="11.5" height="11.5" rx="2.75" /> : <circle cx="8" cy="8" r="5.75" />}</g>
      {(status === "read" || status === "done") && <path className="tick" d="m5.3 8.2 1.9 1.9 3.6-4" />}
      {status === "skipped" && <path d="M5.5 8h5" />}
      {status === "later" && <path d="M8 5.2V8l1.8 1.4" />}
      {(status === "now" || status === "started") && (isProblem ? <rect className="dot" x="5.2" y="5.2" width="5.6" height="5.6" rx="1.2" /> : <circle className="dot" cx="8" cy="8" r="2.9" />)}
    </svg>
  );
}
