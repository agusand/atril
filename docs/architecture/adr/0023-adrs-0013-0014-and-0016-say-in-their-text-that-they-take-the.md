<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:23@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0023: ADRs 0013, 0014 and 0016 say in their text that they take the place of decisions 6, 7 and 11. The published register still shows both sides as adopted, with 'superseded: 0' and 'Superseded by: none'.

## Status

- Status: adopted
- Revision: 1

## Context

The architect (review-architect-my19sj24-55-vw0i) asked: ADRs 0013, 0014 and 0016 say in their text that they take the place of decisions 6, 7 and 11. The published register still shows both sides as adopted, with 'superseded: 0' and 'Superseded by: none'. ADR 0016 itself says that decision 11 'should be marked as superseded'. The ADRs are generated from the store, so the fix belongs in the store. Decision 7 is a level 3 decision owned and approved by the developer, while decision 14, which replaces it, was adopted by an agent at level 2. Should the t Options: Retire decisions 6, 7 and 11 in the store and publish again; Publish as it is and leave the three old decisions adopted; Retire only decisions 6 and 11 now, and leave decision 7 for a separate confirmation.

## Decision

Retire decisions 6, 7 and 11 in the store and publish again

## Rationale

Justification of the architect (review-architect-my19sj24-55-vw0i), delegated by the developer: The conditions that decisions 6, 7 and 11 set for judging them again have been met and the code already follows 13, 14 and 16, so keeping the old ones in force only misleads later work and reviews that consult the register. Retiring them keeps their history and costs three store changes and one publication.

## Consequences

The register shows one decision in force for each subject. The old records stay readable, and each gives the reason and the decision that replaced it. The developer confirms the end of decision 7, which is theirs.

## Alternatives considered

- **Publish as it is and leave the three old decisions adopted**: Nothing more to do now. The register keeps three pairs of decisions in force that contradict each other. A later consult can return decision 6, 7 or 11 as current, and only someone who also opens 13, 14 or 16 learns that it no longer describes the code.
- **Retire only decisions 6 and 11 now, and leave decision 7 for a separate confirmation**: The two level 1 decisions owned by an agent stop contradicting the code. Decision 7 stays in force next to decision 14 until the developer confirms it.

## Evidence

- [supports] Personal Harness architect question dialog: Agustín Andreacchi chose "Retire decisions 6, 7 and 11 in the store and publish again" in the architect's question and delegated the justification to the architect (review-architect-my19sj24-55-vw0i)
- [supports] Personal Harness architect review: The conditions that decisions 6, 7 and 11 set for judging them again have been met and the code already follows 13, 14 and 16, so keeping the old ones in force only misleads later work and reviews that consult the register. Retiring them keeps their history and costs three store changes and one publication.

## Policies

No policy applies: The architect's question cites design principles, not engineering policies: reconsider-condition-met, duplicated-knowledge, architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:6, architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:7, architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:11, architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:13, architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:14, architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:16.

## Authority and approval

- Level: 3
- Factors: not given
- Retroactive: no
- Decided by: developer Agustín Andreacchi
- Owned by role: developer
- Validation: not-required
- Approvals:
  - developer Agustín Andreacchi approved adoption, evidence: Agustín Andreacchi chose "Retire decisions 6, 7 and 11 in the store and publish again" in the architect's question and delegated the justification to the architect (review-architect-my19sj24-55-vw0i)

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: developer Agustín Andreacchi
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
