import { addTransitionType, startTransition, useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type RefObject } from "react";
import { actAt, actPath, acts, type Act } from "./study/session-state.ts";

export interface Navigation {
  act: Act;
  /** Attributes of a link to an act. It is a real link: it can be copied or opened in another tab. */
  linkTo: (act: Act) => { href: string; onClick: (event: MouseEvent<HTMLAnchorElement>) => void };
  /** Goes on the title of the act, which takes the focus when the act changes. */
  title: RefObject<HTMLHeadingElement | null>;
}

/** Keeps the act and the address together. */
export function useNavigation(activity: string): Navigation {
  const [act, setAct] = useState<Act>(() => actAt(activity, location.pathname) ?? acts[0]);
  const title = useRef<HTMLHeadingElement>(null);
  const shown = useRef(act);
  const followedLink = useRef(false);

  useEffect(() => {
    const read = (): void => {
      const found = actAt(activity, location.pathname);
      if (found === null) history.replaceState(null, "", actPath(activity, acts[0]));
      startTransition(() => setAct(found ?? acts[0]));
    };
    read();
    addEventListener("popstate", read);
    return () => removeEventListener("popstate", read);
  }, [activity]);

  useLayoutEffect(() => {
    if (shown.current === act) return;
    shown.current = act;
    // Going back or forward, the browser restores the scroll by itself.
    if (followedLink.current) scrollTo(0, 0);
    followedLink.current = false;
    title.current?.focus({ preventScroll: true });
  }, [act]);

  const linkTo: Navigation["linkTo"] = (target) => ({
    href: actPath(activity, target),
    onClick: (event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (target === act) return;
      history.pushState(null, "", actPath(activity, target));
      followedLink.current = true;
      startTransition(() => {
        addTransitionType(acts.indexOf(target) > acts.indexOf(act) ? "forward" : "back");
        setAct(target);
      });
    },
  });

  return { act, linkTo, title };
}
