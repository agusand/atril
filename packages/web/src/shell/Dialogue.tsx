import { useEffect, useRef, type JSX, type ReactNode } from "react";

/** What opens over everything. It closes with Escape, or touching outside. */
export function Dialogue({ isOpen, onClose, name, className, children }: { isOpen: boolean; onClose: () => void; name: string; className: string; children: ReactNode }): JSX.Element {
  const dialogue = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (isOpen && dialogue.current?.open === false) dialogue.current.showModal();
    if (!isOpen && dialogue.current?.open === true) dialogue.current.close();
  }, [isOpen]);
  return (
    <dialog ref={dialogue} className={className} aria-label={name} onClose={() => { if (isOpen) onClose(); }} onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      {isOpen && children}
    </dialog>
  );
}
