import { useEffect, useEffectEvent, type JSX } from "react";
import { markKeys } from "../reading/Marks.tsx";
import { texts } from "../texts.ts";
import { sections } from "./sections.ts";
import { Keys, Tool } from "./Tool.tsx";

const words = texts.shell;
/** How long to wait for the second letter of a shortcut of two. */
const PATIENCE_MS = 1200;

/** What the keys do, by their name as it is shown: "L", "G E", "Ctrl K". */
export type KeyMap = Readonly<Record<string, () => void>>;

/** Listens to the shortcuts. The letters rest while one writes or while something is open over the screen. */
export function useShortcuts(keys: KeyMap): void {
  const press = useEffectEvent((event: KeyboardEvent, first: string | null): string | null => {
    const { key, target, ctrlKey, metaKey, altKey, shiftKey, repeat } = event;
    const letter = key.toUpperCase();
    const run = (name: string): boolean => {
      const action = keys[name];
      if (action === undefined) return false;
      event.preventDefault();
      action();
      return true;
    };
    if (ctrlKey || metaKey) {
      // A text has its own way to undo what was written in it. With another key more it is something else: Ctrl Shift Z does not undo.
      if (!shiftKey && !altKey && (letter === "K" || !isWriting(target))) run(`Ctrl ${letter}`);
      return null;
    }
    // A key that is held says its letter once: what it marks changes at once, and the next one would be marked too.
    if (repeat || altKey || isWriting(target) || document.querySelector("dialog[open]") !== null) return null;
    if (letter === "G" && first === null) return "G";
    run(first === null ? letter : `${first} ${letter}`);
    return null;
  });
  useEffect(() => {
    let [first, at]: [string | null, number] = [null, 0];
    const listen = (event: KeyboardEvent): void => {
      first = press(event, Date.now() - at < PATIENCE_MS ? first : null);
      at = Date.now();
    };
    addEventListener("keydown", listen);
    return () => removeEventListener("keydown", listen);
  }, []);
}

function isWriting(target: EventTarget | null): boolean {
  return target instanceof HTMLElement && target.matches("textarea, input:not([type=checkbox], [type=range], [type=radio])");
}

/** All of them, for whoever asks. */
export function Shortcuts({ onClose }: { onClose: () => void }): JSX.Element {
  const lists: readonly { name: string; rows: readonly (readonly [string, string])[] }[] = [
    { name: words.keys.move, rows: [[words.keys.search, "Ctrl K"], ...sections.map(({ section, keys }) => [words.sections[section], keys] as const), [words.keys.backAndForward, "Alt ← →"]] },
    { name: words.keys.study, rows: [[words.keys.read, markKeys.read], [words.keys.known, markKeys.known]] },
    { name: words.keys.any, rows: [[words.keys.note, "N"], [words.keys.tutor, "T"], [words.keys.undo, "Ctrl Z"], [words.keys.these, "?"]] },
  ];
  return (
    <>
      <header><h2>{words.shortcuts}</h2><Tool icon="close" tip={texts.hand.close} side="left" onClick={onClose} /></header>
      <div className="shortcut-lists">{lists.map(({ name, rows }) => (
        <section key={name}><h3>{name}</h3><dl>{rows.map(([what, keys]) => <div key={what}><dt>{what}</dt><dd><span className="visually-hidden">{keys}</span><Keys>{keys}</Keys></dd></div>)}</dl></section>
      ))}</div>
    </>
  );
}
