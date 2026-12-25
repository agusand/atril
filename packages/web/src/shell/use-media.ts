import { useCallback, useSyncExternalStore } from "react";

/** Where the bar becomes tabs and the tutor a sheet over everything, as in the styles. */
export const PHONE = "(max-width: 767px)";

/** Whether a media query holds, kept up to date. */
export function useMedia(query: string): boolean {
  const subscribe = useCallback((notify: () => void) => {
    const list = matchMedia(query);
    list.addEventListener("change", notify);
    return () => list.removeEventListener("change", notify);
  }, [query]);
  return useSyncExternalStore(subscribe, () => matchMedia(query).matches);
}
