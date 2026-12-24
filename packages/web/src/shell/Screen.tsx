import { ViewTransition, type JSX } from "react";

/** Sheets pass along the ledge in the direction of the session. */
export function Screen({ id, children }: { id: string; children: JSX.Element }): JSX.Element {
  return (
    <ViewTransition key={id} default="none" enter={{ forward: "from-right", back: "from-left", default: "none" }} exit={{ forward: "to-left", back: "to-right", default: "none" }}>
      <main className="stage">{children}</main>
    </ViewTransition>
  );
}
