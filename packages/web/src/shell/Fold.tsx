import { useId, useState, type JSX, type ReactNode } from "react";
import { Icon } from "./Icon.tsx";

/** It unfolds in its place. Until it is opened for the first time there is nothing inside, and closed again it does not take the focus. */
export function Folding({ id, isOpen, children }: { id: string; isOpen: boolean; children: ReactNode }): JSX.Element {
  const [wasOpened, setOpened] = useState(isOpen);
  if (isOpen && !wasOpened) setOpened(true);
  return <div className="folding" id={id} data-open={isOpen || undefined} inert={!isOpen}><div>{(isOpen || wasOpened) && children}</div></div>;
}

/** Something for now and then, under its name. */
export function Fold({ name, startsOpen = false, children }: { name: ReactNode; startsOpen?: boolean; children: ReactNode }): JSX.Element {
  const [isOpen, setOpen] = useState(startsOpen);
  const id = useId();
  return (
    <section className="fold">
      <button type="button" className="opener" aria-expanded={isOpen} aria-controls={id} onClick={() => setOpen(!isOpen)}><Icon name="unfold" />{name}</button>
      <Folding id={id} isOpen={isOpen}><div className="folded-text">{children}</div></Folding>
    </section>
  );
}
