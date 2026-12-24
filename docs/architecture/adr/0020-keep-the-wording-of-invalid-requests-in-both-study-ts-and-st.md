<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:20@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0020: Keep the wording of invalid requests in both study.ts and study-api.ts

## Status

- Status: adopted
- Revision: 1

## Context

The first builds a refusal for `record` and `undo`, also when they are called from code. The second builds the HTTP answer for the queries and for POST /backups/known. Both join path and message, the first with dots between the parts of a path and the second with colons.

## Decision

study.ts (`invalid`) and study-api.ts (`invalid`) each turn the issues of a Zod error into one line of text.

## Rationale

Each is one expression that returns a different type, and the text is only for a person to read: clients act on the code `invalid-request`, which is the same. The requests that study-api.ts validates are flat, so today both give the same text for the same issue.

## Consequences

A change of wording has to be made in two places. If study-api.ts begins to validate a nested request, its paths would read differently from those of `record`, and sharing the function should be considered again.

## Alternatives considered

- **Export from packages/server/src/study-state.ts a function `describeIssues(error: z.ZodError): string` with the expression of study.ts, and call it from `invalid` in study.ts and in study-api.ts.**: It would remove one line, with no rule or code of the contract at risk of diverging, and would put the wording of errors in the module that holds the shapes of what is recorded.

## Evidence

- [supports] Personal Harness architect review: Each is one expression that returns a different type, and the text is only for a person to read: clients act on the code `invalid-request`, which is the same. The requests that study-api.ts validates are flat, so today both give the same text for the same issue.

## Policies

No policy applies: No policy requires merging two one-line expressions of wording. The policy on abstractions limits when one may be introduced and does not ask for this one.

## Authority and approval

- Level: 1
- Derived level: 1
- Factors: impact low, reversibility low, uncertainty low, scope low
- Retroactive: yes
- Decided by: agent review-architect-my1978yg-4u-g1s4
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my1978yg-4u-g1s4
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
