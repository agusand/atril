/** Something that can be found: a reading, a problem, a book, or something to do. */
export interface Entry {
  group: string;
  text: string;
  detail: string;
  /** Words that find it and are not shown, such as each chapter of "capítulos 1 a 8". */
  also?: string;
  /** Something to do and not to look at. Its detail does not count: looking for a chapter goes to it, and does not mark it. */
  isAction?: boolean;
}

const MOST_IN_A_GROUP = 6;

const plain = (text: string): string => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** What has all the words. What begins with them goes first, then what has them whole. Each group is together, the best one first. */
export function search<Each extends Entry>(entries: readonly Each[], words: string): Each[] {
  const asked = plain(words).split(/\s+/).filter((word) => word !== "");
  if (asked.length === 0) return [];
  const found = entries.flatMap((entry) => {
    const text = plain(entry.isAction === true ? entry.text : `${entry.text} ${entry.detail} ${entry.also ?? ""}`);
    if (!asked.every((word) => text.includes(word))) return [];
    const whole = text.split(/[^\p{L}\p{N}.]+/u);
    return [{ entry, points: (text.startsWith(asked.join(" ")) ? 2 : 0) + asked.filter((word) => whole.includes(word)).length }];
  }).sort((a, b) => b.points - a.points);
  return [...Map.groupBy(found, ({ entry }) => entry.group).values()].flatMap((group) => group.slice(0, MOST_IN_A_GROUP).map(({ entry }) => entry));
}
