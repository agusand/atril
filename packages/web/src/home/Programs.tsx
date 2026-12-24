import { useEffect, useRef, type JSX } from "react";
import type { Program } from "../study/study-session.ts";
import { texts } from "../texts.ts";

interface Props { programs: readonly Program[]; active: Program; onChoose: (program: Program) => void }

/** The programs, by name, when there is more than one. Each one keeps where it was. */
export function Programs({ programs, active, onChoose }: Props): JSX.Element | null {
  const chosen = useRef<HTMLButtonElement>(null);
  // On the phone the names go in one row that slides: the one that is open is always in sight.
  useEffect(() => { chosen.current?.scrollIntoView({ block: "nearest", inline: "nearest" }); }, [active]);
  if (programs.length < 2) return null;
  return (
    <nav className="programs" aria-label={texts.inicio.programs}>{programs.map((program) => (
      <button key={program.id} ref={program === active ? chosen : undefined} type="button" aria-current={program === active ? "true" : undefined} onClick={() => onChoose(program)}>{program.title}</button>
    ))}</nav>
  );
}
