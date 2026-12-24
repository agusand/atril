import { addTransitionType, startTransition, useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type RefObject } from "react";

export interface Link { href: string; onClick: (event: MouseEvent<HTMLAnchorElement>) => void }

/** `stay` changes something inside a screen, which keeps its place and its focus. */
export type Direction = "forward" | "back" | "stay";

export interface Navigation {
  path: string;
  /** Attributes of a link inside the application. It is a real link: it can be copied or opened in another tab. */
  linkTo: (path: string, direction?: Direction) => Link;
  /** The same without a link. */
  goTo: (path: string, direction?: Direction) => void;
  /** Puts the right address in place of one that opens nothing. */
  replace: (path: string) => void;
  /** Goes on the title of the screen, which takes the focus when the screen changes. */
  title: RefObject<HTMLHeadingElement | null>;
}

/** Keeps the screen and the address together. */
export function useNavigation(): Navigation {
  const [path, setPath] = useState(() => location.pathname);
  const title = useRef<HTMLHeadingElement>(null);
  const shown = useRef(path);
  const followedLink = useRef(false);
  const stays = useRef(false);

  useEffect(() => {
    const read = (): void => startTransition(() => setPath(location.pathname));
    addEventListener("popstate", read);
    return () => removeEventListener("popstate", read);
  }, []);

  useLayoutEffect(() => {
    if (shown.current === path) return;
    shown.current = path;
    if (stays.current) {
      stays.current = false;
      return;
    }
    // Going back or forward, the browser restores the scroll by itself.
    if (followedLink.current) scrollTo(0, 0);
    followedLink.current = false;
    title.current?.focus({ preventScroll: true });
  }, [path]);

  const goTo: Navigation["goTo"] = (target, direction = "forward") => {
    if (target === path) return;
    history.pushState(null, "", target);
    followedLink.current = direction !== "stay";
    stays.current = direction === "stay";
    startTransition(() => {
      addTransitionType(direction);
      setPath(target);
    });
  };
  const linkTo: Navigation["linkTo"] = (target, direction = "forward") => ({
    href: target,
    onClick: (event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      goTo(target, direction);
    },
  });
  const replace = (target: string): void => {
    history.replaceState(null, "", target);
    setPath(target);
  };

  return { path, linkTo, goTo, replace, title };
}
