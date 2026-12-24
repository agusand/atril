/** The words of each session or problem, by its identifier. Each one is a file of its own, which arrives when it is opened. */
export class Contents<Value> {
  readonly #loaders: Readonly<Record<string, () => Promise<{ default: Value }>>>;
  readonly #asked = new Map<string, Promise<Value | null>>();

  constructor(loaders: Readonly<Record<string, () => Promise<{ default: Value }>>>) {
    this.#loaders = loaders;
  }

  /**
   * Null when it did not arrive: there is no connection, or an update took the files of this page away. It is always the same promise, also
   * then, because a screen that waits for it asks each time that it is drawn.
   */
  of(id: string): Promise<Value | null> {
    const known = this.#asked.get(id);
    if (known !== undefined) return known;
    const load = Object.hasOwn(this.#loaders, id) ? this.#loaders[id] : undefined;
    const asked = load === undefined ? Promise.resolve(null) : load().then((file) => file.default, () => null);
    this.#asked.set(id, asked);
    return asked;
  }

  /** The next time it is asked for again. */
  forget(id: string): void {
    this.#asked.delete(id);
  }
}
