import type { JSX, ReactNode } from "react";
import { PAGE } from "../navigation.ts";

interface Props {
  /** What is on it. Another one comes in from the beginning. */
  id: string;
  /** What stays below, always in sight. */
  foot?: ReactNode;
  children: ReactNode;
}

/** What slides between the header and the foot. */
export function Page({ id, foot, children }: Props): JSX.Element {
  return (
    <>
      <main id={PAGE} className="page"><div key={id} className="entering">{children}</div></main>
      {foot}
    </>
  );
}
