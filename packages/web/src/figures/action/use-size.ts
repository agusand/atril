import { useLayoutEffect, useRef, useState, type RefObject } from "react";

/** Size of an element in pixels, so that a drawing keeps its strokes and its letters at any width. */
export function useSize<Target extends Element>(): [RefObject<Target | null>, { width: number; height: number }] {
  const ref = useRef<Target>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  useLayoutEffect(() => {
    const element = ref.current;
    if (element === null) return undefined;
    const observer = new ResizeObserver(() => {
      const { width, height } = element.getBoundingClientRect();
      setSize({ width, height });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return [ref, size];
}
