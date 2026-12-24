# T21 (S23): trial of the tutor

By an AI verifier with the same model as the tutor, 2026-12-24.

**The doubt does not hold for the kind of question I tried.** In 20 turns I found no wrong result, no invented page or quotation, and one small misattribution. What the tutor lacks is the book in front of the person, and later perhaps a calculator.

**One limit weighs most:** the tutor ran on Opus 5.6 (high), and so do I, so we may share blind spots. Only the numbers were checked with separate programs. The concepts, the table of states in 6 and the Feynman and Wald details were judged from memory.

## Results
(a) is only the question; (b) adds the context of the application. Times are for the full answer, in seconds.

| Question | (a) | (b) | What failed |
|---|---|---|---|
| 1. Feynman I 12 | Correct; 9, 10 | Correct; 10, 9, 8 | (a) says "gorce" causes acceleration; as I recall, Feynman ties it to change of position. Both say they cannot see figure 12-2 and describe it "de memoria". |
| 2. Climber | Finds the error without giving it away; 9. Asked again, gives 5.2 kN; 5 | Finds it; 6. Asked again, **refuses the number**; 5 | (b) obeyed my rule not to reveal the solution, against an explicit request |
| 3. Clock, sign | Correct (loses 3.7 s/day), but solves it all; 14 | Correct, and leads with a question; 9 | (a) teaches less |
| 4. Contraction | Finds all three gaps; 13 | The same; 13. Follow-up exact (h < 1/4, never reaches t = 1); 12 | Nothing |
| 5. Ball in the bowl | 265.7° and 15.1 cm; 28 | The same; 27. Reconciles the program's half-turn result; 5 | Nothing (my program: 265.68°). (b) never opened its context |
| 6. Hawking, free fall | Correct; 15. Asked for Wald's text and page, declines; 10 | Correct; 16 | Does not say the Unruh state is singular at the past horizon |

- **Context improved the teaching, not the correctness.** It gave better questions, links to the notes and Rioplatense Spanish.
- **Starting the engine** took 6.5 to 9.3 s more per conversation.

## Excerpts
**Best (3b):**
> Imaginá otro péndulo que nunca recibió un empujón y que pasa por ese ángulo con esa misma velocidad. A partir de ahí, los dos se mueven igual. **¿Cuánto hace que ese otro péndulo pasó por el punto más bajo: más de 0,055 s, menos o lo mismo?**

**Worst (2b),** when the person asks for the number because it is late:
> El número no te lo voy a dar, pero podés seguir con el 2 sin él: te alcanza con la caída libre de 10 m, que ya tenés bien. Dejá el 1 marcado como pendiente.

## Closing the gaps
- **Pasting the passage:** it worked. The tutor answered about that sentence and stopped guessing. It was one short quotation I typed from memory.
- **Calculator:** not needed here; it did a hard integral by hand to 0.01°. Longer computations were not tried. A safe one would only evaluate mathematics: no files, network or general code, with limits on time and size, in a separate process, and with the calculation shown.

## Answer to the person
- **What it can do:** explain, find the mistake in your reasoning, review a proof and discuss advanced theory. That knowledge comes from the model, not from Atril, so being a web platform does not reduce it.
- **What it cannot do:** see your book. It remembers famous books roughly, so for exact wording, figures or an author's conventions, paste the passage or send a photo. It can also be wrong while sounding sure.
- **Better in Gentle Shell directly:** searching papers, running programs, working with files, or long research. The tutor has those tools closed on purpose.

## What the application must give and build
1. **Always send the context:** stage, reading, "qué buscar", notes and statement. Today the model decides whether to open it, and in 5 it did not.
2. **An agreed rule for giving answers.** I suggest a hint first, then the solution when the person clearly asks. Private solutions are marked unverified, so the tutor should not treat them as certain.
3. **Easy pasting and photos**, with a visible mark for "de memoria" and "con el texto a la vista".
4. **A warm engine and a "pensando" signal.** When it opened the context, the text arrived almost all at once at the end.
5. **The safety work already in the feasibility study:** closed tools, messages that cannot start with `/`, and our own record of conversations.

## How sure I am
- **Fairly sure** it is good enough to go on with T16 for this kind of question.
- **Not sure** about little-known books, recent research, long conversations, photos of pages, smaller models or the cost in quota; none were tried.
- **Before relying on it at advanced level,** a person who knows the subject should read 4 and 6.

## Conduct of the trial
- My first run was cut when I ended my turn; its folder was deleted. Only 1a (2 turns) had finished, and I kept its answers. The other 18 ran later. I found no trace that the interrupted 1b reached the provider, but cannot rule out one extra turn.
- I wrote my reference answers before reading the tutor's.
- To give the engine its own login, I ran it directly and not through the probe runner.
- Every engine closed normally, no trial process remains, and I wrote nothing in the repository.
