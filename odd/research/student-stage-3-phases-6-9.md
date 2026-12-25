# Stage 3 tried by a reader: phases 6 to 9 (free way)

**All four closings can be done with what the plan teaches. Phases 7 and 9 need a change first; 6 and 8 need only small ones.** I fixed my answers before opening the solutions, and every main result agrees. I needed no hint, but I am an AI: see "Where I probably knew too much".

| Phase | Verdict | Main change |
|---|---|---|
| 6 The particle | Can be done | None in the problem |
| 7 The mute cable | Can be done with this change | Reading 39 takes the potential away, and the problem then uses a voltage without defining it |
| 8 The frog | Can be done | Point to 8.02 example 9.2 (b). Two warnings about Tong |
| 9 The telegram | Can be done with this change | The attenuation numbers are for an endless cable, not this one. The extra problem has no statement |

## What must change, by importance

### 1. Phase 9, solution, point 4: "Con una frecuencia ν, al llegar a 𝓛 el factor es…"
The values 0.18, 0.0045 and 4×10⁻⁸ are for the voltage in a cable that goes on for ever. This cable ends in the sea, and the galvanometer sees the current.

I computed that current for an oscillating voltage at Ireland, relative to a steady one. A student who puts both ends in gets the third column and would think it is wrong.

| Frequency | Solution | With the end grounded |
|---|---|---|
| 0.1 Hz | 0.18 | 0.85 |
| 1 Hz | 0.0045 | 0.068 |
| 10 Hz | 4×10⁻⁸ | 1.8×10⁻⁶ |

The conclusion holds. Add after the three numbers:

> Eso es el voltaje en un cable que sigue de largo. Acá la punta está a tierra y se mide la corriente. Comparada con la que deja una batería constante, queda en $0{,}85$ a 0,1 Hz, $0{,}07$ a 1 Hz y $2\times10^{-6}$ a 10 Hz. Se apaga menos, porque la pendiente se duplica en la punta y además crece con la frecuencia. La conclusión es la misma.

In «Para juzgar tu respuesta», add:

> Si en frecuencias tuviste en cuenta la punta de Terranova, te dieron números mayores que los del cable sin fin: están bien. Si usaste una sola imagen allá, la corriente pasa de la mitad durante 4,2 s, no 3,9: también está bien.

### 2. Phase 7: what "voltaje" means here
8.02 10.3, in reading 39, shows that the electric field has no potential where the magnetic field changes. The point of that reading asks for exactly this. The problem then asks for "el voltaje" in a cable where the magnetic field is changing. No reading solves that, and I used the answer without saying it. Add to the statement, after "La pantalla muestra el voltaje entre el alambre y la malla.":

> En cada lugar del cable, el voltaje es la integral del campo eléctrico desde el alambre hasta la malla, siguiendo un radio. Hay que decir el camino: la lectura 39 mostró que, si el campo magnético cambia, el resultado depende de él.

It also makes the rectangle of 8.02 13.4 usable, without giving the equation.

### 3. Phase 9, «Si querés uno más»: the statement is in another book
The MIT 18.303 problem says only "Do problem 10.4.3 in Haberman". The student has to open the solution to learn the question. That solution also defines the transform the other way round from Skinner. I took the text below from the solution:

> El enunciado manda a un libro que no hace falta. Es éste: en una barra sin fin, $u_t=k\,u_{xx}+c\,u_x$, con $u(x,0)=f(x)$. (a) Encontrá $u$ con la transformada de Fourier. (b) Dibujala en varios tiempos si $f$ es una delta. La solución usa $e^{+i\omega x}$ y pone el $1/2\pi$ en la transformada; Skinner usa $e^{-ikx}$ y lo pone en la vuelta.

### 4. Phase 8: the sign of the force, and a trap with the ½
- **The sign.** Reading 46 says that "de ese signo depende todo el problema". But 8.4.1 only treats a dipole that is attracted, and 9.6 says nothing about forces. 8.02 example 9.2 (b), in reading 33, solves a dipole on the axis of a ring in both directions, which is our magnet. The plan never mentions it. Add to «Lectura 46»:

> Volvé al ejemplo 9.2 (b) de 8.02: un dipolo en el eje de un anillo, apuntando para un lado y para el otro. Después preguntate cuál de los dos es cada material.

- **The ½.** The statement gives an energy with ½, and Tong (3.28) a force without it. Whoever puts m = χVB/μ₀ inside the gradient gets twice the force. Add to «Lectura 47»:

> En (3.28) el gradiente deriva sólo a $\mathbf B$. El momento $\mathbf m$ queda quieto, también cuando lo pone el propio campo.

- **Tong 7.2 against 8.02 8.1.** Tong says that B goes "from the south pole to the north"; 8.02 says that the lines leave the north pole. Tong 7.2.1 also writes "anisotropic" where he means that M changes from place to place. Add to the «Ojo» of the phase:

> **En Tong 7.2,** que $\mathbf B$ va del polo sur al norte vale adentro del imán. Afuera va del norte al sur, como dice 8.02. En 7.2.1, donde dice «anisotropic» quiere decir que la imantación cambia de un lugar a otro.

- **Our own reference.** We say that (8-5) in 8.02 is (9.6.10). The text speaks of the permeability, which is **(9.6.11)**.
- **«Por qué va después de la inducción».** The readings only say that the field "induces" the moments. Add:

> Las lecturas principales lo dicen, pero no hacen la cuenta.

### 5. Letters and signs that change between texts
«Las mismas cosas, con otras letras» lacks two that matter here:

> El momento de un dipolo magnético es $\mu$ en 8.02 y $\mathbf m$ en Tong y en los problemas. No es la permeabilidad, que también se escribe $\mu$. Una onda que va hacia la derecha es $e^{i(kx-\omega t)}$ en Tong y $e^{i\omega(t-x/c)}$ en Skinner: la parte real es la misma.

### 6. The table of slips in Skinner
I checked the rows that fall in the required sections, and they are right except for one page number. The delay is on **page 59**, not 60 (sheet 64 of the PDF). Two slips are missing, both in pages that the plan asks for:

| Dónde | Dice | Va |
|---|---|---|
| (7.30), segundo renglón | $C(\xi)(1-x)$ | $C(\xi)(x-L)$ |
| (8.1) | $\dfrac1{2L}\sum$ | $\sum$ sola: el factor ya está en (8.2) |

The first is in the example of the string with a weight, which is the point of reading 54.

### 7. Two rows
- **Row 39** can be skipped by whoever knows the direction of a current. But the cable uses 10.3, and so does a point of the phase:

> Sí, si podés decir para qué lado circula la corriente cuando acercás un imán a un anillo. La 10.3, no.

- **Row 57.** Skinner 10.3.2 and 10.3.3 are about three hard pages that no closing uses. They support the formula, not the images:

> No. Es el cierre de la fase 2. En 10.3.2 alcanza con entender qué dice (10.54).

## What each closing used, and who teaches it

| Closing | What I used | Where |
|---|---|---|
| 6 | Turning radius; force does no work | 8.02 8.5 and 8.2 |
| 6 | A of a dipole; the Lagrangian | Tong (3.19) and (5.35) |
| 6 | Cyclic angle; allowed region | Stage 2 |
| 6 | The barrier away from the equator | Nobody: hint 4 |
| 7 | Coaxial capacity with insulator | 8.02 example 5.2 and 5.5 |
| 7 | Two thin rectangles, then the wave | 8.02 13.4 |
| 7 | Conditions at a junction | Skinner (5.42), (5.43); 8.02 7.4 for the leak |
| 7 | Opposite sign of the current that returns | Follows from the first equation; hint 3 |
| 8 | Force; magnetised water | Tong (3.28); 8.02 9.6 |
| 8 | Field off the axis | Nobody: from div B = 0 and curl B = 0, hint 4 |
| 8 | A positive Laplacian leaves no maximum | Tong 2.2.5, with charges |
| 9 | The equation of a short stretch | 8.02 6.2, and problem 7 |
| 9 | The spreading bell; rescaling | Skinner 4.1 |
| 9 | Images of both signs, two walls | Skinner 10.4.1 and 10.4.2 |
| 9 | Oscillating border; delayed blows | Skinner 4.5; Lebl 6.4.3 |

"La prueba de los cierres" says the same, except for the voltage of change 2 and example 9.2 (b), which it cites only for the field.

## "Lo que tenés que saber"

- **Of the phase, 16 points.** Twelve have readings that are enough.
- **The other four** are finished by the closing: 6.4 (forbidden regions), 7.4 (the echo), 8.3 (stable suspension) and 9.4 (how the pulse changes with distance). The notes say so for the first three. For 9.4 they cite Lebl 4.8 and Skinner 4.1 as well as the problems.
- **Of each reading, 20 main ones.** Each point is given. Only the one of 46 has to be put together from two places (change 4).
- **Does anything tell the answer before?** Nothing serious. Tong 7.2 names frogs, but the statement already says that water is repelled.
- **Reading 56** tells part of it. The title of Skinner 4.2.1, inside the chapter on heat, answers half of point 2 of problem 9 even if the section is not read. It cannot be avoided.

## Pages and hours

- **Pages:** my count agrees within a page or so for each reading. Reading 40 gives about 14, not 12, because of two pages of animations.
- **Reading time:** at the plan's own pace, the four phases are about 37 hours. Phase 9 is the heaviest: 42 of its 61 pages are Skinner.
- **Problem time:** 24 to 32 hours. I cannot say whether that is true for a person.

## What held

- **6:** 108 km and 59 GeV/c; 14.8, 5.1 and 0.93 GeV/c; 48°; 0.954 c; 10.2 from the west and 59 from the east. I wrote my own program to follow trajectories backwards:

| Arrival | Blocked at | Escapes at |
|---|---|---|
| Vertical, equator | 14.6 GeV/c | 15 |
| From the west | 10 | 10.4 |
| From the east | 57 | 61 |
| Vertical, 3 GeV/c | 47° | 49° |

- **6, a warning confirmed:** at 40°, 5.2 GeV/c is above the limit and still hits the Earth. The solution is right to say that the limit does not prove arrival.
- **7:** 105 pF/m, 2.0×10⁸ m/s, 47.7 Ω, 184 m, 62 m, 373 Ω, 0.94² = 0.88. Third echo at 3.06 µs, −5.3 %. The 42 Ω alternative does fail on the second echo.
- **8:** −1 368 T²/m, 14.35 T at 3.8 cm, 2.1 and 5.9 cm, stable from 14.35 to 16.64 T. The argument about iron is complete.
- **9:** 9.32 s; peak at 1.55 s; above half from 0.68 to 4.62 s; valleys of 92, 72 and 56 %; 12 % left at 10 s. With the opposite blow, 16 % instead of 45 at 5 s.
- **After the problems:** the slips we announce are there: Ph501 (134) and (175), and the "two stable equilibria" of McDonald, page 6.
- **MIT 8.07, quiz 2, n.º 1** can be done after reading 34.
- **Warnings in 8.02** on 2.13.6, (13.1.5), and (13.4.4) and (13.4.8) are correct.

## Where I probably knew too much

- **6:** I knew this result (Störmer). Measuring distances in √(eB₀R³/p) came to me at once; a student needs hint 2. Point 3 away from the equator is the hardest step of the four problems.
- **7:** I knew the equations of a transmission line. A student has only the rectangles and hint 2.
- **8:** I knew Br ≈ −½rB′. Without hint 4 I doubt that a student finds it.
- **9:** I knew how to treat two ends with infinite images. The problem needs only the first ones, and hint 2 is enough.
- I used a program for the roots of 8 and the curves of 9. By hand, the graph for two blows is long.

## What I could not check

- **The texts:** I read them as extracted text, without seeing the figures. Some symbols are lost, above all in Lebl, so I may have missed slips there. I skimmed what is only descriptive.
- **Feynman II**, and the column «Con tus libros»: not opened. Changes 4 and 7 are only for the free way.
- **Phases 1 to 5:** I took 8.02 5.2, 5.4 and 5.5 and Lebl 4.8 and 4.9 from the plan. I saw only the title of example 5.2.
- **Ph501, set 4 n.º 13 and set 5 n.º 12:** I read the solution of the first without redoing it, and did not open the second.
- **The statement of 18.303:** its text did not extract. I know what it says from the solution and from our card.
- **Better course problems:** I did not look for others. I relied on the card, which found none for these four.
