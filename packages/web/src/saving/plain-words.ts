import { canDraw } from "../study/formulas.ts";

const FORMULA = /(\$\$?[^$]+\$\$?)/;

/**
 * What a question said, to be read as plain words. The browser has no reader of Markdown nor of TeX, and drawing the formulas of a small
 * note would need one that weighs more than all the rest that it would show. So their signs are changed for letters.
 */
export function plainWords(markdown: string): string {
  return markdown.trim().split(FORMULA).map((piece, i) => (i % 2 === 1 ? inLetters(piece) : prose(piece))).join("");
}

/** The same with its formulas as they are, for whoever draws them. */
export function withoutSigns(markdown: string): string {
  return markdown.trim().split(FORMULA).map((piece, i) => (i % 2 === 1 ? piece : prose(piece))).join("");
}

/** One that is too deep to be drawn is too deep to be read here as well. */
function inLetters(piece: string): string {
  const tex = piece.replaceAll("$", "");
  return canDraw(tex) ? formula(tex) : piece;
}

function prose(text: string): string {
  return text.replace(/^#{1,6} +/gm, "").replace(/^( *)[-*] +/gm, "$1– ").replace(/(?<!\n)\n(?!\n| *– )/g, " ").replace(/!?\[([^\]]{0,500})\]\([^)]{0,500}\)/g, "$1").replace(/`([^`]+)`/g, "$1")
    .replace(/(\*\*|__)(?=\S)(.+?)(?<=\S)\1/g, "$2").replace(/(?<![\w*])([*_])(?=\S)([^*_]+?)(?<=\S)\1(?![\w*])/g, "$2");
}

const signs: Readonly<Record<string, string>> = {
  alpha: "α", beta: "β", gamma: "γ", delta: "δ", epsilon: "ε", varepsilon: "ε", zeta: "ζ", eta: "η", theta: "θ", kappa: "κ", lambda: "λ", mu: "μ", nu: "ν", xi: "ξ", pi: "π",
  rho: "ρ", sigma: "σ", tau: "τ", phi: "φ", varphi: "φ", chi: "χ", psi: "ψ", omega: "ω", Gamma: "Γ", Delta: "Δ", Theta: "Θ", Lambda: "Λ", Xi: "Ξ", Pi: "Π", Sigma: "Σ", Phi: "Φ",
  Psi: "Ψ", Omega: "Ω", int: "∫", oint: "∮", sum: "∑", prod: "∏", partial: "∂", nabla: "∇", infty: "∞", cdot: "·", times: "×", pm: "±", mp: "∓", le: "≤", leq: "≤", ge: "≥", geq: "≥",
  ne: "≠", neq: "≠", approx: "≈", sim: "∼", equiv: "≡", propto: "∝", to: "→", rightarrow: "→", mapsto: "↦", Rightarrow: "⇒", iff: "⇔", in: "∈", notin: "∉", subset: "⊂", cup: "∪",
  cap: "∩", forall: "∀", exists: "∃", hbar: "ℏ", ell: "ℓ", ldots: "…", dots: "…", cdots: "⋯", quad: " ", qquad: " ", left: "", right: "", displaystyle: "", big: "", Big: "",
};
/** What goes on top of a letter. */
const accents: Readonly<Record<string, string>> = { dot: "\u0307", ddot: "\u0308", bar: "\u0304", hat: "\u0302", tilde: "\u0303", vec: "\u20d7" };
const below = new Map(pairs("0123456789+-=()aehijklmnoprstuvx", "₀₁₂₃₄₅₆₇₈₉₊₋₌₍₎ₐₑₕᵢⱼₖₗₘₙₒₚᵣₛₜᵤᵥₓ"));
const above = new Map(pairs("0123456789+-=()abcdefghijklmnoprstuvwxyzT", "⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼⁽⁾ᵃᵇᶜᵈᵉᶠᵍʰⁱʲᵏˡᵐⁿᵒᵖʳˢᵗᵘᵛʷˣʸᶻᵀ"));
/** What goes between two things, with room at both sides. */
const RELATION = /[×±∓≤≥≠≈∼≡∝→↦⇒⇔∈∉⊂∪∩]/;
const halves: Readonly<Record<string, string>> = { "1/2": "½", "1/3": "⅓", "1/4": "¼", "3/4": "¾" };

function pairs(from: string, to: string): [string, string][] {
  const marks = [...to];
  return [...from].map((letter, i) => [letter, marks[i] ?? letter]);
}

function formula(tex: string): string {
  const pieces = tex.match(/\\[a-zA-Z]+\s*|\\.|[^\\]/gs) ?? [];
  let at = 0;
  const next = (): string => {
    while (pieces[at]?.trim() === "") at++;
    const piece = pieces[at++] ?? "";
    if (piece === "{") return until("}");
    if (!piece.startsWith("\\")) return piece;
    const name = piece.slice(1).trim();
    if (name in accents) return next() + (accents[name] ?? "");
    if (/^[dt]?frac$/.test(name)) {
      const text = `${grouped(next())}/${grouped(next())}`;
      return `${halves[text] ?? text} `;
    }
    if (name === "sqrt") return `√${grouped(next())}`;
    const sign = signs[name];
    if (sign !== undefined) return RELATION.test(sign) ? ` ${sign} ` : sign + (/\s$/.test(piece) && /^[=+<>-]/.test(pieces[at] ?? "") ? " " : "");
    if (/^(text|math|operatorname)/.test(name)) return next();
    if (/^[a-zA-Z]/.test(name)) return ` ${name} `;
    return name === "\\" ? "; " : name.replace(/[,;:! ]/, " ");
  };
  const until = (end: string): string => {
    let text = "";
    while (at < pieces.length && pieces[at] !== end) {
      const piece = pieces[at] ?? "";
      if (piece === "_" || piece === "^") {
        at++;
        text += moved(next(), piece);
      } else if (piece.trim() === "" || piece === "&") {
        at++;
        text += " ";
      } else text += next();
    }
    at++;
    return text;
  };
  return until("").replace(/ +/g, " ").replace(/ ([,.;)])/g, "$1").trim().normalize("NFC");
}

/** As an index or an exponent, if each of its letters has one. */
function moved(text: string, mark: "_" | "^"): string {
  const small = [...text.trim()].map((letter) => (mark === "_" ? below : above).get(letter));
  return small.includes(undefined) ? mark + (text.trim().length > 1 ? `(${text.trim()})` : text) : small.join("");
}

/** With parentheses if it is more than one thing. */
function grouped(text: string): string {
  return /^[\p{L}\p{M}\p{N}]+$/u.test(text.trim()) ? text.trim() : `(${text.trim()})`;
}
