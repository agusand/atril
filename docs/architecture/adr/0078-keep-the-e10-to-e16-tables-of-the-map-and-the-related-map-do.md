<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:78@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0078: Keep the E10 to E16 tables of the map and the related map documents as they are while the reading plans of stages 10 to 16 carry the choice and order of readings

## Status

- Status: adopted
- Revision: 1

## Context

Decisions 55 to 58 and 66 settle this only for E01 to E07. The seven new plans replace most of the books of the map with free texts (for example Artin, Weinberg, Foot and Nielsen-Chuang in E10, Girvin-Yang, Bransden-Joachain and Povh in E13, Kippenhahn, Maggiore and Wald in E16), so the map and the plans name different books for the same stage.

## Decision

The reading plans of stages 10 to 16 hold the detailed choice and order of readings. The tables and texts of E10 in stages/06-10.md, E11 to E15 in stages/11-15.md and E16 in stages/16-20.md, and the related entries in the curriculum's README.md, decisions.md, bibliography.md, coverage.md, open-questions.md and current-readings.md, stay as they are for now. The differences stay listed in the notes of each plan.

## Rationale

It is the same bounded, temporary duplication that decisions 58 and 66 accept. Each of the seven notes lists every difference in 'Con qué libros se lee', 'Dónde el plan se aparta de E…' and 'Qué cambiaría en E…'. The plans say that nobody reviewed them, and several rest on facts still to be confirmed with the text open, such as whether the lessons of Ben Simons or the notes of Hitchin can be followed alone, so rewriting the map now could mean rewriting it twice.

## Consequences

Until the map is updated, E10 to E16 name books that the plans say are not needed. Whoever edits the map, or writes these stages in content/, has to start from the 'Qué cambiaría en E…' list of the notes of that stage.

## Alternatives considered

- **Rewrite now the tables and texts of E10 to E16 in stages/06-10.md, stages/11-15.md and stages/16-20.md with the phases and books of the plans, and update README.md, decisions.md (3, 6, 7, 8, 12 and 14), bibliography.md, coverage.md, open-questions.md and current-readings.md to match.**: It would change the map of seven stages in a commit that only adds reading documents, before the plans are reviewed and before their unconfirmed points are checked with the texts open.

## Evidence

- [supports] Personal Harness architect review: It is the same bounded, temporary duplication that decisions 58 and 66 accept. Each of the seven notes lists every difference in 'Con qué libros se lee', 'Dónde el plan se aparta de E…' and 'Qué cambiaría en E…'. The plans say that nobody reviewed them, and several rest on facts still to be confirmed with the text open, such as whether the lessons of Ben Simons or the notes of Hitchin can be followed alone, so rewriting the map now could mean rewriting it twice.

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:15@2`

## Authority and approval

- Level: 2
- Derived level: 2
- Factors: impact medium, reversibility low, uncertainty low, scope low
- Retroactive: no
- Decided by: agent review-architect-my2ms8k0-6t-5lei
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my2ms8k0-6t-5lei
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
