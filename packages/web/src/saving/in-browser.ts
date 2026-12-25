import type { Program } from "../study/study-session.ts";
import { TUTOR } from "../tutor/kept.ts";
import { Talk } from "../tutor/talk.ts";
import type { Claim, TabMemory } from "../tutor/tab-draft.ts";
import { tutorAt } from "../tutor/tutor-service.ts";
import { browserVault } from "./browser-vault.ts";
import { DeskMemory } from "./desk-memory.ts";
import { Keeper } from "./keeper.ts";
import { serviceAt, type Ask } from "./service.ts";
import { PREFIX, Shelf, type Paper } from "./shelf.ts";

const LOCK = `${PREFIX}sending`;

/** Reading `localStorage` is already an error in a browser that does not let the page keep anything, so it is read each time. */
const paper: Paper = {
  get: (key) => localStorage.getItem(key),
  set: (key, value) => localStorage.setItem(key, value),
  remove: (key) => localStorage.removeItem(key),
  keys: () => Object.keys(localStorage),
};

/** What this page has of the study: what keeps it, and the conversation with the tutor. */
export interface InBrowser { keeper: Keeper; talk: Talk }

/** Keeps the study of this page, and pays attention to the other tabs, to the connection and to whether the page is seen. */
export function openInBrowser(programs: readonly Program[], contentFingerprint: string | null): InBrowser {
  const shelf = new Shelf(paper, "indexedDB" in globalThis ? browserVault() : null);
  const ask: Ask = (path, init) => fetch(path, init);
  const keeper = new Keeper({ programs, contentFingerprint, shelf, service: serviceAt(ask), exclusive });
  const desk = new DeskMemory(shelf, programs);
  const talk = new Talk({ service: tutorAt(ask), shelf, stamp: () => ({ deviceId: desk.deviceId(), contentFingerprint }), handOver: () => keeper.handOver(), claim, tab });
  const wake = (): void => {
    if (document.visibilityState !== "visible") return;
    void keeper.wake();
    talk.wake();
    void keeper.lookAtCopies();
  };
  addEventListener("storage", ({ key }) => { if (key === null || (key.startsWith(PREFIX) && !key.startsWith(TUTOR))) keeper.sync(); });
  addEventListener("online", wake);
  document.addEventListener("visibilitychange", () => (document.visibilityState === "visible" ? wake() : keeper.leave()));
  addEventListener("pagehide", () => keeper.leave());
  // The question of the browser, only when closing would lose something for sure.
  addEventListener("beforeunload", (event) => {
    if (keeper.view.isShelfFull && (keeper.view.saving === "attention" || !navigator.onLine)) event.preventDefault();
  });
  void keeper.open();
  return { keeper, talk };
}

/** What this tab has until it goes away. A browser that does not give locks lets each tab go by itself. */
const claim: Claim = async (name, patienceMs = 0) => {
  const held = Promise.withResolvers<(() => void) | null>();
  try {
    const waiting = patienceMs === 0 ? { ifAvailable: true } : { signal: AbortSignal.timeout(patienceMs) };
    navigator.locks.request(name, waiting, (lock) => {
      if (lock === null) return held.resolve(null);
      return new Promise<void>((resolve) => held.resolve(() => resolve()));
    }).catch((error: unknown) => held.resolve(isTimeout(error) ? null : () => {}));
  } catch {
    held.resolve(() => {});
  }
  return held.promise;
};
const isTimeout = (error: unknown): boolean => error instanceof DOMException && (error.name === "TimeoutError" || error.name === "AbortError");

const TAB = `${PREFIX}tab`;
const tab: TabMemory = {
  get: () => {
    try {
      return sessionStorage.getItem(TAB);
    } catch {
      return null;
    }
  },
  set: (id) => {
    try {
      sessionStorage.setItem(TAB, id);
    } catch {
      // Then the draft is of whichever tab comes next.
    }
  },
};

/** One tab at a time. A browser that keeps nothing does not give turns either, and then each tab goes by itself. */
async function exclusive(work: () => Promise<void>): Promise<void> {
  let hasBegun = false;
  try {
    await navigator.locks.request(LOCK, () => {
      hasBegun = true;
      return work();
    });
  } catch (error) {
    if (hasBegun) throw error;
    await work();
  }
}
