<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:39@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0039: Keep the order between a text and its answer inside export.ts

## Status

- Status: adopted
- Revision: 1

## Context

The commit makes the export say whether each text was written before or after its answer was first opened. That adds about 30 lines to export.ts. The queries over the journal (openings, timesOf) went to personal-store.ts, under the criterion of decisions 5, 27 and 37.

## Decision

firstOpenings and sayOrder, and the check of earlier identifiers in writings, stay in packages/server/src/export.ts, although the file is now at about the guideline of 300 lines.

## Rationale

The file has one reason to change: how what the learner recorded is said in the exported files. The new functions are short, are used only by the export, and choose only between sentences of it. A good part of the file is the fixed text of the guide, not logic. The rule of study.ts is a different one: it counts from the last restart and follows identifiers to where they are shown, while the export takes the first opening of all and says nothing when an earlier identifier leaves it in doubt.

## Consequences

Everything that the export says stays in one place, and the file keeps growing with each new thing recorded. It should be split if it takes on a responsibility other than writing the export, or if another caller needs the order between a text and its answer.

## Alternatives considered

- **Move firstOpenings, sayOrder and the calculation of isAnswerSure from packages/server/src/export.ts to a new packages/server/src/answer-order.ts that receives the PersonalStore and the Lineage, and import them in export.ts.**: It would add a module with a single caller and separate sentences of the export from the rest of its words, without removing any repeated rule.

## Evidence

- [supports] Personal Harness architect review: The file has one reason to change: how what the learner recorded is said in the exported files. The new functions are short, are used only by the export, and choose only between sentences of it. A good part of the file is the fixed text of the guide, not logic. The rule of study.ts is a different one: it counts from the last restart and follows identifiers to where they are shown, while the export takes the first opening of all and says nothing when an earlier identifier leaves it in doubt.

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:12@2`
- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:10@2`

## Authority and approval

- Level: 1
- Derived level: 1
- Factors: impact low, reversibility low, uncertainty low, scope low
- Retroactive: yes
- Decided by: agent review-architect-my1kytnf-1v-lomm
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my1kytnf-1v-lomm
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
