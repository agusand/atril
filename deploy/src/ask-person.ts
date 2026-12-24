import { createInterface } from "node:readline/promises";

/** What the person writes. Empty when nobody can answer. */
export async function askPerson(question: string): Promise<string> {
  const input = createInterface({ input: process.stdin, output: process.stdout });
  const closed = new Promise<string>((resolve) => { input.once("close", () => resolve("")); });
  try {
    return await Promise.race([input.question(question), closed]);
  } finally {
    input.close();
  }
}

/** Anything that is not a clear yes is a no. */
export async function isConfirmed(): Promise<boolean> {
  return /^\s*s[ií]\s*$/i.test(await askPerson("Escribí sí para hacerlo, o cualquier otra cosa para dejar todo como está: "));
}
