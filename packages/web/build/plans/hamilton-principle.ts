import type { SessionPlan } from "../build-session.ts";

/**
 * What the content format cannot say yet about this activity. It holds places and quotations, never new text: every
 * quoted word is looked up in the content, and the build stops when it is not there.
 *
 * Pages: 2.1 is 34–36 and 2.3 is 44–45, from the locators of the prerequisites; 2.2 is what lies between, and the
 * three together are 34–45, from the locator of the resource.
 */
export const hamiltonPrinciple: SessionPlan = {
  activity: "variational.hamilton-principle",
  spokenMinutes: 2,
  recallHelp: [
    { concept: "holonomic-constraint", part: "ch01-s3" },
    { concept: "dalembert-principle", part: "ch01-s4" },
    { concept: "euler-lagrange-equation", part: "ch01-s4" },
  ],
  sections: { "ch02-s1": { from: 34, to: 36 }, "ch02-s2": { from: 36, to: 44 }, "ch02-s3": { from: 44, to: 45 } },
  carried: [
    { question: 2, from: 34, to: 35 },
    { question: "prediction", from: 36, to: 43 },
    { question: 1, from: 44, to: 44 },
    { question: 3, from: 45, to: 45 },
  ],
  attention: [
    { from: 34, to: 35 },
    { from: 41, to: 42 },
    { from: 45, to: 45 },
    {
      errata: [
        { page: 36, words: ["**Erratas, según tu impresión.**", "*Todas:* (2.3), en la pág. 36, supone que $x$ avanza siempre en el mismo sentido."] },
        { page: 40, words: ["**Erratas, según tu impresión.** *De la 1 a la 5:*", "en la pág. 40 hay que intercambiar $x$ e $y$ en la superficie mínima"] },
        { page: 43, words: ["**Erratas, según tu impresión.** *De la 1 a la 5:*", "en la 43 la cicloide cerca del origen es $(y/a)^3 = \\tfrac92\\,(x/a)^2$."] },
      ],
    },
  ],
  skippable: [{ from: 36, to: 38 }],
  stops: [36, 45],
};
