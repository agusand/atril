import { useEffect, useState } from "react";

/** Time of the motion, in real seconds, from the moment the person asks to see it. Null when nothing moves. */
export function usePlayback(duration: number): { time: number | null; play: () => void; stop: () => void } {
  const [run, setRun] = useState(0);
  const [time, setTime] = useState<number | null>(null);
  useEffect(() => {
    if (run === 0) return undefined;
    let start: number | null = null;
    let frame = requestAnimationFrame(function tick(now) {
      start ??= now;
      const elapsed = (now - start) / 1000;
      // It rests for a moment at the end before going away.
      setTime(elapsed > duration + 0.6 ? null : Math.min(elapsed, duration));
      if (elapsed <= duration + 0.6) frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [run, duration]);
  return { time, play: () => setRun((count) => count + 1), stop: () => { setRun(0); setTime(null); } };
}
