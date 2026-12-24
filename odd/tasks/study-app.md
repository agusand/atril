# Study app: the study experience in the real application

Objective: replace the flat look with an experience worth sitting down for, built as the React application of decision 3 and judged by using it. Backlog stories 11 (P11) and 4 (P4). Branch: `feature/foundations`. Delivery strategy: `ask-on-risk` (nothing is pushed without the developer).
Test runner: `node --test` for logic and a real browser for the experience. No CI yet.

## Specs

- S1. L4 in `odd/brief.md`, verbatim: "El look and fill no me termina de gustar [...] Es muy chato, solo se diferencian por cambios en las fonts, la ux es pesima. No se por que usaste html, siendo 2026 deberiamos hacer solo SPAs, son mucho mas optimas, para algo tanto framework." From now on screens are shown in the running React application, never as static HTML pages.
- S2. Brief 21 and 22: "Quiero sentir que estoy entrando en mi propia biblioteca académica y espacio de estudio." Elegant, sober, with personality, and no generic dashboards, arbitrary gradients, streaks or guilt.
- S3. The name Atril and the icon stay: the developer approved them.
- S4. The physical book is next to the screen. At every moment it is obvious what to do now, and one thing is asked at a time.
- S5. Read and understood stay apart, nothing blocks, and answers stay hidden until asked (brief 10 to 12).
- S6. Content comes from `content/`; no text is written into components (decision 2).
- S7. Installable later, responsive, light and dark, keyboard, contrast, reduced motion (brief 35, 36).

## Critique of the parent (what must not come back)

1. Everything has the same weight: one background, three text colours, and hierarchy made only of size and italics.
2. No sense of place or progress: 37 screens of scrolling, and nothing says where one is or what is next.
3. What to do now is buried between prerequisites, verification notes, errata and metadata, all visible at once.
4. Nothing responds: no action, no state, no movement, no reward for trying something.
5. A unit about paths and motion does not show a single path or motion.
6. The side column is a list of small print that is empty for most of the page.

## Tasks

- [ ] T1 (S1-S7) A working study session in React for one real step, with a new visual direction. Route: worker.
- [ ] T2 (S1-S7) Independent look at the experience by using it, and corrections. Route: verifier, then the same worker. Depends on T1.
- [ ] T3 (S1) The developer uses it and decides. Depends on T2.
- [ ] T4 (S2, S6) Home, program route and library on the approved direction, connected to the study server. Depends on T3.

## Log

- L4: in `odd/brief.md`.
