// What draws a formula takes time that grows with the cube of its depth, ends the page when it is too deep, and lets a formula define others that
// grow by themselves. No formula that somebody writes to be read is near these limits. One that goes over them stays as it was written.

const LONGEST = 3000;
const DEEPEST = 25;
/** How many formulas of a text are drawn, and how long they are all together. */
const MOST = { formulas: 400, letters: 15_000 } as const;

/** Commands that define others, that write in the console of the browser, or whose text could look like the end of a group. */
const NOT_TO_DRAW = /\\(?:[egx]?def|let|futurelet|global|long|(?:re)?newcommand|providecommand|(?:err)?message|show|verb)(?![a-zA-Z])/;

/** Whether a formula can be drawn without risk. */
export function canDraw(tex: string): boolean {
  return tex.length <= LONGEST && !NOT_TO_DRAW.test(tex) && depthOf(tex) <= DEEPEST;
}

/** What changes the size, the colour, the style or the letters of all that comes after it, so each one goes inside the one before. */
const SWITCH = /^\\(?:tiny|sixptsize|scriptsize|footnotesize|small|normalsize|large|Large|LARGE|huge|Huge|displaystyle|textstyle|scriptstyle|scriptscriptstyle|color|rm|sf|tt|bf|it|cal)$/;
/** A comment, a command, a sign after a bar, and what opens or closes. What is in a comment opens and closes nothing. */
const PIECES = /%[^\n]*|\\[a-zA-Z@]+|\\[^]|[{}[\]&]/g;

/** How many things are one inside another at once: groups, what is between brackets, and switches until their group or their cell ends. */
function depthOf(tex: string): number {
  /** The switches of each open group, and whether it has cells. The first one is the formula. */
  const groups = [{ switches: 0, hasCells: false }];
  let [depth, brackets, deepest] = [0, 0, 0];
  const close = (): void => { depth -= groups.length > 1 ? 1 + (groups.pop()?.switches ?? 0) : 0; };
  for (const [piece] of tex.matchAll(PIECES)) {
    const last = groups.at(-1);
    if (piece === "{" || piece === "\\left" || piece === "\\begin" || piece === "\\bgroup" || piece === "\\begingroup") {
      groups.push({ switches: 0, hasCells: piece === "\\begin" });
      depth += 1;
    } else if (piece === "}" || piece === "\\right" || piece === "\\end" || piece === "\\egroup" || piece === "\\endgroup") close();
    else if (piece === "[") brackets += 1;
    else if (piece === "]") brackets = Math.max(0, brackets - 1);
    else if (last !== undefined && SWITCH.test(piece)) {
      last.switches += 1;
      depth += 1;
    } else if (last?.hasCells === true && (piece === "&" || piece === "\\\\" || piece === "\\cr")) {
      depth -= last.switches;
      last.switches = 0;
    }
    deepest = Math.max(deepest, depth + brackets);
  }
  return deepest;
}

/** The formulas of one text, asked in order: whether to draw each one, until there are too many. */
export function drawing(): (tex: string) => boolean {
  let [formulas, letters] = [0, 0];
  return (tex) => {
    if (!canDraw(tex) || formulas >= MOST.formulas || letters + tex.length > MOST.letters) return false;
    formulas += 1;
    letters += tex.length;
    return true;
  };
}
