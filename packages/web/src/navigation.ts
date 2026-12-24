import { startTransition, useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type RefObject } from "react";

export interface Link { href: string; onClick: (event: MouseEvent<HTMLAnchorElement>) => void }

export interface Navigation {
  path: string;
  /** Attributes of a link inside the application. It is a real link: it can be copied or opened in another tab. */
  linkTo: (path: string) => Link;
  /** The same without a link. */
  goTo: (path: string) => void;
  /** Puts the right address in place of one that opens nothing. */
  replace: (path: string) => void;
  /** Goes on the title of the screen, which takes the focus when the screen changes. */
  title: RefObject<HTMLHeadingElement | null>;
  /** Whether there is somewhere to go back or forward to, inside the application. */
  hasBack: boolean;
  hasForward: boolean;
  /** Whether one came to this address by going back. It is where it was left, so nothing in it slides to be seen. */
  isBack: boolean;
}

/** The part of the window that slides. The bar and the header stay. */
export const PAGE = "page";
const page = (): HTMLElement | null => document.getElementById(PAGE);
/** To the beginning of what is on the screen. */
export const toTop = (): void => page()?.scrollTo(0, 0);

/** The place of an address among those that were visited, which the browser keeps with it. */
const placeIn = (state: unknown): number => (typeof state === "object" && state !== null && "place" in state && typeof state.place === "number" ? state.place : 0);

/** Keeps the screen and the address together. Going back, a page is where it was left. */
export function useNavigation(): Navigation {
  const [{ path, place, last, isBack }, setShown] = useState(() => ({ path: location.pathname, place: placeIn(history.state), last: placeIn(history.state), isBack: false }));
  const title = useRef<HTMLHeadingElement>(null);
  const shown = useRef({ path, place });
  /** How far down each visited address was. */
  const heights = useRef(new Map<number, number>());

  useEffect(() => {
    const read = (): void => startTransition(() => setShown((before) => ({ ...before, path: location.pathname, place: placeIn(history.state), isBack: placeIn(history.state) < before.place })));
    const slide = ({ target }: Event): void => { if (target instanceof HTMLElement && target.id === PAGE) heights.current.set(shown.current.place, target.scrollTop); };
    addEventListener("popstate", read);
    document.addEventListener("scroll", slide, { capture: true, passive: true });
    return () => {
      removeEventListener("popstate", read);
      document.removeEventListener("scroll", slide, { capture: true });
    };
  }, []);

  useLayoutEffect(() => {
    if (shown.current.path === path && shown.current.place === place) return;
    const isEarlier = place < shown.current.place;
    const isSame = shown.current.place === place;
    shown.current = { path, place };
    if (isSame) return;
    page()?.scrollTo(0, isEarlier ? heights.current.get(place) ?? 0 : 0);
    title.current?.focus({ preventScroll: true });
  }, [path, place]);

  const goTo: Navigation["goTo"] = (target) => {
    if (target === path) return;
    history.pushState({ place: place + 1 }, "", target);
    startTransition(() => setShown({ path: target, place: place + 1, last: place + 1, isBack: false }));
  };
  const linkTo: Navigation["linkTo"] = (target) => ({
    href: target,
    onClick: (event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      goTo(target);
    },
  });
  const replace = (target: string): void => {
    history.replaceState({ place }, "", target);
    setShown((before) => ({ ...before, path: target }));
  };

  return { path, linkTo, goTo, replace, title, hasBack: place > 0, hasForward: place < last, isBack };
}
