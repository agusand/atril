<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:97@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0097: Leave the lines of stages 4, 8 and 11 that point to the old stage 3 for a later change, listed with their replacements

## Status

- Status: adopted
- Revision: 1

## Context

Stage 3 no longer asks for Simmons § 37 and 38, and Feynman II 19 is now optional. Reading 43 of stage 8 still calls Feynman II 19 a review, and reading 20 of stage 11 still says that Simmons § 38 is read 'otra vez'. The change corrected the same kind of line in stages 2, 6, 7 and 14, and says that these remaining files are not part of it.

## Decision

The stage 3 rewrite lands without editing 04-reading-plan-notes.md, 08-reading-plan.md, 11-reading-plan.md and 11-reading-plan-notes.md. Their outdated lines stay listed, with the exact new text, in 'Líneas de otros documentos que cambian' of 03-reading-plan-notes.md until they are applied.

## Rationale

No later stage loses a prerequisite. Reading 20 of stage 11 still tells the student to read § 38, and reading 43 of stage 8 still names the chapter to read. Only the words 'otra vez' and 'en repaso' are wrong. The gap is small, it is recorded in one place with before and after texts, and a student reaches those stages long after stage 3.

## Consequences

Until the listed lines are applied, two readings describe a chapter as already read when it may not have been. Whoever next edits stages 4, 8 or 11 applies the listed replacements and removes them from the list.

## Alternatives considered

- **Apply now the replacements listed in 'Líneas de otros documentos que cambian' to 04-reading-plan-notes.md, 08-reading-plan.md (reading 43), 11-reading-plan.md (the diagnostic on Fourier coefficients and reading 20) and 11-reading-plan-notes.md ('Libros propios'), and delete those rows from the list.**: It widens the change to files that its author left out on purpose, to fix wording that sends nobody to a wrong or missing reading.

## Evidence

- [supports] Personal Harness architect review: No later stage loses a prerequisite. Reading 20 of stage 11 still tells the student to read § 38, and reading 43 of stage 8 still names the chapter to read. Only the words 'otra vez' and 'en repaso' are wrong. The gap is small, it is recorded in one place with before and after texts, and a student reaches those stages long after stage 3.

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:15@2`

## Authority and approval

- Level: 1
- Derived level: 1
- Factors: impact low, reversibility low, uncertainty low, scope low
- Retroactive: yes
- Decided by: agent review-architect-my3llp6i-bw-iu25
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my3llp6i-bw-iu25
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
