const TRIES = 5;

/**
 * Some content, and the fingerprint of exactly the files that it came from. The study keeps for ever what each question said under that
 * fingerprint, so it is asked before and after reading them: if something changed in between, it is all read again. Null when they do not
 * stop changing.
 */
export async function readContent<Content>({ fingerprint, load }: { fingerprint: () => Promise<string>; load: () => Promise<Content> }): Promise<{ content: Content; contentFingerprint: string | null }> {
  for (let tries = 1; ; tries++) {
    const before = await fingerprint();
    const content = await load();
    const isSame = (await fingerprint()) === before;
    if (isSame || tries === TRIES) return { content, contentFingerprint: isSame ? before : null };
  }
}
