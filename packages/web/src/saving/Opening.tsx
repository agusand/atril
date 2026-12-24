import { useEffect, useState, type JSX } from "react";
import { texts } from "../texts.ts";
import type { View } from "./view.ts";

const words = texts.saving;
const PATIENCE_MS = 500;

/** While what is recorded arrives. It never shows an empty study, which would look like a loss. */
export function Opening({ view: { phase, waiting } }: { view: View }): JSX.Element {
  const [isLong, setLong] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setLong(true), PATIENCE_MS);
    return () => clearTimeout(timer);
  }, []);
  const isLost = phase === "lost";
  return (
    <main className="stage"><article className="sheet waiting" aria-busy={!isLost}>
      {isLost ? <><h1>{words.lost}</h1><p className="lead">{words.lostWhat} {waiting.length > 0 && words.lostButHere}</p></> : isLong && <p className="lead quiet">{words.opening}</p>}
    </article></main>
  );
}
