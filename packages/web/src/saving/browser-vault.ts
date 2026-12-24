import { stampOf, type Vault } from "./shelf.ts";

const [NAME, STORE] = ["atril", "kept"];

/**
 * IndexedDB with `durability: "strict"`: a write ends when the disk has it, and not when the browser finds a moment. The
 * database is opened again if the browser closed it, for example because somebody deleted the data of the page.
 */
export function browserVault(): Vault {
  let opening: Promise<IDBDatabase> | null = null;
  const database = (): Promise<IDBDatabase> => {
    opening ??= open().then((opened) => {
      const forget = (): void => { opening = null; };
      opened.onclose = forget;
      opened.onversionchange = () => { opened.close(); forget(); };
      return opened;
    });
    opening.catch(() => { opening = null; });
    return opening;
  };
  return {
    read: async () => {
      const store = (await database()).transaction(STORE).objectStore(STORE);
      const [keys, values] = await Promise.all([answerOf(store.getAllKeys()), answerOf(store.getAll())]);
      return new Map(keys.flatMap((key, i): [string, string][] => {
        const value: unknown = values[i];
        return typeof key === "string" && typeof value === "string" ? [[key, value]] : [];
      }));
    },
    write: async (batch) => {
      const transaction = (await database()).transaction(STORE, "readwrite", { durability: "strict" });
      const store = transaction.objectStore(STORE);
      for (const [key, raw] of batch) {
        if (raw === null) {
          store.delete(key);
          continue;
        }
        const old = store.get(key);
        // Two tabs can write the same: the newest one stays, whichever arrives last.
        old.onsuccess = () => { if (typeof old.result !== "string" || stampOf(old.result) < stampOf(raw)) store.put(raw, key); };
      }
      await new Promise<void>((resolve, reject) => {
        transaction.oncomplete = () => resolve();
        transaction.onabort = () => reject(transaction.error ?? new Error("The browser did not keep it."));
      });
    },
  };
}

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(NAME, 1);
    request.onupgradeneeded = () => { request.result.createObjectStore(STORE); };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("The browser does not let this page keep anything."));
  });
}

function answerOf<Value>(request: IDBRequest<Value>): Promise<Value> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("The browser did not answer."));
  });
}
