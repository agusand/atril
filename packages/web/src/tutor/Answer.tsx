import { lazy, Suspense, type JSX } from "react";
import { plainWords } from "../saving/plain-words.ts";
import { Safe } from "../shell/Safe.tsx";
import { Button } from "../shell/Tool.tsx";
import { texts } from "../texts.ts";
import type { Keeping } from "./DrawnAnswer.tsx";
import { noteFrom } from "./note-from.ts";

interface Props { text: string; isArriving?: boolean; keeping?: Keeping | undefined }

/** Without what tells its parts, the whole answer is what can be kept. `isAsItCame` leaves it with its signs, for one that cannot be drawn. */
function InLetters({ text, keeping, isAsItCame = false }: Props & { isAsItCame?: boolean }): JSX.Element {
  return (
    <>
      <p className="my-words">{isAsItCame ? text : plainWords(text)}</p>
      {keeping !== undefined && (
        <p className="actions">
          <Button onClick={() => keeping.onKeep(noteFrom([text]))}>{texts.tutor.chooseThis}</Button>
          <Button kind="quiet" onClick={keeping.onCancel}>{texts.tutor.cancel}</Button>
        </p>
      )}
    </>
  );
}

/** What reads Markdown and draws formulas weighs, so it is loaded with the first answer. If it does not arrive, there are the words. */
const DrawnAnswer = lazy(() => import("./DrawnAnswer.tsx").catch(() => ({ default: InLetters })));

/** What the tutor said. */
export function Answer(props: Props): JSX.Element {
  return <div className="said"><Safe of={props.text} otherwise={<InLetters {...props} isAsItCame />}><Suspense fallback={<InLetters text={props.text} />}><DrawnAnswer {...props} /></Suspense></Safe></div>;
}
