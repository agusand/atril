import { useEffect, useId, useRef, useState, type JSX } from "react";
import { flushSync } from "react-dom";
import type { IconName } from "../shell/Icon.tsx";
import { texts } from "../texts.ts";
import { Tool } from "../shell/Tool.tsx";

interface Props {
  icon: IconName;
  /** What it says when nothing is written, and when there is something to change. */
  open: string;
  change: string;
  label: string;
  placeholder: string;
  text: string;
  onWrite: (text: string) => void;
}

/** One thing to write without leaving the reading: it opens with a gesture and folds back into the page. */
export function Jotting({ icon, open, change, label, placeholder, text, onWrite }: Props): JSX.Element {
  const [writing, setWriting] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const id = useId();
  useEffect(() => { if (writing) form.current?.scrollIntoView({ block: "nearest" }); }, [writing]);
  const close = (): void => {
    flushSync(() => setWriting(false));
    opener.current?.focus({ preventScroll: true });
  };
  if (writing) {
    return (
      <form ref={form} className="jotting" data-written onSubmit={(event) => { event.preventDefault(); close(); }}>
        <label htmlFor={id}>{label}</label>
        <textarea id={id} rows={2} autoFocus value={text} placeholder={placeholder} onChange={(event) => onWrite(event.target.value)}
          onKeyDown={({ key }) => { if (key === "Escape") close(); }} />
        <button type="submit" className="outlined">{texts.leer.goOn}</button>
      </form>
    );
  }
  return (
    <div className="jotting" data-written={text !== "" || undefined}>
      {text !== "" && <><h2>{label}</h2><p className="my-words">{text}</p></>}
      <Tool icon={text === "" ? icon : "pencil"} ref={opener} onClick={() => setWriting(true)}>{text === "" ? open : change}</Tool>
    </div>
  );
}
