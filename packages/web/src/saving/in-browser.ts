import type { Program } from "../study/study-session.ts";
import { browserVault } from "./browser-vault.ts";
import { Keeper } from "./keeper.ts";
import { serviceAt } from "./service.ts";
import { PREFIX, Shelf, type Paper } from "./shelf.ts";

const LOCK = `${PREFIX}sending`;

/** Reading `localStorage` is already an error in a browser that does not let the page keep anything, so it is read each time. */
const paper: Paper = {
  get: (key) => localStorage.getItem(key),
  set: (key, value) => localStorage.setItem(key, value),
  remove: (key) => localStorage.removeItem(key),
  keys: () => Object.keys(localStorage),
};

/** Keeps the study of this page, and pays attention to the other tabs, to the connection and to whether the page is seen. */
export function keepInBrowser(programs: readonly Program[], contentFingerprint: string | null): Keeper {
  const keeper = new Keeper({
    programs, contentFingerprint, shelf: new Shelf(paper, "indexedDB" in globalThis ? browserVault() : null), service: serviceAt((path, init) => fetch(path, init)), exclusive,
  });
  const wake = (): void => {
    if (document.visibilityState !== "visible") return;
    void keeper.wake();
    void keeper.lookAtCopies();
  };
  addEventListener("storage", ({ key }) => { if (key === null || key.startsWith(PREFIX)) keeper.sync(); });
  addEventListener("online", wake);
  document.addEventListener("visibilitychange", () => (document.visibilityState === "visible" ? wake() : keeper.leave()));
  addEventListener("pagehide", () => keeper.leave());
  // The question of the browser, only when closing would lose something for sure.
  addEventListener("beforeunload", (event) => {
    if (keeper.view.isShelfFull && (keeper.view.saving === "attention" || !navigator.onLine)) event.preventDefault();
  });
  void keeper.open();
  return keeper;
}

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
