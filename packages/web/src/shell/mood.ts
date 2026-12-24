import { useLayoutEffect, useState } from "react";
import { useMedia } from "./use-media.ts";

export type Mood = "day" | "night";

/** The mood of the room: the one of the device until the person chooses. */
export function useMood(): [Mood, () => void] {
  const fromDevice: Mood = useMedia("(prefers-color-scheme: dark)") ? "night" : "day";
  const [chosen, setChosen] = useState<Mood | null>(null);
  const mood = chosen ?? fromDevice;
  // Before painting, or the first frame would have no colours.
  useLayoutEffect(() => { document.documentElement.dataset["mood"] = mood; }, [mood]);
  return [mood, () => setChosen(mood === "day" ? "night" : "day")];
}
